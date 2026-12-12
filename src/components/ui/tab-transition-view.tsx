import { useFocusEffect } from "expo-router";
import { useCallback, useState, type ReactNode } from "react";
import Animated, { Easing, useAnimatedStyle, withTiming } from "react-native-reanimated";

interface TabTransitionViewProps {
  children: ReactNode;
}

const TRANSITION_CONFIG = {
  duration: 190,
  easing: Easing.out(Easing.cubic),
};

export function TabTransitionView({ children }: TabTransitionViewProps) {
  const [isFocused, setIsFocused] = useState(false);

  useFocusEffect(
    useCallback(() => {
      setIsFocused(true);
      return () => setIsFocused(false);
    }, []),
  );

  const animatedStyle = useAnimatedStyle(() => ({
    flex: 1,
    opacity: isFocused ? withTiming(1, TRANSITION_CONFIG) : 0,
    transform: [{ translateY: isFocused ? withTiming(0, TRANSITION_CONFIG) : 10 }],
  }));

  return <Animated.View style={animatedStyle}>{children}</Animated.View>;
}
