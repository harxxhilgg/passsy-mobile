import "../global.css";

import { PortalHost } from "@rn-primitives/portal";
import { DarkTheme, DefaultTheme, router, Stack, ThemeProvider } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { ArrowLeft } from "lucide-react-native";
import { useColorScheme } from "nativewind";
import { LogBox, Pressable } from "react-native";
import { configureReanimatedLogger, ReanimatedLogLevel } from "react-native-reanimated";

LogBox.ignoreLogs(["ImageBackground is deprecated"]);

configureReanimatedLogger({
  level: ReanimatedLogLevel.warn,
  strict: false,
});

export default function RootLayout() {
  const { colorScheme } = useColorScheme();
  const isDark = colorScheme === "dark";

  return (
    <ThemeProvider value={isDark ? DarkTheme : DefaultTheme}>
      <StatusBar style={isDark ? "light" : "dark"} />
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen
          name="profile-second"
          options={{
            headerShown: true,
            title: "Counter",
            headerShadowVisible: false,
            headerStyle: {
              backgroundColor: isDark ? "#121414" : "#FAF9F9",
            },
            headerTintColor: isDark ? "#E3E2E2" : "#1A1C1C",
            headerLeft: () => (
              <Pressable
                onPress={() => router.back()}
                className="mr-3 h-11 w-11 items-center justify-center rounded-full bg-[#F4F3F3] active:opacity-80 dark:bg-[#1A1C1C]"
              >
                <ArrowLeft size={20} color={isDark ? "#E3E2E2" : "#1A1C1C"} />
              </Pressable>
            ),
          }}
        />

        <Stack.Screen
          name="profile-third"
          options={{
            headerShown: true,
            title: "Counter",
            headerShadowVisible: false,
            headerStyle: {
              backgroundColor: isDark ? "#121414" : "#FAF9F9",
            },
            headerTintColor: isDark ? "#E3E2E2" : "#1A1C1C",
            headerLeft: () => (
              <Pressable
                onPress={() => router.back()}
                className="mr-3 h-11 w-11 items-center justify-center rounded-full bg-[#F4F3F3] active:opacity-80 dark:bg-[#1A1C1C]"
              >
                <ArrowLeft size={20} color={isDark ? "#E3E2E2" : "#1A1C1C"} />
              </Pressable>
            ),
          }}
        />
      </Stack>

      <PortalHost />
    </ThemeProvider>
  );
}
