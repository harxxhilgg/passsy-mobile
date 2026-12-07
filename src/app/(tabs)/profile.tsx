import { Host } from "@expo/ui";
import { Button, Text as ComposeText, RNHostView, Row, Switch } from "@expo/ui/jetpack-compose";
import { fillMaxWidth } from "@expo/ui/jetpack-compose/modifiers";
import { router } from "expo-router";
import { ArrowRight } from "lucide-react-native";
import { useColorScheme } from "nativewind";
import { Pressable, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { Card } from "@/components/ui/card";
import { Text } from "@/components/ui/text";

export default function ProfileScreen() {
  const { colorScheme, setColorScheme } = useColorScheme();
  const isDark = colorScheme === "dark";

  const handleToggleTheme = (checked: boolean) => {
    setColorScheme(checked ? "dark" : "light");
  };

  return (
    <SafeAreaView className="flex-1 bg-background px-5 pt-7">
      <View className="pb-4">
        <Text className="text-[28px] font-bold leading-[34px] tracking-tight text-foreground">
          Profile
        </Text>
      </View>

      <View className="flex-1 gap-5">
        <Card className="rounded-[20px] border-border/60 bg-card p-5 shadow-sm">
          <Pressable
            className="flex-row items-center justify-between gap-4"
            onPress={() => handleToggleTheme(!isDark)}
          >
            <View className="flex-1 gap-1">
              <Text className="text-lg font-semibold text-foreground">App theme</Text>

              <Text className="text-sm text-muted-foreground">
                Switch between light and dark mode
              </Text>
            </View>

            <Host matchContents>
              <Switch
                value={isDark}
                onCheckedChange={handleToggleTheme}
                colors={{
                  checkedThumbColor: isDark ? "#690007" : "#FFFFFF",
                  checkedTrackColor: isDark ? "#FFB4AC" : "#760009",
                  uncheckedThumbColor: isDark ? "#A88A86" : "#8D706D",
                  uncheckedTrackColor: isDark ? "#343535" : "#E3E2E2",
                  uncheckedBorderColor: isDark ? "#A88A86" : "#8D706D",
                }}
              />
            </Host>
          </Pressable>
        </Card>

        <Host matchContents={{ vertical: true }} style={{ width: "100%" }}>
          <Button
            modifiers={[fillMaxWidth()]}
            contentPadding={{ top: 14, bottom: 14, start: 20, end: 20 }}
            colors={{
              containerColor: isDark ? "#FFB4AC" : "#760009",
              contentColor: isDark ? "#690007" : "#FFFFFF",
            }}
            onClick={() => router.push("/profile-second")}
          >
            <Row
              modifiers={[fillMaxWidth()]}
              horizontalArrangement="spaceBetween"
              verticalAlignment="center"
            >
              <ComposeText style={{ typography: "labelLarge" }}>Open Playground</ComposeText>
              <RNHostView matchContents>
                <ArrowRight size={20} color={isDark ? "#690007" : "#FFFFFF"} />
              </RNHostView>
            </Row>
          </Button>
        </Host>
      </View>
    </SafeAreaView>
  );
}
