const { withAppBuildGradle } = require("expo/config-plugins");

const RELEASE_SIGNING_BLOCK = `        release {
            if (project.hasProperty('MYAPP_UPLOAD_STORE_FILE')) {
                storeFile file(MYAPP_UPLOAD_STORE_FILE)
                storePassword MYAPP_UPLOAD_STORE_PASSWORD
                keyAlias MYAPP_UPLOAD_KEY_ALIAS
                keyPassword MYAPP_UPLOAD_KEY_PASSWORD
            }
        }`;

/**
 * Ensures `signingConfigs.release` and `buildTypes.release.signingConfig`
 * persist across `expo prebuild` runs using `MYAPP_UPLOAD_*` Gradle properties.
 */
module.exports = function withReleaseSigning(config) {
  return withAppBuildGradle(config, (modConfig) => {
    let contents = modConfig.modResults.contents;

    if (!contents.includes("MYAPP_UPLOAD_STORE_FILE")) {
      contents = contents.replace(
        /(signingConfigs\s*\{\s*\n\s*debug\s*\{[\s\S]*?\n\s*\})/,
        `$1\n${RELEASE_SIGNING_BLOCK}`,
      );
    }

    contents = contents.replace(
      /(buildTypes\s*\{[\s\S]*?\n\s*release\s*\{[\s\S]*?\n\s*)signingConfig\s+signingConfigs\.debug/,
      "$1signingConfig signingConfigs.release",
    );

    modConfig.modResults.contents = contents;
    return modConfig;
  });
};
