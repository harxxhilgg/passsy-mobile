import Constants from "expo-constants";
import { requireOptionalNativeModule } from "expo-modules-core";

export interface AppBuildInfo {
  versionName: string;
  versionCode: number;
  commitHash: string;
}

interface NativeBuildInfoModule {
  versionName?: string;
  versionCode?: number;
  commitHash?: string;
}

const nativeBuildInfo = requireOptionalNativeModule<NativeBuildInfoModule>("PasssyBuildInfo");

/**
 * Returns version metadata embedded in the installed APK when available,
 * falling back to Expo config values on non-native targets.
 */
export function getAppBuildInfo(): AppBuildInfo {
  const versionName = nativeBuildInfo?.versionName ?? Constants.expoConfig?.version ?? "0.0.0";
  const versionCode = nativeBuildInfo?.versionCode ?? 1;
  const commitHash = nativeBuildInfo?.commitHash ?? "0000000";

  return { versionName, versionCode, commitHash };
}

export function formatAppBuildLabel(info: AppBuildInfo): string {
  return `v${info.versionName} [${info.versionCode}] ${info.commitHash}`;
}
