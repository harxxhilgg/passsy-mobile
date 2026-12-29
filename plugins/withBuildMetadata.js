const { withAppBuildGradle } = require("expo/config-plugins");

const GIT_HASH_RES_LINE = `        resValue "string", "passsy_git_hash", (findProperty('PASSSY_GIT_HASH') ?: (System.getenv('EAS_BUILD_GIT_COMMIT_HASH') ?: '0000000').take(7)).toString()`;

/**
 * Ensures `defaultConfig.versionCode` reads `PASSSY_VERSION_CODE` when passed
 * (local builds) and otherwise falls back to `expo.android.versionCode` from `app.json`
 * (EAS builds). Also wires `resValue "string", "passsy_git_hash"` to `PASSSY_GIT_HASH`
 * or `EAS_BUILD_GIT_COMMIT_HASH`.
 */
module.exports = function withBuildMetadata(config) {
  const fallbackVersionCode = config.android?.versionCode ?? 1;
  const versionCodeCall = `versionCode((findProperty('PASSSY_VERSION_CODE') ?: '${fallbackVersionCode}').toInteger())`;

  return withAppBuildGradle(config, (modConfig) => {
    let contents = modConfig.modResults.contents;

    contents = contents.replace(
      /(defaultConfig\s*\{[\s\S]*?\n\s*)versionCode(?:\s+|\()[^\n]+/,
      `$1${versionCodeCall}`,
    );

    if (!contents.includes("passsy_git_hash")) {
      contents = contents.replace(
        /(defaultConfig\s*\{[\s\S]*?\n\s*versionName\s+[^\n]+)/,
        `$1\n${GIT_HASH_RES_LINE}`,
      );
    } else {
      contents = contents.replace(
        /^\s*resValue\s+"string",\s*"passsy_git_hash",[^\n]+/m,
        GIT_HASH_RES_LINE,
      );
    }

    modConfig.modResults.contents = contents;
    return modConfig;
  });
};
