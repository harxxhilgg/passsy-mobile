import {
  Button,
  FilledTonalIconButton,
  Host,
  RNHostView,
  Row,
  Shape,
  Text as ComposeText,
} from "@expo/ui/jetpack-compose";
import { clip, fillMaxWidth, Shapes, size } from "@expo/ui/jetpack-compose/modifiers";
import { Check, Copy, Plus, RefreshCw } from "lucide-react-native";
import { useEffect } from "react";
import { View } from "react-native";
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";

import { Text } from "@/components/ui/text";
import { useAppColors } from "@/hooks/use-app-colors";
import { getStrengthColor } from "@/lib/password";

interface PasswordDisplayCardProps {
  password: string;
  strengthScore: number;
  copied: boolean;
  onRegenerate: () => void;
  onCopy: () => void;
  onSave: () => void;
}

export function PasswordDisplayCard({
  password,
  strengthScore,
  copied,
  onRegenerate,
  onCopy,
  onSave,
}: PasswordDisplayCardProps) {
  const { isDark, seedColor, colors } = useAppColors();
  const spin = useSharedValue(0);

  const spinStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${spin.value}deg` }],
  }));

  const handleRegeneratePress = () => {
    spin.value = withTiming(spin.value + 360, {
      duration: 420,
      easing: Easing.out(Easing.cubic),
    });
    onRegenerate();
  };

  const strengthColor = getStrengthColor(strengthScore);
  const targetWidth = Math.max(8, strengthScore);

  const animatedWidth = useSharedValue(targetWidth);

  useEffect(() => {
    animatedWidth.value = withTiming(targetWidth, { duration: 220 });
  }, [animatedWidth, targetWidth]);

  const strengthBarStyle = useAnimatedStyle(() => ({
    width: `${animatedWidth.value}%`,
  }));

  return (
    <View
      style={{ backgroundColor: colors.surfaceContainer }}
      className="mx-4 gap-4 rounded-[20px] p-5"
    >
      <Text
        numberOfLines={1}
        ellipsizeMode="tail"
        style={{ color: colors.onSurface, fontFamily: "monospace" }}
        className="w-full py-2 text-center text-lg font-medium"
      >
        {password}
      </Text>

      <View
        style={{ backgroundColor: colors.surfaceContainerHigh }}
        className="h-1.5 w-full overflow-hidden rounded-full"
      >
        <Animated.View
          style={[{ backgroundColor: strengthColor }, strengthBarStyle]}
          className="h-full rounded-full"
        />
      </View>

      <View className="flex-row items-center gap-2.5">
        <Host matchContents colorScheme={isDark ? "dark" : "light"} seedColor={seedColor}>
          <FilledTonalIconButton
            modifiers={[size(48, 48), clip(Shapes.RoundedCorner(16))]}
            colors={{
              containerColor: colors.secondaryContainer,
              contentColor: colors.onSecondaryContainer,
            }}
            onClick={handleRegeneratePress}
          >
            <RNHostView matchContents>
              <Animated.View style={spinStyle}>
                <RefreshCw size={20} color={colors.onSecondaryContainer} />
              </Animated.View>
            </RNHostView>
          </FilledTonalIconButton>
        </Host>

        <View className="flex-1">
          <Host
            matchContents={{ vertical: true }}
            style={{ width: "100%" }}
            colorScheme={isDark ? "dark" : "light"}
            seedColor={seedColor}
          >
            <Button
              modifiers={[fillMaxWidth()]}
              shape={Shape.RoundedCorner({
                cornerRadii: { topStart: 16, topEnd: 16, bottomStart: 16, bottomEnd: 16 },
              })}
              contentPadding={{ top: 13, bottom: 13, start: 20, end: 20 }}
              colors={{
                containerColor: colors.primary,
                contentColor: colors.onPrimary,
              }}
              onClick={onCopy}
            >
              <Row horizontalArrangement={{ spacedBy: 8 }} verticalAlignment="center">
                <RNHostView matchContents>
                  {copied ? (
                    <Check size={18} color={colors.onPrimary} />
                  ) : (
                    <Copy size={18} color={colors.onPrimary} />
                  )}
                </RNHostView>

                <ComposeText style={{ typography: "labelLarge" }}>
                  {copied ? "Copied!" : "Copy password"}
                </ComposeText>
              </Row>
            </Button>
          </Host>
        </View>

        <Host matchContents colorScheme={isDark ? "dark" : "light"} seedColor={seedColor}>
          <FilledTonalIconButton
            modifiers={[size(48, 48), clip(Shapes.RoundedCorner(16))]}
            colors={{
              containerColor: colors.secondaryContainer,
              contentColor: colors.onSecondaryContainer,
            }}
            onClick={onSave}
          >
            <RNHostView matchContents>
              <Plus size={20} color={colors.onSecondaryContainer} />
            </RNHostView>
          </FilledTonalIconButton>
        </Host>
      </View>
    </View>
  );
}
