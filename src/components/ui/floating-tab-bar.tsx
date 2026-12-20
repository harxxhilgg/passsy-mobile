import { BlurView } from "expo-blur";
import * as Haptics from "expo-haptics";
import { LinearGradient } from "expo-linear-gradient";
import type { BottomTabBarProps } from "expo-router/build/layouts/Tabs";
import { useEffect } from "react";
import { Image, type ImageSourcePropType, Pressable, StyleSheet, View } from "react-native";
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from "react-native-reanimated";

import { useAppColors } from "@/hooks/use-app-colors";

const DOCK_WIDTH = 276;
const DOCK_HEIGHT = 60;
const DOCK_PADDING = 8;
const PILL_WIDTH = 56;
const PILL_HEIGHT = 44;
const TAB_COUNT = 4;
const SLOT_STEP = (DOCK_WIDTH - DOCK_PADDING * 2 - PILL_WIDTH) / (TAB_COUNT - 1);

const TAB_CONFIG: Record<
  string,
  {
    label: string;
    icon: ImageSourcePropType;
    filledIcon: ImageSourcePropType;
  }
> = {
  index: {
    label: "Generate",
    icon: require("@/assets/images/tabIcons/key.png"),
    filledIcon: require("@/assets/images/tabIcons/key-filled.png"),
  },
  vault: {
    label: "Vault",
    icon: require("@/assets/images/tabIcons/lock.png"),
    filledIcon: require("@/assets/images/tabIcons/lock-filled.png"),
  },
  security: {
    label: "Security",
    icon: require("@/assets/images/tabIcons/shield.png"),
    filledIcon: require("@/assets/images/tabIcons/shield-filled.png"),
  },
  settings: {
    label: "Settings",
    icon: require("@/assets/images/tabIcons/gear.png"),
    filledIcon: require("@/assets/images/tabIcons/gear-filled.png"),
  },
};

export function FloatingTabBar({
  state,
  descriptors,
  emitter,
  navigateToTab,
  insets,
}: BottomTabBarProps) {
  const { isDark, monetActive, colors, satin } = useAppColors();

  const activeIndex = state.index;
  const translateX = useSharedValue(activeIndex * SLOT_STEP);

  useEffect(() => {
    translateX.set(
      withSpring(activeIndex * SLOT_STEP, {
        damping: 22,
        stiffness: 280,
        mass: 0.7,
      }),
    );
  }, [activeIndex, translateX]);

  const indicatorStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: translateX.value }],
  }));

  const dockBg = monetActive
    ? isDark
      ? "rgba(20, 29, 34, 0.88)"
      : "rgba(255, 255, 255, 0.86)"
    : isDark
      ? "rgba(18, 18, 21, 0.88)"
      : "rgba(255, 255, 255, 0.88)";

  const bottomOffset = Math.max(insets.bottom, 16) + 6;

  return (
    <View pointerEvents="box-none" style={[styles.wrapper, { bottom: bottomOffset }]}>
      <View style={[styles.shadow, { borderColor: satin.hairline }]}>
        <BlurView
          intensity={isDark ? 36 : 45}
          tint={isDark ? "dark" : "light"}
          style={[styles.dock, { backgroundColor: dockBg }]}
        >
          {/* Animated metallic satin active pill indicator */}
          <Animated.View style={[styles.activePillWrap, indicatorStyle]}>
            <LinearGradient
              colors={[satin.buttonGradient[0], satin.buttonGradient[1]]}
              start={{ x: 0.5, y: 0 }}
              end={{ x: 0.5, y: 1 }}
              style={[styles.activePill, { borderColor: satin.buttonRim }]}
            />
          </Animated.View>

          {state.routes.map((route, index) => {
            const { options } = descriptors[route.key];
            const isFocused = state.index === index;
            const config = TAB_CONFIG[route.name] ?? TAB_CONFIG.index;

            const onPress = () => {
              const event = emitter.emit({
                type: "tabPress",
                target: route.key,
                canPreventDefault: true,
              });

              if (!isFocused && !event.defaultPrevented) {
                void Haptics.selectionAsync();
                navigateToTab(route.key);
              }
            };

            const onLongPress = () => {
              emitter.emit({
                type: "tabLongPress",
                target: route.key,
              });
            };

            return (
              <Pressable
                key={route.key}
                accessibilityRole="tab"
                accessibilityState={isFocused ? { selected: true } : {}}
                accessibilityLabel={options.tabBarAccessibilityLabel ?? config.label}
                testID={options.tabBarButtonTestID}
                onPress={onPress}
                onLongPress={onLongPress}
                style={styles.tabSlot}
              >
                <Image
                  source={isFocused ? config.filledIcon : config.icon}
                  style={{
                    width: 22,
                    height: 22,
                    tintColor: isFocused ? satin.buttonText : colors.onSurfaceVariant,
                  }}
                  resizeMode="contain"
                />
              </Pressable>
            );
          })}
        </BlurView>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    position: "absolute",
    left: 0,
    right: 0,
    alignItems: "center",
  },
  shadow: {
    width: DOCK_WIDTH,
    height: DOCK_HEIGHT,
    borderRadius: 999,
    borderWidth: 1,
    shadowColor: "#000000",
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.45,
    shadowRadius: 24,
    elevation: 12,
  },
  dock: {
    flex: 1,
    borderRadius: 999,
    overflow: "hidden",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: DOCK_PADDING,
  },
  activePillWrap: {
    position: "absolute",
    left: DOCK_PADDING,
    width: PILL_WIDTH,
    height: PILL_HEIGHT,
    borderRadius: 999,
  },
  activePill: {
    flex: 1,
    borderRadius: 999,
    borderWidth: 1,
  },
  tabSlot: {
    width: PILL_WIDTH,
    height: PILL_HEIGHT,
    borderRadius: 999,
    alignItems: "center",
    justifyContent: "center",
  },
});
