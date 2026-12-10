import {
  Button,
  Host,
  LoadingIndicator,
  RNHostView,
  Row,
  Text as ComposeText,
} from "@expo/ui/jetpack-compose";
import { fillMaxWidth, size } from "@expo/ui/jetpack-compose/modifiers";
import { View } from "react-native";
import Svg, { Path } from "react-native-svg";

import { Text } from "@/components/ui/text";
import { useAppColors } from "@/hooks/use-app-colors";

interface GoogleSignInButtonProps {
  isSigningIn: boolean;
  onPress: () => void;
}

export function GoogleSignInButton({ isSigningIn, onPress }: GoogleSignInButtonProps) {
  const { isDark, seedColor, colors } = useAppColors();

  return (
    <View className="gap-2.5">
      <Host
        matchContents={{ vertical: true }}
        style={{ width: "100%" }}
        colorScheme={isDark ? "dark" : "light"}
        seedColor={seedColor}
      >
        <Button
          modifiers={[fillMaxWidth()]}
          enabled={!isSigningIn}
          contentPadding={{ top: 14, bottom: 14, start: 20, end: 20 }}
          onClick={onPress}
        >
          <Row horizontalArrangement={{ spacedBy: 10 }} verticalAlignment="center">
            {isSigningIn ? (
              <LoadingIndicator color={colors.onPrimary} modifiers={[size(18, 18)]} />
            ) : (
              <RNHostView matchContents>
                <Svg width={18} height={18} viewBox="0 0 24 24">
                  <Path
                    fill={colors.onPrimary}
                    d="M21.35 11.1h-9.17v2.73h6.51c-.33 3.81-3.5 5.44-6.5 5.44C8.36 19.27 5 16.25 5 12c0-4.1 3.2-7.27 7.2-7.27 3.09 0 4.9 1.97 4.9 1.97L19 4.72S16.56 2 12.1 2C6.42 2 2.03 6.8 2.03 12c0 5.05 4.13 10 10.22 10 5.35 0 9.25-3.67 9.25-9.09 0-1.15-.15-1.81-.15-1.81z"
                  />
                </Svg>
              </RNHostView>
            )}

            <ComposeText style={{ typography: "labelLarge" }}>
              {isSigningIn ? "Signing in" : "Continue with Google"}
            </ComposeText>
          </Row>
        </Button>
      </Host>

      <Text style={{ color: colors.onSurfaceVariant }} className="text-center text-xs leading-4">
        End-to-end synced with your Passsy account
      </Text>
    </View>
  );
}
