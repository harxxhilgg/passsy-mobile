import { Column, Host } from "@expo/ui/jetpack-compose";
import { fillMaxWidth, Shapes } from "@expo/ui/jetpack-compose/modifiers";
import type { ReactNode } from "react";
import { StyleSheet, Text, View } from "react-native";

import { useAppColors } from "@/hooks/use-app-colors";
import { SANS_FONT } from "@/lib/fonts";

interface SettingsSectionProps {
  title: string;
  children: ReactNode;
}

export function getGroupedItemShape(index: number, count: number) {
  if (count <= 1) {
    return Shapes.RoundedCorner(20);
  }
  if (index === 0) {
    return Shapes.RoundedCorner({
      topStart: 20,
      topEnd: 20,
      bottomStart: 4,
      bottomEnd: 4,
    });
  }
  if (index === count - 1) {
    return Shapes.RoundedCorner({
      topStart: 4,
      topEnd: 4,
      bottomStart: 20,
      bottomEnd: 20,
    });
  }
  return Shapes.RoundedCorner(4);
}

export function SettingsSection({ title, children }: SettingsSectionProps) {
  const { isDark, seedColor, colors } = useAppColors();

  return (
    <View style={styles.section}>
      <Text
        style={{
          color: colors.onSurfaceVariant,
          fontFamily: SANS_FONT.semiBold,
          fontSize: 11,
          letterSpacing: 1.4,
          textTransform: "uppercase",
          paddingHorizontal: 4,
        }}
      >
        {title}
      </Text>

      <Host
        matchContents={{ vertical: true }}
        style={{ width: "100%" }}
        colorScheme={isDark ? "dark" : "light"}
        seedColor={seedColor}
      >
        <Column modifiers={[fillMaxWidth()]} verticalArrangement={{ spacedBy: 3 }}>
          {children}
        </Column>
      </Host>
    </View>
  );
}

const styles = StyleSheet.create({
  section: {
    paddingHorizontal: 16,
    gap: 8,
  },
});
