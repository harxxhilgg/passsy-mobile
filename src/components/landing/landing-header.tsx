import { StyleSheet, Text, View } from "react-native";
import Svg, { Defs, LinearGradient, Path, Rect, Stop } from "react-native-svg";

import { useAppColors } from "@/hooks/use-app-colors";
import { MONO_FONT, SANS_FONT } from "@/lib/fonts";

export function LandingHeader() {
  const { colors, satin } = useAppColors();

  return (
    <View style={styles.header}>
      <View style={styles.brand}>
        <View
          style={[
            styles.logoBox,
            {
              backgroundColor: colors.surfaceContainer,
              borderColor: satin.hairline,
            },
          ]}
        >
          <Svg width={18} height={18} viewBox="0 0 24 24" fill="none">
            <Defs>
              <LinearGradient
                id="landingLogoGrad"
                x1="12"
                y1="2"
                x2="12"
                y2="22"
                gradientUnits="userSpaceOnUse"
              >
                <Stop offset="0%" stopColor={satin.logoGradient[0]} />
                <Stop offset="100%" stopColor={satin.logoGradient[1]} />
              </LinearGradient>
            </Defs>
            <Path
              d="M7.5 10V7.5C7.5 5.01472 9.51472 3 12 3C14.4853 3 16.5 5.01472 16.5 7.5V10"
              stroke="url(#landingLogoGrad)"
              strokeWidth={2}
              strokeLinecap="round"
            />
            <Rect x={4.5} y={10} width={15} height={11} rx={3.5} fill="url(#landingLogoGrad)" />
            <Rect x={8.5} y={14.5} width={7} height={2} rx={1} fill={satin.logoCutout} />
          </Svg>
        </View>

        <Text
          style={{
            color: colors.onBackground,
            fontFamily: SANS_FONT.semiBold,
            fontSize: 18,
            letterSpacing: -0.3,
          }}
        >
          Passsy
        </Text>
      </View>

      <View
        style={[
          styles.badge,
          {
            backgroundColor: satin.headerBadgeBg,
            borderColor: satin.headerBadgeBorder,
          },
        ]}
      >
        <Text
          style={{
            color: colors.onSurfaceVariant,
            fontFamily: MONO_FONT.medium,
            fontSize: 12,
            letterSpacing: 2.2,
          }}
        >
          ****_
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  brand: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  logoBox: {
    width: 36,
    height: 36,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 10,
    elevation: 3,
  },
  badge: {
    borderRadius: 999,
    borderWidth: 1,
    paddingHorizontal: 11,
    paddingVertical: 5,
  },
});
