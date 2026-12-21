import * as Haptics from "expo-haptics";
import { LinearGradient } from "expo-linear-gradient";
import type { BottomTabBarProps } from "expo-router/build/layouts/Tabs";
import { useEffect } from "react";
import {
  Image,
  type ImageSourcePropType,
  Pressable,
  StyleSheet,
  useWindowDimensions,
  View,
} from "react-native";
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from "react-native-reanimated";

import { useAppColors } from "@/hooks/use-app-colors";

const TAB_COUNT = 4;
const DOCK_PADDING = 9;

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
  const { colors, satin } = useAppColors();
  const { width: screenWidth } = useWindowDimensions();

  // Scale smoothly so the dock feels well-proportioned on both 6" and 6.7"+ phones.
  const dockWidth = Math.round(Math.min(344, Math.max(296, screenWidth * 0.8)));
  const dockHeight = dockWidth >= 324 ? 68 : 64;
  const pillWidth = Math.round((dockWidth - DOCK_PADDING * 2) * 0.22);
  const pillHeight = dockHeight - 16;
  const iconSize = dockWidth >= 324 ? 24 : 22;
  const slotStep = (dockWidth - DOCK_PADDING * 2 - pillWidth) / (TAB_COUNT - 1);

  const activeIndex = state.index;
  const translateX = useSharedValue(activeIndex * slotStep);

  useEffect(() => {
    translateX.set(
      withSpring(activeIndex * slotStep, {
        damping: 22,
        stiffness: 280,
        mass: 0.7,
      }),
    );
  }, [activeIndex, slotStep, translateX]);

  const indicatorStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: translateX.value }],
  }));

  const dockBg = colors.surfaceContainer;

  const bottomOffset = Math.max(insets.bottom, 16) + 6;

  return (
    <View pointerEvents="box-none" style={[styles.wrapper, { bottom: bottomOffset }]}>
      <View
        style={[
          styles.shadow,
          {
            width: dockWidth,
            height: dockHeight,
            borderColor: satin.hairline,
          },
        ]}
      >
        <View style={[styles.dock, { backgroundColor: dockBg }]}>
          {/* Animated metallic satin active pill indicator */}
          <Animated.View
            style={[
              styles.activePillWrap,
              indicatorStyle,
              {
                width: pillWidth,
                height: pillHeight,
              },
            ]}
          >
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
                style={[styles.tabSlot, { width: pillWidth, height: pillHeight }]}
              >
                <Image
                  source={isFocused ? config.filledIcon : config.icon}
                  style={{
                    width: iconSize,
                    height: iconSize,
                    tintColor: isFocused ? satin.buttonText : colors.onSurfaceVariant,
                  }}
                  resizeMode="contain"
                />
              </Pressable>
            );
          })}
        </View>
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
    borderRadius: 999,
  },
  activePill: {
    flex: 1,
    borderRadius: 999,
    borderWidth: 1,
  },
  tabSlot: {
    borderRadius: 999,
    alignItems: "center",
    justifyContent: "center",
  },
});
