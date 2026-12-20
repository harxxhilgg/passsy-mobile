import * as Haptics from "expo-haptics";
import { LinearGradient } from "expo-linear-gradient";
import { Check, X } from "lucide-react-native";
import { useEffect } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from "react-native-reanimated";

import { useAppColors } from "@/hooks/use-app-colors";

const TRACK_WIDTH = 52;
const TRACK_HEIGHT = 30;
const TRACK_PADDING = 3;
const THUMB_SIZE = 24;
const MAX_TRANSLATE = TRACK_WIDTH - TRACK_PADDING * 2 - THUMB_SIZE;

interface SatinSwitchProps {
  value: boolean;
  onValueChange: (next: boolean) => void;
  disabled?: boolean;
  accessibilityLabel?: string;
}

export function SatinSwitch({
  value,
  onValueChange,
  disabled = false,
  accessibilityLabel,
}: SatinSwitchProps) {
  const { isDark, satin } = useAppColors();
  const translateX = useSharedValue(value ? MAX_TRANSLATE : 0);

  useEffect(() => {
    translateX.set(
      withSpring(value ? MAX_TRANSLATE : 0, {
        damping: 20,
        stiffness: 340,
        mass: 0.7,
      }),
    );
  }, [translateX, value]);

  const thumbStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: translateX.value }],
  }));

  const handleToggle = () => {
    if (disabled) return;
    void Haptics.selectionAsync();
    onValueChange(!value);
  };

  const offTrackBg = isDark ? "#111114" : "#E2E2E8";
  const offTrackBorder = isDark ? "rgba(255, 255, 255, 0.14)" : "rgba(18, 18, 20, 0.14)";
  const onThumbBg = isDark ? "#121215" : "#FFFFFF";
  const onIconColor = isDark ? "#F4F4F5" : "#121214";
  const offThumbBg = isDark ? "#3A3A42" : "#FFFFFF";
  const offIconColor = isDark ? "#E4E4E7" : "#5B5B64";

  return (
    <Pressable
      onPress={handleToggle}
      disabled={disabled}
      accessibilityRole="switch"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ checked: value, disabled }}
      style={{ opacity: disabled ? 0.5 : 1 }}
    >
      {value ? (
        <LinearGradient
          colors={[satin.buttonGradient[0], satin.buttonGradient[1]]}
          start={{ x: 0.5, y: 0 }}
          end={{ x: 0.5, y: 1 }}
          style={[
            styles.track,
            {
              borderColor: satin.buttonRim,
            },
          ]}
        >
          <Animated.View style={[styles.thumb, thumbStyle, { backgroundColor: onThumbBg }]}>
            <Check size={14} strokeWidth={2.8} color={onIconColor} />
          </Animated.View>
        </LinearGradient>
      ) : (
        <View
          style={[
            styles.track,
            {
              backgroundColor: offTrackBg,
              borderColor: offTrackBorder,
            },
          ]}
        >
          <Animated.View style={[styles.thumb, thumbStyle, { backgroundColor: offThumbBg }]}>
            <X size={13} strokeWidth={2.6} color={offIconColor} />
          </Animated.View>
        </View>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  track: {
    width: TRACK_WIDTH,
    height: TRACK_HEIGHT,
    borderRadius: 999,
    borderWidth: 1,
    padding: TRACK_PADDING,
    justifyContent: "center",
  },
  thumb: {
    width: THUMB_SIZE,
    height: THUMB_SIZE,
    borderRadius: 999,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.25,
    shadowRadius: 3,
    elevation: 2,
  },
});
