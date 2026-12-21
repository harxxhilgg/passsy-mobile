import { StyleSheet, Text, View } from "react-native";
import Svg, { Path } from "react-native-svg";

import { SatinButton } from "@/components/ui/satin-button";
import { useAppColors } from "@/hooks/use-app-colors";
import { SANS_FONT } from "@/lib/fonts";

interface GoogleSignInButtonProps {
  isSigningIn: boolean;
  onPress: () => void;
}

export function GoogleSignInButton({ isSigningIn, onPress }: GoogleSignInButtonProps) {
  const { colors, satin } = useAppColors();

  return (
    <View style={styles.container}>
      <SatinButton
        label={isSigningIn ? "Signing in" : "Continue with Google"}
        onPress={onPress}
        isLoading={isSigningIn}
        leading={
          <Svg width={18} height={18} viewBox="0 0 24 24">
            <Path
              fill={satin.buttonText}
              d="M21.8055 10.0415H21V10H12V14H17.6515C16.827 16.3285 14.6115 18 12 18C8.6865 18 6 15.3135 6 12C6 8.6865 8.6865 6 12 6C13.5295 6 14.921 6.577 15.9805 7.5195L18.809 4.691C17.023 3.0265 14.634 2 12 2C6.4775 2 2 6.4775 2 12C2 17.5225 6.4775 22 12 22C17.5225 22 22 17.5225 22 12C22 11.3295 21.931 10.675 21.8055 10.0415Z"
            />
          </Svg>
        }
      />

      <Text
        style={{
          color: colors.onSurfaceVariant,
          fontFamily: SANS_FONT.regular,
          fontSize: 12,
          textAlign: "center",
        }}
      >
        End-to-end synced with your Passsy account
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 14,
  },
});
