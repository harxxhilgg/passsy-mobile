import { Check, Copy, Plus, RotateCw } from "lucide-react-native";
import { StyleSheet, Text, View } from "react-native";
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";

import { BeaconDot } from "@/components/ui/beacon-dot";
import { SatinButton } from "@/components/ui/satin-button";
import { SatinIconButton } from "@/components/ui/satin-icon-button";
import { SatinProgressBar } from "@/components/ui/satin-progress-bar";
import { useAppColors } from "@/hooks/use-app-colors";
import { MONO_FONT } from "@/lib/fonts";
import { getStrengthLabel } from "@/lib/password";

interface PasswordDisplayCardProps {
  password: string;
  strengthScore: number;
  copied: boolean;
  onRegenerate: () => void;
  onCopy: () => void;
  onSave: () => void;
}

function getStrengthPillColors(score: number, isDark: boolean) {
  if (score < 35) {
    return {
      bg: isDark ? "rgba(255, 107, 107, 0.16)" : "rgba(217, 45, 32, 0.12)",
      fg: isDark ? "#FF6B6B" : "#D92D20",
    };
  }
  if (score < 60) {
    return {
      bg: isDark ? "rgba(251, 191, 36, 0.16)" : "rgba(217, 119, 6, 0.13)",
      fg: isDark ? "#FBBF24" : "#B45309",
    };
  }
  return {
    bg: isDark ? "rgba(52, 211, 153, 0.16)" : "rgba(5, 150, 105, 0.12)",
    fg: isDark ? "#34D399" : "#059669",
  };
}

export function PasswordDisplayCard({
  password,
  strengthScore,
  copied,
  onRegenerate,
  onCopy,
  onSave,
}: PasswordDisplayCardProps) {
  const { isDark, colors, satin } = useAppColors();
  const spin = useSharedValue(0);

  const spinStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${spin.value}deg` }],
  }));

  const handleRegeneratePress = () => {
    spin.set(
      withTiming(spin.value + 360, {
        duration: 420,
        easing: Easing.out(Easing.cubic),
      }),
    );
    onRegenerate();
  };

  const pillColors = getStrengthPillColors(strengthScore, isDark);
  const strengthLabel = getStrengthLabel(strengthScore);
  const pulseDuration = Math.round(650 + (Math.max(0, Math.min(100, strengthScore)) / 100) * 1450);

  return (
    <View
      style={[
        styles.card,
        {
          backgroundColor: colors.surfaceContainer,
          borderColor: satin.hairline,
        },
      ]}
    >
      {/* Recessed password display well */}
      <View
        style={[
          styles.passwordWell,
          {
            backgroundColor: colors.surfaceContainerLow,
            borderColor: isDark ? "rgba(255, 255, 255, 0.06)" : "rgba(18, 18, 20, 0.06)",
          },
        ]}
      >
        <Text
          numberOfLines={1}
          ellipsizeMode="tail"
          style={{
            width: "100%",
            color: colors.onSurface,
            fontFamily: MONO_FONT.medium,
            fontSize: 19,
            lineHeight: 26,
            letterSpacing: 0.6,
            textAlign: password.length > 20 ? "left" : "center",
          }}
        >
          {password}
        </Text>
      </View>

      {/* Metallic satin strength bar + radar pulse strength dot */}
      <View style={styles.strengthRow}>
        <View style={styles.barFlex}>
          <SatinProgressBar progress={strengthScore} height={22} padding={3} />
        </View>
        <View accessibilityLabel={`Password strength: ${strengthLabel}`}>
          <BeaconDot color={pillColors.fg} size={10} duration={pulseDuration} />
        </View>
      </View>

      {/* Action row */}
      <View style={styles.actionsRow}>
        <SatinIconButton onPress={handleRegeneratePress} accessibilityLabel="Regenerate password">
          <Animated.View style={spinStyle}>
            <RotateCw size={20} color={colors.onSurface} strokeWidth={1.9} />
          </Animated.View>
        </SatinIconButton>

        <View style={styles.copyFlex}>
          <SatinButton
            label={copied ? "Copied!" : "Copy password"}
            height={48}
            onPress={onCopy}
            leading={
              copied ? (
                <Check size={17} color={satin.buttonText} strokeWidth={2.2} />
              ) : (
                <Copy size={17} color={satin.buttonText} strokeWidth={2} />
              )
            }
          />
        </View>

        <SatinIconButton onPress={onSave} accessibilityLabel="Save password to vault">
          <Plus size={22} color={colors.onSurface} strokeWidth={2} />
        </SatinIconButton>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    marginHorizontal: 16,
    borderRadius: 24,
    borderWidth: 1,
    padding: 18,
    gap: 16,
  },
  passwordWell: {
    borderRadius: 16,
    borderWidth: 1,
    paddingHorizontal: 16,
    paddingVertical: 20,
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
  },
  strengthRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingHorizontal: 2,
  },
  barFlex: {
    flex: 1,
  },
  actionsRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingTop: 2,
  },
  copyFlex: {
    flex: 1,
  },
});
