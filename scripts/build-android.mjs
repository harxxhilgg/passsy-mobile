import { execFileSync, spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { bumpVersionCode } from "./bump-version-code.mjs";

const ROOT_DIR = path.resolve(import.meta.dirname, "..");
const ANDROID_DIR = path.join(ROOT_DIR, "android");
const APP_BUILD_GRADLE = path.join(ANDROID_DIR, "app", "build.gradle");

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

function getAppVersion() {
  const appJson = JSON.parse(fs.readFileSync(path.join(ROOT_DIR, "app.json"), "utf8"));
  return appJson.expo?.version ?? "0.0.0";
}

function ensurePrebuildSynced() {
  const version = getAppVersion();
  const hasGradleHook =
    fs.existsSync(APP_BUILD_GRADLE) &&
    (() => {
      const contents = fs.readFileSync(APP_BUILD_GRADLE, "utf8");
      return (
        contents.includes("PASSSY_VERSION_CODE") &&
        contents.includes("passsy_git_hash") &&
        contents.includes(`versionName "${version}"`)
      );
    })();

  if (hasGradleHook) return;

  console.log(
    `[build-android] Android project is out of sync (expected versionName "${version}"); running expo prebuild...`,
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

function getOutputApkName(variant) {
  const appJson = JSON.parse(fs.readFileSync(path.join(ROOT_DIR, "app.json"), "utf8"));
  const version = appJson.expo?.version ?? "0.0.0";
  let abi = "arm64-v8a";
  const gradlePropsPath = path.join(ANDROID_DIR, "gradle.properties");
  if (fs.existsSync(gradlePropsPath)) {
    const match = fs
      .readFileSync(gradlePropsPath, "utf8")
      .match(/^reactNativeArchitectures=(.+)$/m);
    if (match) {
      const value = match[1].trim();
      abi = value.includes(",") ? "universal" : value;
    }
  }
  const suffix = variant === "debug" ? "-debug" : "";
  return `passsy-v${version}${suffix}-${abi}.apk`;
}

function main() {
  const variant = process.argv[2];
  if (variant !== "debug" && variant !== "release") {
    console.error("Usage: node scripts/build-android.mjs <debug|release>");
    process.exit(1);
  }

  ensurePrebuildSynced();

  const versionCode = bumpVersionCode();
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

  if (gradleResult.status === 0) {
    const outputDir = path.join(ANDROID_DIR, "app", "build", "outputs", "apk", variant);
    const defaultApk = path.join(outputDir, `app-${variant}.apk`);
    if (fs.existsSync(defaultApk)) {
      const outputName = getOutputApkName(variant);
      const targetApk = path.join(outputDir, outputName);
      fs.renameSync(defaultApk, targetApk);
      console.log(`[build-android] Output APK: ${path.relative(ROOT_DIR, targetApk)}`);
    }
  }

  process.exit(gradleResult.status ?? 1);
}

main();
