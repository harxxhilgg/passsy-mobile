import {
  isDynamicColorAvailable,
  useMaterialColors,
  type MaterialColors,
} from "@expo/ui/jetpack-compose";
import { useColorScheme } from "nativewind";

import { useAppearanceStore } from "@/stores/appearance-store";

const GOOGLE_NEUTRAL_SEED = "#5F6368";

const FALLBACK_LIGHT: Partial<MaterialColors> = {
  primary: "#444746FF",
  onPrimary: "#FFFFFFFF",
  primaryContainer: "#E3E3E3FF",
  onPrimaryContainer: "#1F1F1FFF",
  secondaryContainer: "#E3E3E3FF",
  onSecondaryContainer: "#1F1F1FFF",
  background: "#FAFAFAFF",
  onBackground: "#1F1F1FFF",
  surface: "#FAFAFAFF",
  onSurface: "#1F1F1FFF",
  surfaceContainer: "#F2F2F2FF",
  surfaceContainerHigh: "#EBEBEBFF",
  surfaceContainerLow: "#F7F7F7FF",
  onSurfaceVariant: "#5E5E5EFF",
  outline: "#747775FF",
  outlineVariant: "#C4C7C5FF",
  error: "#B3261EFF",
  onError: "#FFFFFFFF",
};

const FALLBACK_DARK: Partial<MaterialColors> = {
  primary: "#C4C7C5FF",
  onPrimary: "#1F1F1FFF",
  primaryContainer: "#333537FF",
  onPrimaryContainer: "#E3E3E3FF",
  secondaryContainer: "#333537FF",
  onSecondaryContainer: "#E3E3E3FF",
  background: "#121212FF",
  onBackground: "#E3E3E3FF",
  surface: "#121212FF",
  onSurface: "#E3E3E3FF",
  surfaceContainer: "#1E1F20FF",
  surfaceContainerHigh: "#28292AFF",
  surfaceContainerLow: "#18191AFF",
  onSurfaceVariant: "#A6A6A6FF",
  outline: "#8E918FFF",
  outlineVariant: "#444746FF",
  error: "#F2B8B5FF",
  onError: "#601410FF",
};

export function useAppColors() {
  const { colorScheme } = useColorScheme();
  const isDark = colorScheme === "dark";
  const useDynamicColors = useAppearanceStore((state) => state.useDynamicColors);

  const monetActive = useDynamicColors && isDynamicColorAvailable;

  const material = useMaterialColors({
    colorScheme: isDark ? "dark" : "light",
    seedColor: monetActive ? undefined : GOOGLE_NEUTRAL_SEED,
  });

  const colors = material ?? (isDark ? FALLBACK_DARK : FALLBACK_LIGHT);

  return {
    isDark,
    useDynamicColors,
    isDynamicColorAvailable,
    monetActive,
    seedColor: monetActive ? undefined : GOOGLE_NEUTRAL_SEED,
    colors: colors as MaterialColors,
  };
}
