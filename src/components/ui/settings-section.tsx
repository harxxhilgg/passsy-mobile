import { Column, Host } from "@expo/ui/jetpack-compose";
import { fillMaxWidth } from "@expo/ui/jetpack-compose/modifiers";
import type { ReactNode } from "react";
import { View } from "react-native";

import { Text } from "@/components/ui/text";
import { useAppColors } from "@/hooks/use-app-colors";

interface SettingsSectionProps {
  title: string;
  children: ReactNode;
}

export function SettingsSection({ title, children }: SettingsSectionProps) {
  const { isDark, seedColor, colors } = useAppColors();

  return (
    <View className="px-4">
      <Text
        style={{ color: colors.onBackground }}
        className="mb-2.5 px-1 text-sm font-semibold"
      >
        {title}
      </Text>

      <View
        style={{
          backgroundColor: colors.surfaceContainer,
          borderColor: colors.outlineVariant,
        }}
        className="overflow-hidden rounded-2xl border"
      >
        <Host
          matchContents={{ vertical: true }}
          style={{ width: "100%" }}
          colorScheme={isDark ? "dark" : "light"}
          seedColor={seedColor}
        >
          <Column modifiers={[fillMaxWidth()]}>{children}</Column>
        </Host>
      </View>
    </View>
  );
}
