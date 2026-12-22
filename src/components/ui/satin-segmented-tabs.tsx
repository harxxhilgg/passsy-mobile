import * as Haptics from "expo-haptics";
import { LinearGradient } from "expo-linear-gradient";
import { useEffect, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from "react-native-reanimated";

import { useAppColors } from "@/hooks/use-app-colors";
import { SANS_FONT } from "@/lib/fonts";

export interface SatinSegmentedOption<T extends string> {
  value: T;
  label: string;
}

interface SatinSegmentedTabsProps<T extends string> {
  options: readonly SatinSegmentedOption<T>[];
  value: T;
  onChange: (value: T) => void;
}

const TRACK_PADDING = 4;

export function SatinSegmentedTabs<T extends string>({
  options,
  value,
  onChange,
}: SatinSegmentedTabsProps<T>) {
  const { isDark, monetActive, colors, satin } = useAppColors();
  const [trackWidth, setTrackWidth] = useState(0);

  const activeIndex = Math.max(
    0,
    options.findIndex((opt) => opt.value === value),
  );
  const tabWidth = trackWidth > 0 ? (trackWidth - TRACK_PADDING * 2) / options.length : 0;

  const translateX = useSharedValue(activeIndex * tabWidth);

  useEffect(() => {
    translateX.set(
      withSpring(activeIndex * tabWidth, {
        damping: 22,
        stiffness: 290,
        mass: 0.7,
      }),
    );
  }, [activeIndex, tabWidth, translateX]);

  const indicatorStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: translateX.value }],
  }));

  const trackBg = monetActive
    ? colors.surfaceContainerLow
    : isDark
      ? "#0D0D10"
      : "#E4E4E8";
  const activeColors: readonly [string, string] = monetActive
    ? [colors.surfaceContainerHighest, colors.surfaceContainerHigh]
    : isDark
      ? ["#323238", "#222227"]
      : ["#FFFFFF", "#F0F0F4"];
  const activeRim = monetActive
    ? colors.outlineVariant
    : isDark
      ? "rgba(255, 255, 255, 0.16)"
      : "rgba(18, 18, 20, 0.10)";

  return (
    <View
      onLayout={(e) => setTrackWidth(e.nativeEvent.layout.width)}
      style={[
        styles.track,
        {
          backgroundColor: trackBg,
          borderColor: satin.hairline,
        },
      ]}
    >
      {tabWidth > 0 ? (
        <Animated.View
          style={[
            styles.activeWrap,
            indicatorStyle,
            {
              width: tabWidth,
            },
          ]}
        >
          <LinearGradient
            colors={[activeColors[0], activeColors[1]]}
            start={{ x: 0.5, y: 0 }}
            end={{ x: 0.5, y: 1 }}
            style={[styles.activePill, { borderColor: activeRim }]}
          />
        </Animated.View>
      ) : null}

      {options.map((option) => {
        const isSelected = option.value === value;
        return (
          <Pressable
            key={option.value}
            accessibilityRole="tab"
            accessibilityState={{ selected: isSelected }}
            onPress={() => {
              if (!isSelected) {
                void Haptics.selectionAsync();
                onChange(option.value);
              }
            }}
            style={styles.tab}
          >
            <Text
              numberOfLines={1}
              style={{
                color: isSelected ? colors.onSurface : colors.onSurfaceVariant,
                fontFamily: isSelected ? SANS_FONT.semiBold : SANS_FONT.medium,
                fontSize: 13.5,
              }}
            >
              {option.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  track: {
    flexDirection: "row",
    alignItems: "center",
    height: 46,
    borderRadius: 999,
    borderWidth: 1,
    padding: TRACK_PADDING,
    overflow: "hidden",
  },
  activeWrap: {
    position: "absolute",
    left: TRACK_PADDING,
    top: TRACK_PADDING,
    bottom: TRACK_PADDING,
    borderRadius: 999,
  },
  activePill: {
    flex: 1,
    borderRadius: 999,
    borderWidth: 1,
  },
  tab: {
    flex: 1,
    height: "100%",
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 999,
  },
});
