import { useWindowDimensions, View } from "react-native";
import Svg, { Circle } from "react-native-svg";

import { BeaconDot } from "@/components/ui/beacon-dot";
import { Text } from "@/components/ui/text";
import { useAppColors } from "@/hooks/use-app-colors";

interface SecurityScoreRingProps {
  score: number;
  securedCount: number;
}

const SIZE = 78;
const STROKE_WIDTH = 6;
const RADIUS = (SIZE - STROKE_WIDTH) / 2 - 2;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

function getScoreRingColor(score: number, isDark: boolean, fallbackMuted: string): string {
  if (score === 0) {
    return fallbackMuted;
  }
  if (score >= 70) {
    return isDark ? "#4ADE80" : "#16A34A";
  }
  if (score >= 45) {
    return isDark ? "#FACC15" : "#CA8A04";
  }
  return isDark ? "#F2B8B5" : "#B3261E";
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
  const { isDark, colors } = useAppColors();
  const { width: screenWidth } = useWindowDimensions();
  const cardWidth = Math.max(0, screenWidth - 32);

  const clampedScore = Math.max(0, Math.min(100, Math.round(score)));
  const strokeDashoffset = CIRCUMFERENCE * (1 - clampedScore / 100);
  const ringColor = getScoreRingColor(clampedScore, isDark, colors.onSurfaceVariant);
  const trackColor = isDark ? "#26292B" : "#D4DDD8";
  const headline = getHealthHeadline(clampedScore, securedCount);

  return (
    <View style={{ width: cardWidth }} className="gap-2.5">
      <View className="flex-row items-center justify-between px-0.5">
        <Text
          style={{ color: colors.onSurfaceVariant, letterSpacing: 1.5 }}
          className="text-[11px] font-semibold uppercase"
        >
          Vault Health
        </Text>

        <View
          style={{
            backgroundColor: colors.surfaceContainer,
            borderColor: colors.outlineVariant,
            borderWidth: 1,
          }}
          className="flex-row items-center gap-1 rounded-full px-3 py-1"
        >
          <BeaconDot color={colors.primary} size={6} />
          <Text
            style={{ color: colors.onSurface, fontVariant: ["tabular-nums"] }}
            className="text-xs font-medium"
          >
            {`${securedCount} secured`}
          </Text>
        </View>
      </View>

      <View
        style={{ backgroundColor: colors.surfaceContainer }}
        className="flex-row items-center gap-4 rounded-[20px] p-4"
      >
        <View
          style={{ width: SIZE, height: SIZE }}
          className="relative items-center justify-center"
        >
          <Svg width={SIZE} height={SIZE} viewBox={`0 0 ${SIZE} ${SIZE}`}>
            <Circle
              cx={SIZE / 2}
              cy={SIZE / 2}
              r={RADIUS}
              stroke={trackColor}
              strokeWidth={STROKE_WIDTH}
              fill="none"
            />
            <Circle
              cx={SIZE / 2}
              cy={SIZE / 2}
              r={RADIUS}
              stroke={ringColor}
              strokeWidth={STROKE_WIDTH}
              strokeLinecap="round"
              strokeDasharray={`${CIRCUMFERENCE} ${CIRCUMFERENCE}`}
              strokeDashoffset={strokeDashoffset}
              fill="none"
              rotation={-90}
              origin={`${SIZE / 2}, ${SIZE / 2}`}
            />
          </Svg>

          <View className="absolute inset-0 items-center justify-center">
            <Text
              style={{ color: ringColor, fontVariant: ["tabular-nums"] }}
              className="text-[19px] font-bold tracking-tight"
            >
              {clampedScore}%
            </Text>
          </View>
        </View>

        <View className="min-w-0 flex-1 gap-1">
          <Text style={{ color: colors.onSurface }} className="text-[16px] font-semibold">
            {headline}
          </Text>
          <Text style={{ color: colors.onSurfaceVariant }} className="text-[12.5px] leading-[17px]">
            Score is based on password length, variety, and uniqueness.
          </Text>
        </View>
      </View>
    </View>
  );
}
