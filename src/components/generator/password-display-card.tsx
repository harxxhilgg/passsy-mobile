import {
  Button,
  FilledTonalIconButton,
  Host,
  RNHostView,
  Row,
  Shape,
  Text as ComposeText,
} from "@expo/ui/jetpack-compose";
import { fillMaxWidth, size } from "@expo/ui/jetpack-compose/modifiers";
import { Check, Copy, RefreshCw } from "lucide-react-native";
import { useEffect } from "react";
import { View } from "react-native";
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from "react-native-reanimated";

import { Text } from "@/components/ui/text";
import { useAppColors } from "@/hooks/use-app-colors";
import { getStrengthColor, getStrengthLabel } from "@/lib/password";

interface PasswordDisplayCardProps {
  password: string;
  length: number;
  withNumbers: boolean;
  withSymbols: boolean;
  strengthScore: number;
  copied: boolean;
  onRegenerate: () => void;
  onCopy: () => void;
}

export function PasswordDisplayCard({
  password,
  length,
  withNumbers,
  withSymbols,
  strengthScore,
  copied,
  onRegenerate,
  onCopy,
}: PasswordDisplayCardProps) {
  const { isDark, seedColor, colors } = useAppColors();

  const strengthColor = getStrengthColor(strengthScore);
  const strengthLabel = getStrengthLabel(strengthScore);
  const targetWidth = Math.max(8, strengthScore);

  const animatedWidth = useSharedValue(targetWidth);

  useEffect(() => {
    animatedWidth.value = withTiming(targetWidth, { duration: 220 });
  }, [animatedWidth, targetWidth]);

  const strengthBarStyle = useAnimatedStyle(() => ({
    width: `${animatedWidth.value}%`,
  }));

  const charsetParts = ["Letters"];
  if (withNumbers) charsetParts.push("numbers");
  if (withSymbols) charsetParts.push("symbols");
  const summaryText = `${length} chars • ${charsetParts.join(", ")}`;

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

      <View className="gap-2.5">
        <View
          style={{ backgroundColor: colors.surfaceContainerHigh }}
          className="h-1.5 w-full overflow-hidden rounded-full"
        >
          <Animated.View
            style={[{ backgroundColor: strengthColor }, strengthBarStyle]}
            className="h-full rounded-full"
          />
        </View>

        <View className="items-center gap-1.5">
          <View
            style={{ backgroundColor: colors.surfaceContainerHigh }}
            className="flex-row items-center gap-1.5 rounded-full px-3 py-1"
          >
            <View style={{ backgroundColor: strengthColor }} className="h-2 w-2 rounded-full" />
            <Text
              style={{ color: colors.onSurface }}
              className="text-[11px] font-semibold uppercase tracking-wider"
            >
              {strengthLabel}
            </Text>
          </View>

          <Text
            numberOfLines={1}
            ellipsizeMode="tail"
            style={{ color: colors.onSurfaceVariant }}
            className="text-center text-xs"
          >
            {summaryText}
          </Text>
        </View>
      </View>

      <Host
        matchContents={{ vertical: true }}
        style={{ width: "100%" }}
        colorScheme={isDark ? "dark" : "light"}
        seedColor={seedColor}
      >
        <Row
          modifiers={[fillMaxWidth()]}
          horizontalArrangement={{ spacedBy: 10 }}
          verticalAlignment="center"
        >
          <FilledTonalIconButton
            modifiers={[size(48, 48)]}
            shape={Shape.RoundedCorner({
              cornerRadii: { topStart: 16, topEnd: 16, bottomStart: 16, bottomEnd: 16 },
            })}
            colors={{
              containerColor: colors.secondaryContainer,
              contentColor: colors.onSecondaryContainer,
            }}
            onClick={onRegenerate}
          >
            <RNHostView matchContents>
              <RefreshCw size={20} color={colors.onSecondaryContainer} />
            </RNHostView>
          </FilledTonalIconButton>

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
        </Row>
      </Host>
    </View>
  );
}
