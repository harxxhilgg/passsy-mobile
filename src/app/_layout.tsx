import "../global.css";

import { Host, LoadingIndicator } from "@expo/ui/jetpack-compose";
import { size } from "@expo/ui/jetpack-compose/modifiers";
import { PortalHost } from "@rn-primitives/portal";
import { DarkTheme, DefaultTheme, router, Stack, ThemeProvider } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { StatusBar } from "expo-status-bar";
import { ArrowLeft } from "lucide-react-native";
import { useColorScheme } from "nativewind";
import { useEffect } from "react";
import { LogBox, Pressable, View } from "react-native";
import { configureReanimatedLogger, ReanimatedLogLevel } from "react-native-reanimated";

import { AppLockGate } from "@/components/app-lock/app-lock-gate";
import { useAppColors } from "@/hooks/use-app-colors";
import { useAppearanceStore } from "@/stores/appearance-store";
import { useAuthStore } from "@/stores/auth-store";

void SplashScreen.preventAutoHideAsync();

LogBox.ignoreLogs(["ImageBackground is deprecated"]);

configureReanimatedLogger({
  level: ReanimatedLogLevel.warn,
  strict: false,
});

export default function RootLayout() {
  const { setColorScheme } = useColorScheme();
  const { isDark, seedColor, colors } = useAppColors();
  const themeMode = useAppearanceStore((state) => state.themeMode);

  const initialize = useAuthStore((state) => state.initialize);
  const isLoading = useAuthStore((state) => state.isLoading);
  const session = useAuthStore((state) => state.session);

  useEffect(() => {
    setColorScheme(themeMode);
  }, [setColorScheme, themeMode]);

  useEffect(() => {
    void SplashScreen.hideAsync();
    return initialize();
  }, [initialize]);

  const isAuthenticated = Boolean(session);

  const headerOptions = {
    headerShown: true,
    headerShadowVisible: false,
    headerStyle: {
      backgroundColor: colors.background,
    },
    headerTintColor: colors.onBackground,
    headerLeft: () => (
      <Pressable
        onPress={() => router.back()}
        style={{ backgroundColor: colors.surfaceContainer }}
        className="mr-3 h-10 w-10 items-center justify-center rounded-full active:opacity-80"
      >
        <ArrowLeft size={20} color={colors.onSurface} />
      </Pressable>
    ),
  };

  return (
    <ThemeProvider value={isDark ? DarkTheme : DefaultTheme}>
      <StatusBar style={isDark ? "light" : "dark"} />

      {isLoading ? (
        <View
          style={{ backgroundColor: colors.background }}
          className="flex-1 items-center justify-center"
        >
          <Host
            style={{ width: 64, height: 64 }}
            colorScheme={isDark ? "dark" : "light"}
            seedColor={seedColor}
          >
            <LoadingIndicator color={colors.primary} modifiers={[size(56, 56)]} />
          </Host>
        </View>
      ) : (
        <Stack screenOptions={{ headerShown: false }}>
          <Stack.Protected guard={!isAuthenticated}>
            <Stack.Screen name="index" />
          </Stack.Protected>

          <Stack.Protected guard={isAuthenticated}>
            <Stack.Screen name="(tabs)" />
            <Stack.Screen
              name="settings"
              options={{
                ...headerOptions,
                title: "Settings",
              }}
            />
            <Stack.Screen
              name="appearance"
              options={{
                ...headerOptions,
                title: "Appearance",
              }}
            />
          </Stack.Protected>

          <Stack.Screen name="auth/callback" />
        </Stack>
      )}

      <AppLockGate isAuthenticated={!isLoading && isAuthenticated} />
      <PortalHost />
    </ThemeProvider>
  );
}
