import { LinearGradient } from "expo-linear-gradient";
import type { ReactNode } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { useAppColors } from "@/hooks/use-app-colors";
import { SANS_FONT } from "@/lib/fonts";

export function getGroupedBorderRadii(index: number, count: number) {
  if (count <= 1) {
    return {
      borderTopLeftRadius: 20,
      borderTopRightRadius: 20,
      borderBottomLeftRadius: 20,
      borderBottomRightRadius: 20,
    };
  }
  if (index === 0) {
    return {
      borderTopLeftRadius: 20,
      borderTopRightRadius: 20,
      borderBottomLeftRadius: 5,
      borderBottomRightRadius: 5,
    };
  }
  if (index === count - 1) {
    return {
      borderTopLeftRadius: 5,
      borderTopRightRadius: 5,
      borderBottomLeftRadius: 20,
      borderBottomRightRadius: 20,
    };
  }
  return {
    borderTopLeftRadius: 5,
    borderTopRightRadius: 5,
    borderBottomLeftRadius: 5,
    borderBottomRightRadius: 5,
  };
}

interface SatinListRowProps {
  title: string;
  subtitle?: string;
  icon?: ReactNode;
  trailing?: ReactNode;
  index: number;
  count: number;
  selected?: boolean;
  highlightIcon?: boolean;
  backgroundColor?: string;
  onPress?: () => void;
  disabled?: boolean;
}

export function SatinListRow({
  title,
  subtitle,
  icon,
  trailing,
  index,
  count,
  selected = false,
  highlightIcon = false,
  backgroundColor,
  onPress,
  disabled = false,
}: SatinListRowProps) {
  const { isDark, colors, satin } = useAppColors();
  const radii = getGroupedBorderRadii(index, count);
  const cardBg = backgroundColor ?? colors.surfaceContainer;

  const content = (
    <View style={styles.inner}>
      {icon ? (
        highlightIcon ? (
          <LinearGradient
            colors={[satin.buttonGradient[0], satin.buttonGradient[1]]}
            start={{ x: 0.5, y: 0 }}
            end={{ x: 0.5, y: 1 }}
            style={[styles.iconCircle, { borderColor: satin.buttonRim }]}
          >
            {icon}
          </LinearGradient>
        ) : (
          <View
            style={[
              styles.iconCircle,
              {
                backgroundColor: colors.background,
              },
            ]}
          >
            {icon}
          </View>
        )
      ) : null}

      <View style={styles.textCol}>
        <Text
          numberOfLines={1}
          style={{
            color: colors.onSurface,
            fontFamily: selected ? SANS_FONT.semiBold : SANS_FONT.medium,
            fontSize: 15,
          }}
        >
          {title}
        </Text>
        {subtitle ? (
          <Text
            numberOfLines={1}
            style={{
              color: colors.onSurfaceVariant,
              fontFamily: SANS_FONT.regular,
              fontSize: 12.5,
            }}
          >
            {subtitle}
          </Text>
        ) : null}
      </View>

      {trailing ?? null}
    </View>
  );

  return (
    <View
      style={[
        styles.outer,
        radii,
        {
          backgroundColor: cardBg,
          opacity: disabled ? 0.55 : 1,
        },
      ]}
    >
      {onPress ? (
        <Pressable
          onPress={onPress}
          disabled={disabled}
          android_ripple={{
            color: isDark ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.06)",
          }}
        >
          {content}
        </Pressable>
      ) : (
        content
      )}
    </View>
  );
}

interface SatinListSectionProps {
  title: string;
  children: ReactNode;
}

export function SatinListSection({ title, children }: SatinListSectionProps) {
  const { colors } = useAppColors();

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
      <View style={styles.group}>{children}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  section: {
    paddingHorizontal: 16,
    gap: 8,
  },
  group: {
    gap: 3,
  },
  outer: {
    overflow: "hidden",
  },
  inner: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  iconCircle: {
    width: 42,
    height: 42,
    borderRadius: 21,
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },
  textCol: {
    flex: 1,
    minWidth: 0,
    gap: 2,
  },
});
