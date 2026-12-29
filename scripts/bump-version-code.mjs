import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT_DIR = path.resolve(import.meta.dirname, "..");
const APP_JSON_PATH = path.join(ROOT_DIR, "app.json");

export function bumpVersionCode() {
  const raw = fs.readFileSync(APP_JSON_PATH, "utf8");
  const config = JSON.parse(raw);

  if (!config?.expo || typeof config.expo !== "object") {
    throw new Error("Invalid app.json: missing top-level expo object.");
  }

  config.expo.android ??= {};
  const current = config.expo.android.versionCode;

  if (!Number.isInteger(current) || current < 1) {
    throw new Error(
      `Invalid expo.android.versionCode in app.json: ${JSON.stringify(current)}. Expected a positive integer.`,
    );
  }

  const next = current + 1;
  config.expo.android.versionCode = next;

  let gitHash = null;
  try {
    const out = execFileSync("git", ["rev-parse", "--short=7", "HEAD"], {
      cwd: ROOT_DIR,
      encoding: "utf8",
    }).trim();
    if (/^[0-9a-f]{7}$/i.test(out)) {
      gitHash = out;
    }
  } catch {
    // Keep existing value if git is unavailable
  }

  if (gitHash) {
    config.expo.extra ??= {};
    config.expo.extra.gitHash = gitHash;
  }

  const tempPath = path.join(ROOT_DIR, `.app.json.${process.pid}.${Date.now()}.tmp`);
  fs.writeFileSync(tempPath, `${JSON.stringify(config, null, 2)}\n`, "utf8");
  fs.renameSync(tempPath, APP_JSON_PATH);

  console.log(
    `[bump-version-code] app.json versionCode: ${current} -> ${next}${gitHash ? `, gitHash: ${gitHash}` : ""}`,
  );
  return next;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  bumpVersionCode();
}
