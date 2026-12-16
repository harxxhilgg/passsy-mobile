import { execFileSync, spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const ROOT_DIR = path.resolve(import.meta.dirname, "..");
const ANDROID_DIR = path.join(ROOT_DIR, "android");
const APP_BUILD_GRADLE = path.join(ANDROID_DIR, "app", "build.gradle");
const APK_OUTPUT_DIR = path.join(ANDROID_DIR, "app", "build", "outputs", "apk");

const CONFIG_DIR = path.join(os.homedir(), ".config", "passsy");
const COUNTER_FILE = path.join(CONFIG_DIR, "version-code");
const LOCK_DIR = path.join(CONFIG_DIR, "version-code.lock");

const LOCK_TIMEOUT_MS = 15_000;
const LOCK_RETRY_MS = 50;

function sleepSync(ms) {
  Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms);
}

function acquireLock() {
  fs.mkdirSync(CONFIG_DIR, { recursive: true });
  const deadline = Date.now() + LOCK_TIMEOUT_MS;

  while (true) {
    try {
      fs.mkdirSync(LOCK_DIR);
      return;
    } catch (error) {
      if (error?.code !== "EEXIST") throw error;
      if (Date.now() >= deadline) {
        throw new Error(
          `Timed out waiting for version-code lock at ${LOCK_DIR}. If no build is running, remove that directory and retry.`,
        );
      }
      sleepSync(LOCK_RETRY_MS);
    }
  }
}

function releaseLock() {
  try {
    fs.rmdirSync(LOCK_DIR);
  } catch {
    // Ignore if already removed
  }
}

function findAapt2() {
  const sdkRoots = [
    process.env.ANDROID_HOME,
    process.env.ANDROID_SDK_ROOT,
    path.join(os.homedir(), "Library", "Android", "sdk"),
  ].filter(Boolean);

  for (const sdkRoot of sdkRoots) {
    const buildToolsDir = path.join(sdkRoot, "build-tools");
    if (!fs.existsSync(buildToolsDir)) continue;

    const versions = fs
      .readdirSync(buildToolsDir)
      .sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));

    for (let i = versions.length - 1; i >= 0; i -= 1) {
      const candidate = path.join(buildToolsDir, versions[i], "aapt2");
      if (fs.existsSync(candidate)) return candidate;
    }
  }

  return null;
}

function collectApks(dir) {
  if (!fs.existsSync(dir)) return [];
  const results = [];

  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...collectApks(fullPath));
    } else if (entry.isFile() && entry.name.endsWith(".apk")) {
      results.push(fullPath);
    }
  }

  return results;
}

function detectHighestExistingVersionCode() {
  const apks = collectApks(APK_OUTPUT_DIR);
  if (apks.length === 0) return 0;

  const aapt2 = findAapt2();
  if (!aapt2) return 0;

  let maxCode = 0;
  for (const apkPath of apks) {
    try {
      const output = execFileSync(aapt2, ["dump", "badging", apkPath], {
        encoding: "utf8",
      });
      const match = output.match(/versionCode='(\d+)'/);
      if (match) {
        const parsed = Number.parseInt(match[1], 10);
        if (Number.isInteger(parsed) && parsed > maxCode) {
          maxCode = parsed;
        }
      }
    } catch {
      // Skip unreadable APKs
    }
  }

  return maxCode;
}

function reserveNextVersionCode() {
  acquireLock();
  try {
    let current;

    if (fs.existsSync(COUNTER_FILE)) {
      const raw = fs.readFileSync(COUNTER_FILE, "utf8").trim();
      const parsed = Number.parseInt(raw, 10);
      if (!/^\d+$/.test(raw) || !Number.isSafeInteger(parsed) || parsed < 0) {
        throw new Error(
          `Invalid counter value "${raw}" in ${COUNTER_FILE}. Expected a non-negative integer.`,
        );
      }
      current = parsed;
    } else {
      current = detectHighestExistingVersionCode();
      console.log(
        `[build-android] Initialized ${COUNTER_FILE} from highest known APK versionCode (${current}).`,
      );
    }

    const nextCode = current + 1;
    const tempFile = path.join(CONFIG_DIR, `version-code.${process.pid}.${Date.now()}.tmp`);
    fs.writeFileSync(tempFile, `${nextCode}\n`, "utf8");
    fs.renameSync(tempFile, COUNTER_FILE);

    return nextCode;
  } finally {
    releaseLock();
  }
}

function getShortCommitHash() {
  const fullHash = execFileSync("git", ["rev-parse", "HEAD"], {
    cwd: ROOT_DIR,
    encoding: "utf8",
  }).trim();

  const shortHash = fullHash.slice(0, 7);
  if (!/^[0-9a-f]{7}$/i.test(shortHash)) {
    throw new Error(`Unexpected git HEAD hash: "${fullHash}"`);
  }
  return shortHash;
}

function ensurePrebuildSynced() {
  const hasGradleHook =
    fs.existsSync(APP_BUILD_GRADLE) &&
    (() => {
      const contents = fs.readFileSync(APP_BUILD_GRADLE, "utf8");
      return contents.includes("PASSSY_VERSION_CODE") && contents.includes("passsy_git_hash");
    })();

  if (hasGradleHook) return;

  console.log(
    "[build-android] Android project is missing build metadata hooks; running expo prebuild...",
  );
  const prebuildResult = spawnSync(
    "bunx",
    ["expo", "prebuild", "--platform", "android", "--no-install"],
    { cwd: ROOT_DIR, stdio: "inherit" },
  );

  if (prebuildResult.status !== 0) {
    process.exit(prebuildResult.status ?? 1);
  }
}

function main() {
  const variant = process.argv[2];
  if (variant !== "debug" && variant !== "release") {
    console.error("Usage: node scripts/build-android.mjs <debug|release>");
    process.exit(1);
  }

  ensurePrebuildSynced();

  const versionCode = reserveNextVersionCode();
  const commitHash = getShortCommitHash();
  const gradleTask = variant === "release" ? ":app:assembleRelease" : ":app:assembleDebug";

  console.log(
    `[build-android] Building ${variant} (versionCode=${versionCode}, commit=${commitHash})...`,
  );

  const gradleResult = spawnSync(
    "./gradlew",
    [gradleTask, `-PPASSSY_VERSION_CODE=${versionCode}`, `-PPASSSY_GIT_HASH=${commitHash}`],
    { cwd: ANDROID_DIR, stdio: "inherit" },
  );

  process.exit(gradleResult.status ?? 1);
}

main();
