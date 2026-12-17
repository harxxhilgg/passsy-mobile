const { withAppBuildGradle } = require("expo/config-plugins");

const VERSION_CODE_CALL = "versionCode((findProperty('PASSSY_VERSION_CODE') ?: '1').toInteger())";
const GIT_HASH_RES_LINE = `        resValue "string", "passsy_git_hash", (findProperty('PASSSY_GIT_HASH') ?: '0000000').toString()`;

/**
 * Ensures `defaultConfig.versionCode` and `resValue "string", "passsy_git_hash"`
 * read build-time Gradle properties and survive `expo prebuild` runs.
 */
module.exports = function withBuildMetadata(config) {
  return withAppBuildGradle(config, (modConfig) => {
    let contents = modConfig.modResults.contents;

    contents = contents.replace(
      /(defaultConfig\s*\{[\s\S]*?\n\s*)versionCode(?:\s+|\()[^\n]+/,
      `$1${VERSION_CODE_CALL}`,
    );

    if (!contents.includes("passsy_git_hash")) {
      contents = contents.replace(
        /(defaultConfig\s*\{[\s\S]*?\n\s*versionName\s+[^\n]+)/,
        `$1\n${GIT_HASH_RES_LINE}`,
      );
    }

    modConfig.modResults.contents = contents;
    return modConfig;
  });
};
