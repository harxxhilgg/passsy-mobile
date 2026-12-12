import {
  isDynamicColorAvailable,
  useMaterialColors,
  type MaterialColors,
} from "@expo/ui/jetpack-compose";
import { useColorScheme } from "nativewind";

import { useAppearanceStore } from "@/stores/appearance-store";

const DEFAULT_MINT_SEED = "#0E9F6E";

const DEFAULT_LIGHT: Partial<MaterialColors> = {
  primary: "#0E9F6EFF",
  onPrimary: "#FFFFFFFF",
  primaryContainer: "#D1FAE5FF",
  onPrimaryContainer: "#065F46FF",
  secondaryContainer: "#DCE4DFFF",
  onSecondaryContainer: "#14221BFF",
  background: "#F4F7F5FF",
  onBackground: "#141C18FF",
  surface: "#F4F7F5FF",
  onSurface: "#141C18FF",
  surfaceContainer: "#E7ECE9FF",
  surfaceContainerHigh: "#DCE4DFFF",
  surfaceContainerHighest: "#D0DBD5FF",
  surfaceContainerLow: "#EEF2EFFF",
  onSurfaceVariant: "#55635CFF",
  outline: "#7A8982FF",
  outlineVariant: "#CDD7D1FF",
  error: "#DC2626FF",
  onError: "#FFFFFFFF",
};

const DEFAULT_DARK: Partial<MaterialColors> = {
  primary: "#4ADE80FF",
  onPrimary: "#082414FF",
  primaryContainer: "#163829FF",
  onPrimaryContainer: "#6EE7B7FF",
  secondaryContainer: "#20252FFF",
  onSecondaryContainer: "#E5E9F0FF",
  background: "#0E1014FF",
  onBackground: "#F1F4F8FF",
  surface: "#0E1014FF",
  onSurface: "#F1F4F8FF",
  surfaceContainer: "#171B22FF",
  surfaceContainerHigh: "#20252FFF",
  surfaceContainerHighest: "#282E3AFF",
  surfaceContainerLow: "#13161CFF",
  onSurfaceVariant: "#8A93A2FF",
  outline: "#525B6BFF",
  outlineVariant: "#272D38FF",
  error: "#F87171FF",
  onError: "#450A0AFF",
};

export function useAppColors() {
  const { colorScheme } = useColorScheme();
  const isDark = colorScheme === "dark";
  const useDynamicColors = useAppearanceStore((state) => state.useDynamicColors);

  const monetActive = useDynamicColors && isDynamicColorAvailable;

  const material = useMaterialColors({
    colorScheme: isDark ? "dark" : "light",
    seedColor: monetActive ? undefined : DEFAULT_MINT_SEED,
  });

  const defaultPalette = isDark ? DEFAULT_DARK : DEFAULT_LIGHT;
  const colors = monetActive
    ? (material ?? defaultPalette)
    : ({ ...material, ...defaultPalette } as MaterialColors);

  return {
    isDark,
    useDynamicColors,
    isDynamicColorAvailable,
    monetActive,
    seedColor: monetActive ? undefined : DEFAULT_MINT_SEED,
    colors: colors as MaterialColors,
  };
}
