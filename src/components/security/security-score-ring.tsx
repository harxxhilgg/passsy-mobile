import { StyleSheet, Text, View } from "react-native";

import { BeaconDot } from "@/components/ui/beacon-dot";
import { GradientText } from "@/components/ui/gradient-text";
import { SatinProgressBar } from "@/components/ui/satin-progress-bar";
import { useAppColors } from "@/hooks/use-app-colors";
import { DISPLAY_FONT, SANS_FONT } from "@/lib/fonts";

interface SecurityScoreRingProps {
  score: number;
  securedCount: number;
}

function getHealthHeadline(score: number, securedCount: number): string {
  if (securedCount === 0) {
    return "No Items Yet";
  }
  if (score >= 70) {
    return "Strong Security";
  }
  if (score >= 45) {
    return "Fair Security";
  }
  return "Needs Attention";
}

export function SecurityScoreRing({ score, securedCount }: SecurityScoreRingProps) {
  const { colors, satin } = useAppColors();

  const clampedScore = Math.max(0, Math.min(100, Math.round(score)));
  const headline = getHealthHeadline(clampedScore, securedCount);

  return (
    <View style={styles.wrap}>
      <View style={styles.headerRow}>
        <Text
          style={{
            color: colors.onSurfaceVariant,
            fontFamily: SANS_FONT.semiBold,
            fontSize: 11,
            letterSpacing: 1.4,
            textTransform: "uppercase",
          }}
        >
          Vault Health
        </Text>

        <View
          style={[
            styles.statusPill,
            {
              backgroundColor: colors.surfaceContainer,
              borderColor: satin.hairline,
            },
          ]}
        >
          <BeaconDot color={colors.primary} size={6} />
          <Text
            style={{
              color: colors.onSurface,
              fontFamily: SANS_FONT.medium,
              fontSize: 11.5,
              fontVariant: ["tabular-nums"],
            }}
          >
            {`${securedCount} secured`}
          </Text>
        </View>
      </View>

      <View
        style={[
          styles.heroCard,
          {
            backgroundColor: colors.surfaceContainer,
          },
        ]}
      >
        <View style={styles.heroTopRow}>
          <View style={styles.heroTextCol}>
            <GradientText
              colors={satin.titleGradient}
              style={{
                fontFamily: DISPLAY_FONT.semiBold,
                fontSize: 24,
                lineHeight: 28,
                letterSpacing: -0.5,
              }}
            >
              {headline}
            </GradientText>

            <Text
              style={{
                color: colors.onSurfaceVariant,
                fontFamily: SANS_FONT.regular,
                fontSize: 13,
                lineHeight: 18,
                marginTop: 4,
              }}
            >
              Score is based on password length, variety, and uniqueness.
            </Text>
          </View>

          <GradientText
            colors={satin.titleGradient}
            style={{
              fontFamily: DISPLAY_FONT.semiBold,
              fontSize: 50,
              lineHeight: 52,
              letterSpacing: -2,
              fontVariant: ["tabular-nums"],
            }}
          >
            {`${clampedScore}%`}
          </GradientText>
        </View>

        <SatinProgressBar progress={clampedScore} height={24} padding={3} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    gap: 12,
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 4,
  },
  statusPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    borderRadius: 999,
    borderWidth: 1,
    paddingHorizontal: 11,
    paddingVertical: 5,
  },
  heroCard: {
    borderRadius: 24,
    padding: 20,
    gap: 20,
  },
  heroTopRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    gap: 16,
  },
  heroTextCol: {
    flex: 1,
    minWidth: 0,
  },
});
