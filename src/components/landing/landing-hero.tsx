import { StyleSheet, Text, View } from "react-native";

import { GradientText } from "@/components/ui/gradient-text";
import { useAppColors } from "@/hooks/use-app-colors";
import { DISPLAY_FONT, SANS_FONT } from "@/lib/fonts";

interface LandingHeroProps {
  errorMessage: string | null;
}

export function LandingHero({ errorMessage }: LandingHeroProps) {
  const { colors, satin } = useAppColors();

  return (
    <View style={styles.container}>
      <GradientText
        colors={satin.titleGradient}
        style={{
          fontFamily: DISPLAY_FONT.semiBold,
          fontSize: 40,
          lineHeight: 44,
          letterSpacing: -1.1,
        }}
      >
        {"Your passwords,\nsynced everywhere"}
      </GradientText>

      <Text
        style={{
          color: colors.onSurfaceVariant,
          fontFamily: SANS_FONT.regular,
          fontSize: 15,
          lineHeight: 23,
          maxWidth: 330,
        }}
      >
        Access credentials from the web app and browser extension, locked behind biometrics on your
        phone.
      </Text>

      {errorMessage ? (
        <View
          style={[
            styles.errorBox,
            {
              backgroundColor: colors.errorContainer,
              borderColor: colors.error,
            },
          ]}
        >
          <Text
            style={{
              color: colors.onErrorContainer,
              fontFamily: SANS_FONT.medium,
              fontSize: 13,
              lineHeight: 19,
            }}
          >
            {errorMessage}
          </Text>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 14,
  },
  errorBox: {
    width: "100%",
    borderRadius: 14,
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 11,
    marginTop: 4,
  },
});
