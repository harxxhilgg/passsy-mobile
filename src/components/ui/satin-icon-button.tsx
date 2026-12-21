import * as Haptics from "expo-haptics";
import { LinearGradient } from "expo-linear-gradient";
import type { ReactNode } from "react";
import { Pressable, StyleSheet } from "react-native";
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";

import { useAppColors } from "@/hooks/use-app-colors";

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

interface SatinIconButtonProps {
  onPress: () => void;
  accessibilityLabel: string;
  children: ReactNode;
  size?: number;
  borderRadius?: number;
}

export function SatinIconButton({
  onPress,
  accessibilityLabel,
  children,
  size = 48,
  borderRadius = 16,
}: SatinIconButtonProps) {
  const { isDark, monetActive } = useAppColors();
  const scale = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const bgColors: readonly [string, string] =
    monetActive && isDark
      ? ["#1E2A30", "#0E1518"]
      : isDark
        ? ["#1E1E22", "#0C0C0F"]
        : ["#FFFFFF", "#ECECF0"];

  const borderColor =
    monetActive && isDark
      ? "rgba(175, 218, 232, 0.16)"
      : isDark
        ? "rgba(255, 255, 255, 0.14)"
        : "rgba(18, 18, 20, 0.10)";

  return (
    <AnimatedPressable
      onPress={() => {
        void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        onPress();
      }}
      onPressIn={() =>
        scale.set(withTiming(0.94, { duration: 90, easing: Easing.out(Easing.cubic) }))
      }
      onPressOut={() =>
        scale.set(withTiming(1, { duration: 140, easing: Easing.out(Easing.cubic) }))
      }
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      style={[
        styles.outer,
        animatedStyle,
        {
          width: size,
          height: size,
          borderRadius,
          backgroundColor: bgColors[1],
          borderColor,
        },
      ]}
    >
      <LinearGradient
        colors={[bgColors[0], bgColors[1]]}
        start={{ x: 0.5, y: 0 }}
        end={{ x: 0.5, y: 1 }}
        style={[styles.inner, { borderRadius: Math.max(0, borderRadius - 1) }]}
      >
        {children}
      </LinearGradient>
    </AnimatedPressable>
  );
}

const styles = StyleSheet.create({
  outer: {
    borderWidth: 1,
    overflow: "hidden",
    shadowColor: "#000000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.12,
    shadowRadius: 4,
    elevation: 2,
  },
  inner: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
});
