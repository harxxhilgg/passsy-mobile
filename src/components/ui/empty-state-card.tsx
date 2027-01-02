import type { ReactNode } from "react";
import { StyleSheet, Text, View, type StyleProp, type ViewStyle } from "react-native";

import { useAppColors } from "@/hooks/use-app-colors";
import { SANS_FONT } from "@/lib/fonts";

interface EmptyStateCardProps {
  icon: ReactNode;
  title: string;
  description: string;
  action?: ReactNode;
  style?: StyleProp<ViewStyle>;
}

export function EmptyStateCard({ icon, title, description, action, style }: EmptyStateCardProps) {
  const { colors } = useAppColors();

  return (
    <View
      style={[
        styles.card,
        {
          backgroundColor: colors.surfaceContainer,
          borderColor: colors.outlineVariant,
        },
        style,
      ]}
    >
      <View
        style={[
          styles.iconSurface,
          {
            backgroundColor: colors.surfaceContainerHigh,
          },
        ]}
      >
        {icon}
      </View>

      <Text
        style={[
          styles.title,
          {
            color: colors.onSurface,
            fontFamily: SANS_FONT.semiBold,
          },
        ]}
      >
        {title}
      </Text>

      <Text
        style={[
          styles.description,
          {
            color: colors.onSurfaceVariant,
            fontFamily: SANS_FONT.regular,
          },
        ]}
      >
        {description}
      </Text>

      {action ? <View style={styles.actionWrap}>{action}</View> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    width: "100%",
    marginTop: 24,
    padding: 18,
    borderRadius: 25,
    borderWidth: 1,
    alignItems: "center",
  },
  iconSurface: {
    width: 36,
    height: 36,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 14,
  },
  title: {
    fontSize: 17,
    lineHeight: 22,
    letterSpacing: -0.25,
    textAlign: "center",
  },
  description: {
    fontSize: 13.5,
    lineHeight: 19,
    marginTop: 5,
    textAlign: "center",
  },
  actionWrap: {
    marginTop: 10,
    alignItems: "center",
  },
});
