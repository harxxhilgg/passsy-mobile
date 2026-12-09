import { Column, Host } from "@expo/ui/jetpack-compose";
import { fillMaxWidth, Shapes } from "@expo/ui/jetpack-compose/modifiers";
import type { ReactNode } from "react";
import { View } from "react-native";

import { Text } from "@/components/ui/text";
import { useAppColors } from "@/hooks/use-app-colors";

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
    <View className="px-4">
      <Text style={{ color: colors.onBackground }} className="mb-2.5 px-1 text-sm font-semibold">
        {title}
      </Text>

      <Host
        matchContents={{ vertical: true }}
        style={{ width: "100%" }}
        colorScheme={isDark ? "dark" : "light"}
        seedColor={seedColor}
      >
        <Column modifiers={[fillMaxWidth()]} verticalArrangement={{ spacedBy: 2 }}>
          {children}
        </Column>
      </Host>
    </View>
  );
}
