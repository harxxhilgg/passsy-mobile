import { Host } from "@expo/ui";
import { Button, RNHostView, Row, Text as ComposeText } from "@expo/ui/jetpack-compose";
import { fillMaxWidth } from "@expo/ui/jetpack-compose/modifiers";
import { router } from "expo-router";
import { KeyRound, Lock } from "lucide-react-native";
import { useColorScheme } from "nativewind";
import { View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Svg, { Path } from "react-native-svg";

import { Text } from "@/components/ui/text";

export default function LandingScreen() {
  const { colorScheme } = useColorScheme();
  const isDark = colorScheme === "dark";

  const primaryColor = isDark ? "#FFB4AC" : "#760009";
  const onPrimaryColor = isDark ? "#690007" : "#FFFFFF";

  return (
    <SafeAreaView className="flex-1 justify-between bg-background px-5 py-7">
      {/* Minimal Status Header */}
      <View className="flex-row items-center justify-between pt-2">
        <View className="flex-row items-center gap-2">
          <View className="h-9 w-9 items-center justify-center rounded-xl bg-primary shadow-sm">
            <Lock size={18} color={onPrimaryColor} strokeWidth={2.2} />
          </View>
          <Text className="text-lg font-semibold text-foreground">Passsy</Text>
        </View>
        <Text className="font-mono text-xs font-medium text-muted-foreground">mobile</Text>
      </View>

      {/* Center Brand Hero */}
      <View className="my-auto items-start gap-4 py-8">
        <View className="h-16 w-16 items-center justify-center rounded-3xl border border-border/60 bg-card shadow-sm">
          <KeyRound size={30} color={primaryColor} strokeWidth={2} />
        </View>

        <View className="gap-2">
          <Text className="text-[32px] font-bold leading-[38px] tracking-tight text-foreground">
            Your vault, in your pocket.
          </Text>
          <Text className="text-base leading-6 text-muted-foreground">
            Sign in to sync your Passsy credentials from the web app and browser extension.
          </Text>
        </View>
      </View>

      {/* Bottom Full-Width Native Compose CTA */}
      <View className="pb-2">
        <Host matchContents={{ vertical: true }} style={{ width: "100%" }}>
          <Button
            modifiers={[fillMaxWidth()]}
            contentPadding={{ top: 14, bottom: 14, start: 20, end: 20 }}
            colors={{
              containerColor: primaryColor,
              contentColor: onPrimaryColor,
            }}
            onClick={() => router.replace("/(tabs)")}
          >
            <Row horizontalArrangement={{ spacedBy: 10 }} verticalAlignment="center">
              <RNHostView matchContents>
                <Svg width={18} height={18} viewBox="0 0 24 24">
                  <Path
                    fill={onPrimaryColor}
                    d="M21.35 11.1h-9.17v2.73h6.51c-.33 3.81-3.5 5.44-6.5 5.44C8.36 19.27 5 16.25 5 12c0-4.1 3.2-7.27 7.2-7.27 3.09 0 4.9 1.97 4.9 1.97L19 4.72S16.56 2 12.1 2C6.42 2 2.03 6.8 2.03 12c0 5.05 4.13 10 10.22 10 5.35 0 9.25-3.67 9.25-9.09 0-1.15-.15-1.81-.15-1.81z"
                  />
                </Svg>
              </RNHostView>
              <ComposeText style={{ typography: "labelLarge" }}>Sign in with Google</ComposeText>
            </Row>
          </Button>
        </Host>
      </View>
    </SafeAreaView>
  );
}
