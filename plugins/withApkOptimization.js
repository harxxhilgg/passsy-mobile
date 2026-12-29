const { withGradleProperties } = require("expo/config-plugins");

const PROPERTIES = {
  reactNativeArchitectures: "arm64-v8a",
  "android.enableShrinkResourcesInReleaseBuilds": "true",
  "expo.useLegacyPackaging": "true",
};

/**
 * Optimizes single direct-install release APKs across `expo prebuild` runs:
 * - Builds a single `arm64-v8a` APK (no split APKs, installable via default installer).
 * - Enables Android resource shrinking alongside R8 in release builds.
 * - Compresses native `.so` libraries inside the APK (`useLegacyPackaging=true`).
 */
module.exports = function withApkOptimization(config) {
  return withGradleProperties(config, (modConfig) => {
    const list = modConfig.modResults;

    for (const [key, value] of Object.entries(PROPERTIES)) {
      const existing = list.find((item) => item.type === "property" && item.key === key);
      if (existing) {
        existing.value = value;
      } else {
        list.push({ type: "property", key, value });
      }
    }

    return modConfig;
  });
};
