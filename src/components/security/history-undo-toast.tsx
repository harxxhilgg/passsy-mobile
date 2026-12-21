import { useEffect, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import Reanimated, {
  Easing,
  useAnimatedProps,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import Svg, { Circle } from "react-native-svg";

import { useAppColors } from "@/hooks/use-app-colors";
import { SANS_FONT } from "@/lib/fonts";

export const UNDO_TOAST_DURATION_MS = 5000;

const AnimatedCircle = Reanimated.createAnimatedComponent(Circle);
const RING_SIZE = 30;
const RING_STROKE = 2.5;
const RING_RADIUS = (RING_SIZE - RING_STROKE) / 2;
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;

interface HistoryUndoToastProps {
  toastKey: string;
  label: string;
  onUndo: () => void;
}

export function HistoryUndoToast({ toastKey, label, onUndo }: HistoryUndoToastProps) {
  const { isDark, colors, satin } = useAppColors();
  const [secondsLeft, setSecondsLeft] = useState(5);
  const progress = useSharedValue(1);

  useEffect(() => {
    progress.set(1);
    progress.set(
      withTiming(0, {
        duration: UNDO_TOAST_DURATION_MS,
        easing: Easing.linear,
      }),
    );

    const interval = setInterval(() => {
      setSecondsLeft((prev) => Math.max(1, prev - 1));
    }, 1000);

    return () => {
      clearInterval(interval);
    };
  }, [toastKey, progress]);

  const animatedCircleProps = useAnimatedProps(() => ({
    strokeDashoffset: RING_CIRCUMFERENCE * (1 - progress.value),
  }));

  const pillBg = isDark ? "#18181C" : "#18181B";
  const ringTrack = "rgba(255, 255, 255, 0.18)";
  const ringStroke = colors.primary;

  return (
    <View
      accessibilityRole="alert"
      style={[
        styles.pill,
        {
          backgroundColor: pillBg,
          borderColor: satin.hairline,
        },
      ]}
    >
      <View style={styles.ringWrap}>
        <Svg width={RING_SIZE} height={RING_SIZE} style={styles.svgRotate}>
          <Circle
            cx={RING_SIZE / 2}
            cy={RING_SIZE / 2}
            r={RING_RADIUS}
            stroke={ringTrack}
            strokeWidth={RING_STROKE}
            fill="none"
          />
          <AnimatedCircle
            cx={RING_SIZE / 2}
            cy={RING_SIZE / 2}
            r={RING_RADIUS}
            stroke={isDark ? "#FFFFFF" : ringStroke}
            strokeWidth={RING_STROKE}
            strokeLinecap="round"
            strokeDasharray={RING_CIRCUMFERENCE}
            animatedProps={animatedCircleProps}
            fill="none"
          />
        </Svg>
        <Text
          style={{
            position: "absolute",
            color: "#FFFFFF",
            fontFamily: SANS_FONT.semiBold,
            fontSize: 11,
            fontVariant: ["tabular-nums"],
          }}
        >
          {secondsLeft}
        </Text>
      </View>

      <Text
        numberOfLines={1}
        style={{
          flex: 1,
          color: "#F4F4F5",
          fontFamily: SANS_FONT.medium,
          fontSize: 14,
        }}
      >
        {label}
      </Text>

      <Pressable
        onPress={onUndo}
        hitSlop={10}
        android_ripple={{ color: "rgba(255,255,255,0.12)", borderless: true }}
        style={styles.undoBtn}
      >
        <Text
          style={{
            color: "#FFFFFF",
            fontFamily: SANS_FONT.semiBold,
            fontSize: 14,
          }}
        >
          Undo
        </Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  pill: {
    width: "92%",
    borderRadius: 999,
    borderWidth: 1,
    paddingVertical: 10,
    paddingLeft: 12,
    paddingRight: 18,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    shadowColor: "#000000",
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.45,
    shadowRadius: 20,
    elevation: 10,
  },
  ringWrap: {
    width: RING_SIZE,
    height: RING_SIZE,
    alignItems: "center",
    justifyContent: "center",
  },
  svgRotate: {
    transform: [{ rotate: "-90deg" }],
  },
  undoBtn: {
    paddingVertical: 4,
    paddingHorizontal: 6,
  },
});
