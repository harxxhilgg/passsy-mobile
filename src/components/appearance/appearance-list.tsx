import { Contrast, Moon, Palette, Sun } from "lucide-react-native";
import { StyleSheet, View } from "react-native";

import { SatinListRow, SatinListSection } from "@/components/ui/satin-list-row";
import { SatinSwitch } from "@/components/ui/satin-switch";
import { useAppColors } from "@/hooks/use-app-colors";
import type { ThemeMode } from "@/stores/appearance-store";

interface AppearanceListProps {
  themeMode: ThemeMode;
  onSelectTheme: (mode: ThemeMode) => void;
  onToggleDynamicColors: (checked: boolean) => void;
}

const THEME_OPTIONS: {
  value: ThemeMode;
  label: string;
  Icon: typeof Contrast;
}[] = [
  { value: "system", label: "Automatic", Icon: Contrast },
  { value: "light", label: "Light", Icon: Sun },
  { value: "dark", label: "Dark", Icon: Moon },
];

export function AppearanceList({
  themeMode,
  onSelectTheme,
  onToggleDynamicColors,
}: AppearanceListProps) {
  const { useDynamicColors, isDynamicColorAvailable, colors, satin } = useAppColors();

  return (
    <View style={styles.container}>
      <SatinListSection title="Theme">
        {THEME_OPTIONS.map(({ value, label, Icon }, index) => {
          const isSelected = themeMode === value;
          return (
            <SatinListRow
              key={value}
              title={label}
              index={index}
              count={THEME_OPTIONS.length}
              selected={isSelected}
              highlightIcon={isSelected}
              onPress={() => onSelectTheme(value)}
              icon={
                <Icon
                  size={20}
                  color={isSelected ? satin.buttonText : colors.onSurfaceVariant}
                  strokeWidth={2}
                />
              }
              trailing={
                <View
                  style={[
                    styles.radioOuter,
                    {
                      borderColor: isSelected ? colors.primary : colors.outline,
                    },
                  ]}
                >
                  {isSelected ? (
                    <View style={[styles.radioInner, { backgroundColor: colors.primary }]} />
                  ) : null}
                </View>
              }
            />
          );
        })}
      </SatinListSection>

      <SatinListSection title="Colors">
        <SatinListRow
          title="Dynamic colors"
          subtitle={
            isDynamicColorAvailable
              ? "Material You wallpaper palette"
              : "Requires Android 12 or higher"
          }
          index={0}
          count={1}
          disabled={!isDynamicColorAvailable}
          onPress={() => {
            if (isDynamicColorAvailable) {
              onToggleDynamicColors(!useDynamicColors);
            }
          }}
          icon={<Palette size={20} color={colors.onSurfaceVariant} strokeWidth={2} />}
          trailing={
            <SatinSwitch
              value={useDynamicColors && isDynamicColorAvailable}
              disabled={!isDynamicColorAvailable}
              onValueChange={onToggleDynamicColors}
              accessibilityLabel="Enable dynamic colors"
            />
          }
        />
      </SatinListSection>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 22,
    paddingTop: 10,
  },
  radioOuter: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 2,
    alignItems: "center",
    justifyContent: "center",
  },
  radioInner: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
});
