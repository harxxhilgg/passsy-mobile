import { Host, LoadingIndicator } from "@expo/ui/jetpack-compose";
import { size } from "@expo/ui/jetpack-compose/modifiers";
import * as Haptics from "expo-haptics";
import { LinearGradient } from "expo-linear-gradient";
import type { ReactNode } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";

import { useAppColors } from "@/hooks/use-app-colors";
import { SANS_FONT } from "@/lib/fonts";

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

interface SatinButtonProps {
  label: string;
  onPress: () => void;
  leading?: ReactNode;
  isLoading?: boolean;
  disabled?: boolean;
  height?: number;
  variant?: "primary" | "destructive";
}

export function SatinButton({
  label,
  onPress,
  leading,
  isLoading = false,
  disabled = false,
  height = 52,
  variant = "primary",
}: SatinButtonProps) {
  const { isDark, seedColor, satin } = useAppColors();
  const scale = useSharedValue(1);
  const dim = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
    opacity: dim.value,
  }));

  const isDisabled = disabled || isLoading;
  const isDestructive = variant === "destructive";

  const gradientColors: readonly [string, string] = isDestructive
    ? ["#B9383A", "#831F22"]
    : satin.buttonGradient;
  const rimColor = isDestructive ? "rgba(255, 255, 255, 0.28)" : satin.buttonRim;
  const textColor = isDestructive ? "#FFFFFF" : satin.buttonText;

  const handlePressIn = () => {
    scale.set(withTiming(0.98, { duration: 90, easing: Easing.out(Easing.cubic) }));
    dim.set(withTiming(0.92, { duration: 90, easing: Easing.out(Easing.cubic) }));
  };

  const handlePressOut = () => {
    scale.set(withTiming(1, { duration: 140, easing: Easing.out(Easing.cubic) }));
    dim.set(withTiming(1, { duration: 140, easing: Easing.out(Easing.cubic) }));
  };

  const handlePress = () => {
    if (isDisabled) return;
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    onPress();
  };

  return (
    <AnimatedPressable
      onPress={handlePress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      disabled={isDisabled}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled: isDisabled, busy: isLoading }}
      style={[
        styles.shadow,
        animatedStyle,
        {
          height,
          borderRadius: 999,
          opacity: disabled && !isLoading ? 0.55 : 1,
        },
      ]}
    >
      <LinearGradient
        colors={[gradientColors[0], gradientColors[1]]}
        start={{ x: 0.5, y: 0 }}
        end={{ x: 0.5, y: 1 }}
        style={[
          styles.gradient,
          {
            borderRadius: 999,
            borderWidth: 1,
            borderColor: rimColor,
          },
        ]}
      >
        <View style={styles.content}>
          {isLoading ? (
            <Host
              style={{ width: 24, height: 24 }}
              colorScheme={isDark ? "dark" : "light"}
              seedColor={seedColor}
            >
              <LoadingIndicator color={textColor} modifiers={[size(22, 22)]} />
            </Host>
          ) : (
            <>
              {leading ?? null}
              <Text
                style={{
                  color: textColor,
                  fontFamily: SANS_FONT.medium,
                  fontSize: 15,
                  letterSpacing: -0.1,
                }}
              >
                {label}
              </Text>
            </>
          )}
        </View>
      </LinearGradient>
    </AnimatedPressable>
  );
}

const styles = StyleSheet.create({
  shadow: {
    width: "100%",
    shadowColor: "#000000",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  gradient: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 20,
  },
  content: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 11,
  },
});
