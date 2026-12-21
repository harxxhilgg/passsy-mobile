import { LinearGradient } from "expo-linear-gradient";
import { useEffect } from "react";
import { StyleSheet, View } from "react-native";
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from "react-native-reanimated";

import { useAppColors } from "@/hooks/use-app-colors";

interface SatinProgressBarProps {
  /** Progress from 0 to 100 */
  progress: number;
  height?: number;
  padding?: number;
}

export function SatinProgressBar({ progress, height = 10, padding = 1 }: SatinProgressBarProps) {
  const { isDark, monetActive } = useAppColors();
  const clamped = Math.max(8, Math.min(100, progress));
  const animatedWidth = useSharedValue(clamped);

  useEffect(() => {
    animatedWidth.set(withTiming(clamped, { duration: 240 }));
  }, [animatedWidth, clamped]);

  const fillStyle = useAnimatedStyle(() => ({
    width: `${animatedWidth.value}%`,
  }));

  const trackColor = monetActive && isDark ? "#090E10" : isDark ? "#0B0B0E" : "#DFDFE6";
  const trackBorder = isDark ? "rgba(255, 255, 255, 0.05)" : "rgba(18, 18, 20, 0.06)";

  const fillColors: readonly [string, string, string] =
    monetActive && isDark
      ? ["#E2F4FA", "#A9D2DF", "#6F9AA9"]
      : isDark
        ? ["#FFFFFF", "#D4D4D8", "#8E8E93"]
        : ["#606060", "#262629", "#0C0C0C"];

  return (
    <View
      style={[
        styles.track,
        {
          height,
          padding,
          backgroundColor: trackColor,
          borderColor: trackBorder,
        },
      ]}
    >
      <Animated.View style={[styles.fillWrap, fillStyle]}>
        <LinearGradient
          colors={[fillColors[0], fillColors[1], fillColors[2]]}
          start={{ x: 0, y: 0.5 }}
          end={{ x: 1, y: 0.5 }}
          style={styles.fill}
        />
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  track: {
    width: "100%",
    borderRadius: 999,
    borderWidth: 1,
    overflow: "hidden",
    justifyContent: "center",
  },
  fillWrap: {
    height: "100%",
    borderRadius: 999,
    overflow: "hidden",
  },
  fill: {
    flex: 1,
    borderRadius: 999,
  },
});
