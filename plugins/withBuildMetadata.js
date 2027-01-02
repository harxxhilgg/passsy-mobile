const { withAppBuildGradle } = require("expo/config-plugins");

module.exports = function withBuildMetadata(config) {
  const fallbackVersionCode = config.android?.versionCode ?? 1;
  const fallbackGitHash = config.extra?.gitHash ?? "0000000";
  const versionName = config.version ?? "0.0.0";
  const versionCodeCall = `versionCode((findProperty('PASSSY_VERSION_CODE') ?: '${fallbackVersionCode}').toInteger())`;
  const gitHashResLine = `        resValue "string", "passsy_git_hash", (findProperty('PASSSY_GIT_HASH') ?: System.getenv('EAS_BUILD_GIT_COMMIT_HASH') ?: '${fallbackGitHash}').take(7).toString()`;

  return withAppBuildGradle(config, (modConfig) => {
    let contents = modConfig.modResults.contents;

    contents = contents.replace(
      /(defaultConfig\s*\{[\s\S]*?\n\s*)versionCode(?:\s+|\()[^\n]+/,
      `$1${versionCodeCall}`,
    );

    contents = contents.replace(
      /(defaultConfig\s*\{[\s\S]*?\n\s*)versionName\s+"[^"]*"/,
      `$1versionName "${versionName}"`,
    );

    if (!contents.includes("passsy_git_hash")) {
      contents = contents.replace(
        /(defaultConfig\s*\{[\s\S]*?\n\s*versionName\s+[^\n]+)/,
        `$1\n${gitHashResLine}`,
      );
    } else {
      contents = contents.replace(
        /^\s*resValue\s+"string",\s*"passsy_git_hash",[^\n]+/m,
        gitHashResLine,
      );
    }

    modConfig.modResults.contents = contents;
    return modConfig;
  });
};
