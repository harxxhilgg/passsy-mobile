import { Host } from "@expo/ui";
import { Button, Text as ComposeText, RNHostView } from "@expo/ui/jetpack-compose";
import { fillMaxWidth } from "@expo/ui/jetpack-compose/modifiers";
import { router, useNavigation } from "expo-router";
import { Minus, Plus, RotateCcw } from "lucide-react-native";
import { useColorScheme } from "nativewind";
import { NumberFlow } from "number-flow-react-native";
import { useLayoutEffect } from "react";
import { View } from "react-native";
import Animated, {
  Extrapolation,
  interpolate,
  useAnimatedScrollHandler,
  useAnimatedStyle,
  useSharedValue,
} from "react-native-reanimated";

import { Card } from "@/components/ui/card";
import { Text } from "@/components/ui/text";
import { useCounterStore } from "@/stores/counter-store";

const COLLAPSE_START = 16;
const COLLAPSE_END = 64;

export default function PlaygroundScreen() {
  // store
  const { count, increment, decrement, reset } = useCounterStore();

  const navigation = useNavigation();
  const { colorScheme } = useColorScheme();
  const isDark = colorScheme === "dark";

  const iconColor = isDark ? "#690007" : "#FFFFFF";

  const scrollY = useSharedValue(0);

  const scrollHandler = useAnimatedScrollHandler({
    onScroll: (event) => {
      scrollY.value = event.contentOffset.y;
    },
  });

  const headerTitleStyle = useAnimatedStyle(() => ({
    opacity: interpolate(
      scrollY.value,
      [COLLAPSE_START, COLLAPSE_END],
      [0, 1],
      Extrapolation.CLAMP,
    ),
    transform: [
      {
        translateY: interpolate(
          scrollY.value,
          [COLLAPSE_START, COLLAPSE_END],
          [8, 0],
          Extrapolation.CLAMP,
        ),
      },
    ],
  }));

  const heroTitleStyle = useAnimatedStyle(() => ({
    opacity: interpolate(scrollY.value, [0, COLLAPSE_END], [1, 0], Extrapolation.CLAMP),
    transform: [
      {
        scale: interpolate(scrollY.value, [0, COLLAPSE_END], [1, 0.9], Extrapolation.CLAMP),
      },
      {
        translateY: interpolate(scrollY.value, [0, COLLAPSE_END], [0, -8], Extrapolation.CLAMP),
      },
    ],
  }));

  useLayoutEffect(() => {
    navigation.setOptions({
      headerTitle: () => (
        <Animated.Text
          style={headerTitleStyle}
          className="text-xl font-semibold text-foreground"
          numberOfLines={1}
        >
          Counter
        </Animated.Text>
      ),
    });
  }, [navigation, headerTitleStyle]);

  return (
    <Animated.ScrollView
      className="flex-1 bg-background"
      contentContainerClassName="gap-4 px-5 pb-12 pt-3"
      onScroll={scrollHandler}
      scrollEventThrottle={16}
    >
      <Animated.View style={heroTitleStyle} className="pb-1">
        <Text className="text-2xl font-semibold tracking-tight text-foreground">
          Counter
        </Text>
      </Animated.View>

      <Card className="gap-8 rounded-3xl border-border/30 bg-transparent mt-4 p-5">
        <View className="flex-row items-center justify-center gap-2">
          <NumberFlow
            value={count}
            style={{
              fontSize: 48,
              fontWeight: "600",
              color: isDark ? "#FFB4AC" : "#760009",
            }}
          />
        </View>

        <View className="flex-row items-center justify-between gap-3">
          <Host matchContents={{ vertical: true }} style={{ flex: 1 }}>
            <Button
              modifiers={[fillMaxWidth()]}
              colors={{
                containerColor: isDark ? "#FFB4AC" : "#760009",
                contentColor: isDark ? "#690007" : "#FFFFFF",
              }}
              onClick={decrement}
            >
              <RNHostView matchContents>
                <Minus size={20} color={iconColor} strokeWidth={2.2} />
              </RNHostView>
            </Button>
          </Host>

          <Host matchContents={{ vertical: true }} style={{ flex: 1 }}>
            <Button
              modifiers={[fillMaxWidth()]}
              colors={{
                containerColor: isDark ? "#FFB4AC" : "#760009",
                contentColor: isDark ? "#690007" : "#FFFFFF",
              }}
              onClick={reset}
            >
              <RNHostView matchContents>
                <RotateCcw size={20} color={iconColor} strokeWidth={2.2} />
              </RNHostView>
            </Button>
          </Host>

          <Host matchContents={{ vertical: true }} style={{ flex: 1 }}>
            <Button
              modifiers={[fillMaxWidth()]}
              colors={{
                containerColor: isDark ? "#FFB4AC" : "#760009",
                contentColor: isDark ? "#690007" : "#FFFFFF",
              }}
              onClick={increment}
            >
              <RNHostView matchContents>
                <Plus size={20} color={iconColor} strokeWidth={2.2} />
              </RNHostView>
            </Button>
          </Host>
        </View>
      </Card>

      <Host matchContents={{ vertical: true }} style={{ width: "100%" }}>
        <Button
          modifiers={[fillMaxWidth()]}
          contentPadding={{ top: 14, bottom: 14, start: 20, end: 20 }}
          colors={{
            containerColor: isDark ? "#FFB4AC" : "#760009",
            contentColor: isDark ? "#690007" : "#FFFFFF",
          }}
          onClick={() => router.push("/profile-third")}
        >
          <ComposeText style={{ typography: "labelLarge" }}>Profile third</ComposeText>
        </Button>
      </Host>
    </Animated.ScrollView>
  );
}
