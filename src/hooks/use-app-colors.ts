import {
  isDynamicColorAvailable,
  useMaterialColors,
  type MaterialColors,
} from "@expo/ui/jetpack-compose";
import { useColorScheme } from "nativewind";

import { useAppearanceStore } from "@/stores/appearance-store";

const DEFAULT_SEED = "#6E6E73";

const DEFAULT_LIGHT: Partial<MaterialColors> = {
  primary: "#18181BFF",
  onPrimary: "#FFFFFFFF",
  primaryContainer: "#E4E4E9FF",
  onPrimaryContainer: "#121214FF",
  secondaryContainer: "#EAEAEFFF",
  onSecondaryContainer: "#121214FF",
  background: "#F5F5F7FF",
  onBackground: "#121214FF",
  surface: "#F5F5F7FF",
  onSurface: "#121214FF",
  surfaceContainer: "#FFFFFFFF",
  surfaceContainerHigh: "#EAEAEFFF",
  surfaceContainerHighest: "#DFDFE6FF",
  surfaceContainerLow: "#EFEFF3FF",
  onSurfaceVariant: "#5B5B64FF",
  outline: "#8B8B94FF",
  outlineVariant: "#E2E2E8FF",
  error: "#B3261EFF",
  onError: "#FFFFFFFF",
  errorContainer: "#FCE8E6FF",
  onErrorContainer: "#8C1D18FF",
};

const DEFAULT_DARK: Partial<MaterialColors> = {
  primary: "#E5E5EAFF",
  onPrimary: "#101010FF",
  primaryContainer: "#26262BFF",
  onPrimaryContainer: "#F4F4F5FF",
  secondaryContainer: "#1F1F23FF",
  onSecondaryContainer: "#F4F4F5FF",
  background: "#0A0A0CFF",
  onBackground: "#F4F4F5FF",
  surface: "#0A0A0CFF",
  onSurface: "#F4F4F5FF",
  surfaceContainer: "#161618FF",
  surfaceContainerHigh: "#1F1F23FF",
  surfaceContainerHighest: "#28282DFF",
  surfaceContainerLow: "#111114FF",
  onSurfaceVariant: "#9E9EA6FF",
  outline: "#585860FF",
  outlineVariant: "#26262BFF",
  error: "#F2B8B5FF",
  onError: "#601410FF",
  errorContainer: "#2A1719FF",
  onErrorContainer: "#F2B8B5FF",
};

export interface SatinTokens {
  buttonGradient: readonly [string, string];
  buttonRim: string;
  buttonText: string;
  titleGradient: readonly [string, string];
  logoGradient: readonly [string, string];
  logoCutout: string;
  headerBadgeBg: string;
  headerBadgeBorder: string;
  hairline: string;
  topSheen: string;
  surfaceShadow: string;
}

export function useAppColors() {
  const { colorScheme } = useColorScheme();
  const isDark = colorScheme === "dark";
  const useDynamicColors = useAppearanceStore((state) => state.useDynamicColors);

  const monetActive = useDynamicColors && isDynamicColorAvailable;

  const material = useMaterialColors({
    colorScheme: isDark ? "dark" : "light",
    seedColor: monetActive ? undefined : DEFAULT_SEED,
  });

  const defaultPalette = isDark ? DEFAULT_DARK : DEFAULT_LIGHT;
  const colors = (
    monetActive ? (material ?? defaultPalette) : { ...material, ...defaultPalette }
  ) as MaterialColors;

  const satin: SatinTokens = monetActive
    ? isDark
      ? {
          buttonGradient: ["#D5EEF6", "#7FA9B8"],
          buttonRim: "rgba(235, 249, 255, 0.55)",
          buttonText: "#081C23",
          titleGradient: ["#E8F6FA", "#8CB5C3"],
          logoGradient: ["#D5EEF6", "#7FA9B8"],
          logoCutout: "#081C23",
          headerBadgeBg: "rgba(22, 31, 35, 0.85)",
          headerBadgeBorder: "rgba(175, 218, 232, 0.16)",
          hairline: "rgba(175, 218, 232, 0.14)",
          topSheen: "rgba(205, 236, 246, 0.22)",
          surfaceShadow: "rgba(0, 0, 0, 0.45)",
        }
      : {
          buttonGradient: [colors.primary, colors.onPrimaryContainer],
          buttonRim: "rgba(255, 255, 255, 0.28)",
          buttonText: colors.onPrimary,
          titleGradient: [colors.primary, colors.onBackground],
          logoGradient: [colors.primary, colors.onBackground],
          logoCutout: "#FFFFFF",
          headerBadgeBg: "rgba(255, 255, 255, 0.85)",
          headerBadgeBorder: "rgba(18, 18, 20, 0.10)",
          hairline: "rgba(18, 18, 20, 0.08)",
          topSheen: "rgba(255, 255, 255, 0.90)",
          surfaceShadow: "rgba(0, 0, 0, 0.10)",
        }
    : isDark
      ? {
          // Exact silver-button.html Dark values
          buttonGradient: ["#FFFFFF", "#969696"],
          buttonRim: "rgba(255, 255, 255, 0.65)",
          buttonText: "#101010",
          titleGradient: ["#FFFFFF", "#969696"],
          logoGradient: ["#FFFFFF", "#9A9A9A"],
          logoCutout: "#101010",
          headerBadgeBg: "rgba(22, 22, 24, 0.82)",
          headerBadgeBorder: "rgba(255, 255, 255, 0.10)",
          hairline: "rgba(255, 255, 255, 0.12)",
          topSheen: "rgba(255, 255, 255, 0.22)",
          surfaceShadow: "rgba(0, 0, 0, 0.45)",
        }
      : {
          // Exact silver-button.html Light ("Graphite fade") values
          buttonGradient: ["#555555", "#0C0C0C"],
          buttonRim: "rgba(255, 255, 255, 0.24)",
          buttonText: "#FFFFFF",
          titleGradient: ["#555555", "#0C0C0C"],
          logoGradient: ["#555555", "#0C0C0C"],
          logoCutout: "#FFFFFF",
          headerBadgeBg: "rgba(255, 255, 255, 0.88)",
          headerBadgeBorder: "rgba(18, 18, 20, 0.10)",
          hairline: "rgba(18, 18, 20, 0.09)",
          topSheen: "rgba(255, 255, 255, 0.95)",
          surfaceShadow: "rgba(0, 0, 0, 0.12)",
        };

  return {
    isDark,
    useDynamicColors,
    isDynamicColorAvailable,
    monetActive,
    seedColor: monetActive ? undefined : DEFAULT_SEED,
    colors,
    satin,
  };
}
