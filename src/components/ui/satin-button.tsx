import * as Haptics from "expo-haptics";
import { LinearGradient } from "expo-linear-gradient";
import type { ReactNode } from "react";
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from "react-native";
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from "react-native-reanimated";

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
}

export function SatinButton({
  label,
  onPress,
  leading,
  isLoading = false,
  disabled = false,
  height = 52,
}: SatinButtonProps) {
  const { satin } = useAppColors();
  const scale = useSharedValue(1);
  const dim = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
    opacity: dim.value,
  }));

  const isDisabled = disabled || isLoading;

  const handlePressIn = () => {
    scale.set(withSpring(0.98, { damping: 20, stiffness: 380 }));
    dim.set(withSpring(0.92, { damping: 20, stiffness: 380 }));
  };

  const handlePressOut = () => {
    scale.set(withSpring(1, { damping: 20, stiffness: 380 }));
    dim.set(withSpring(1, { damping: 20, stiffness: 380 }));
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
        colors={[satin.buttonGradient[0], satin.buttonGradient[1]]}
        start={{ x: 0.5, y: 0 }}
        end={{ x: 0.5, y: 1 }}
        style={[
          styles.gradient,
          {
            borderRadius: 999,
            borderWidth: 1,
            borderColor: satin.buttonRim,
          },
        ]}
      >
        <View style={styles.content}>
          {isLoading ? (
            <ActivityIndicator size="small" color={satin.buttonText} />
          ) : (
            (leading ?? null)
          )}
          <Text
            style={{
              color: satin.buttonText,
              fontFamily: SANS_FONT.medium,
              fontSize: 15,
              letterSpacing: -0.1,
            }}
          >
            {label}
          </Text>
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
