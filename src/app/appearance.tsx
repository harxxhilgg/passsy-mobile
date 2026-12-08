import { useColorScheme } from "nativewind";
import { SafeAreaView } from "react-native-safe-area-context";

import { AppearanceList } from "@/components/appearance/appearance-list";
import { useAppColors } from "@/hooks/use-app-colors";
import { type ThemeMode, useAppearanceStore } from "@/stores/appearance-store";

export default function AppearanceScreen() {
  const { setColorScheme } = useColorScheme();
  const { isDynamicColorAvailable, colors } = useAppColors();

  const themeMode = useAppearanceStore((state) => state.themeMode);
  const setThemeMode = useAppearanceStore((state) => state.setThemeMode);
  const setUseDynamicColors = useAppearanceStore((state) => state.setUseDynamicColors);

  const handleSelectTheme = (mode: ThemeMode) => {
    setThemeMode(mode);
    setColorScheme(mode);
  };

  const handleToggleDynamic = (checked: boolean) => {
    if (!isDynamicColorAvailable) return;
    setUseDynamicColors(checked);
  };

  return (
    <SafeAreaView
      edges={["bottom"]}
      style={{ flex: 1, backgroundColor: colors.background }}
    >
      <AppearanceList
        themeMode={themeMode}
        onSelectTheme={handleSelectTheme}
        onToggleDynamicColors={handleToggleDynamic}
      />
    </SafeAreaView>
  );
}
