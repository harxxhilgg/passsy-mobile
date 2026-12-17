import { Host, Text as ComposeText, TextButton } from "@expo/ui/jetpack-compose";
import { useEffect, useState } from "react";
import { View } from "react-native";
import Reanimated, {
  Easing,
  useAnimatedProps,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import Svg, { Circle } from "react-native-svg";

import { Text } from "@/components/ui/text";
import { useAppColors } from "@/hooks/use-app-colors";

export const UNDO_TOAST_DURATION_MS = 5000;

const AnimatedCircle = Reanimated.createAnimatedComponent(Circle);
const RING_SIZE = 28;
const RING_STROKE = 2.5;
const RING_RADIUS = (RING_SIZE - RING_STROKE) / 2;
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;

interface HistoryUndoToastProps {
  toastKey: string;
  label: string;
  onUndo: () => void;
}

/**
 * Custom react-native-toast-message view with a 5-second circular countdown ring
 * and a Jetpack Compose Undo TextButton.
 */
export function HistoryUndoToast({ toastKey, label, onUndo }: HistoryUndoToastProps) {
  const { isDark, seedColor, colors } = useAppColors();
  const [secondsLeft, setSecondsLeft] = useState(5);
  const progress = useSharedValue(1);

  useEffect(() => {
    progress.value = 1;
    progress.value = withTiming(0, {
      duration: UNDO_TOAST_DURATION_MS,
      easing: Easing.linear,
    });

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

  return (
    <View
      style={{
        width: "92%",
        backgroundColor: colors.inverseSurface,
        borderRadius: 16,
        paddingVertical: 8,
        paddingLeft: 14,
        paddingRight: 8,
        flexDirection: "row",
        alignItems: "center",
        gap: 12,
        shadowColor: "#000000",
        shadowOffset: { width: 0, height: 6 },
        shadowOpacity: 0.24,
        shadowRadius: 14,
        elevation: 8,
      }}
      accessibilityRole="alert"
    >
      <View
        style={{
          width: RING_SIZE,
          height: RING_SIZE,
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <Svg width={RING_SIZE} height={RING_SIZE} style={{ transform: [{ rotate: "-90deg" }] }}>
          <Circle
            cx={RING_SIZE / 2}
            cy={RING_SIZE / 2}
            r={RING_RADIUS}
            stroke={colors.inverseOnSurface}
            strokeOpacity={0.22}
            strokeWidth={RING_STROKE}
            fill="none"
          />
          <AnimatedCircle
            cx={RING_SIZE / 2}
            cy={RING_SIZE / 2}
            r={RING_RADIUS}
            stroke={colors.inversePrimary}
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
            color: colors.inverseOnSurface,
            fontSize: 11,
            fontWeight: "700",
          }}
        >
          {secondsLeft}
        </Text>
      </View>

      <Text
        numberOfLines={1}
        style={{ flex: 1, color: colors.inverseOnSurface }}
        className="text-sm font-medium"
      >
        {label}
      </Text>

      <Host matchContents colorScheme={isDark ? "dark" : "light"} seedColor={seedColor}>
        <TextButton
          onClick={onUndo}
          colors={{ contentColor: colors.inversePrimary }}
          contentPadding={{ start: 10, top: 6, end: 10, bottom: 6 }}
        >
          <ComposeText style={{ fontWeight: "bold" }}>Undo</ComposeText>
        </TextButton>
      </Host>
    </View>
  );
}
