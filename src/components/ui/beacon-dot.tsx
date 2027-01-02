import { useIsFocused } from "expo-router";
import { useEffect } from "react";
import { View } from "react-native";
import Animated, {
  cancelAnimation,
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from "react-native-reanimated";

interface BeaconDotProps {
  color: string;
  size?: number;
  duration?: number;
}

export function BeaconDot({ color, size = 6, duration = 1600 }: BeaconDotProps) {
  const isFocused = useIsFocused();
  const progress = useSharedValue(0);

  useEffect(() => {
    if (!isFocused) {
      cancelAnimation(progress);
      progress.set(0);
      return;
    }

    progress.set(0);
    progress.set(
      withRepeat(
        withTiming(1, {
          duration,
          easing: Easing.out(Easing.ease),
        }),
        -1,
        false,
      ),
    );

    return () => {
      cancelAnimation(progress);
    };
  }, [duration, isFocused, progress]);

  const pulseStyle = useAnimatedStyle(() => {
    const scale = 1 + progress.value * 1.6;
    const opacity = 0.65 * (1 - progress.value);
    return {
      transform: [{ scale }],
      opacity,
    };
  });

  const containerSize = size * 2.5;

  return (
    <View
      style={{ width: containerSize, height: containerSize }}
      className="items-center justify-center"
    >
      <Animated.View
        style={[
          {
            position: "absolute",
            width: size,
            height: size,
            borderRadius: size / 2,
            backgroundColor: color,
          },
          pulseStyle,
        ]}
      />
      <View
        style={{
          width: size,
          height: size,
          borderRadius: size / 2,
          backgroundColor: color,
        }}
      />
    </View>
  );
}
