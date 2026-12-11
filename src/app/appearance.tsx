import { Info } from "lucide-react-native";
import { useColorScheme } from "nativewind";
import { View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { AppearanceList } from "@/components/appearance/appearance-list";
import { Text } from "@/components/ui/text";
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
    <SafeAreaView edges={["bottom"]} style={{ flex: 1, backgroundColor: colors.background }}>
      <AppearanceList
        themeMode={themeMode}
        onSelectTheme={handleSelectTheme}
        onToggleDynamicColors={handleToggleDynamic}
      />

      <View className="gap-2 px-5 pt-5">
        <Info size={16} color={colors.onSurfaceVariant} />
        <Text style={{ color: colors.onSurfaceVariant }} className="text-xs leading-5">
          Theme switches between light and dark mode. Dynamic colors adapt the app palette to your
          Android wallpaper.
        </Text>
      </View>
    </SafeAreaView>
  );
}
