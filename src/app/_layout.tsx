import "../global.css";

import {
  BricolageGrotesque_400Regular,
  BricolageGrotesque_600SemiBold,
  BricolageGrotesque_700Bold,
} from "@expo-google-fonts/bricolage-grotesque";
import {
  Inter_400Regular,
  Inter_500Medium,
  Inter_600SemiBold,
  Inter_700Bold,
} from "@expo-google-fonts/inter";
import {
  JetBrainsMono_400Regular,
  JetBrainsMono_500Medium,
  JetBrainsMono_600SemiBold,
} from "@expo-google-fonts/jetbrains-mono";
import {
  PlayfairDisplay_400Regular,
  PlayfairDisplay_600SemiBold,
  PlayfairDisplay_700Bold,
  useFonts,
} from "@expo-google-fonts/playfair-display";
import { ContainedLoadingIndicator, Host } from "@expo/ui/jetpack-compose";
import { size } from "@expo/ui/jetpack-compose/modifiers";
import { PortalHost } from "@rn-primitives/portal";
import { DarkTheme, DefaultTheme, router, Stack, ThemeProvider } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { StatusBar } from "expo-status-bar";
import * as SystemUI from "expo-system-ui";
import { AlertCircle, ArrowLeft, RefreshCw } from "lucide-react-native";
import { useColorScheme } from "nativewind";
import { useEffect } from "react";
import { LogBox, Pressable, Text, View } from "react-native";
import { configureReanimatedLogger, ReanimatedLogLevel } from "react-native-reanimated";
import Toast, { type ToastConfig } from "react-native-toast-message";

import { AppLockGate } from "@/components/app-lock/app-lock-gate";
import { HistoryUndoToast } from "@/components/security/history-undo-toast";
import { SatinIconButton } from "@/components/ui/satin-icon-button";
import { useAppColors } from "@/hooks/use-app-colors";
import { SANS_FONT } from "@/lib/fonts";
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

  const [fontsLoaded, fontError] = useFonts({
    PlayfairDisplay_400Regular,
    PlayfairDisplay_600SemiBold,
    PlayfairDisplay_700Bold,
    Inter_400Regular,
    Inter_500Medium,
    Inter_600SemiBold,
    Inter_700Bold,
    JetBrainsMono_400Regular,
    JetBrainsMono_500Medium,
    JetBrainsMono_600SemiBold,
    BricolageGrotesque_400Regular,
    BricolageGrotesque_600SemiBold,
    BricolageGrotesque_700Bold,
  });

  useEffect(() => {
    setColorScheme(themeMode);
  }, [setColorScheme, themeMode]);

  useEffect(() => {
    if (colors.background) {
      void SystemUI.setBackgroundColorAsync(colors.background).catch(() => {});
    }
  }, [colors.background]);

  useEffect(() => {
    return initialize();
  }, [initialize]);

  useEffect(() => {
    const url = process.env.EXPO_PUBLIC_SUPABASE_A_URL;
    const key = process.env.EXPO_PUBLIC_SUPABASE_A_KEY;
    if (!url || !key) return;

    void fetch(`${url}/rest/v1/keep_alive?select=status&limit=1`, {
      headers: {
        apikey: key,
        ...(key.startsWith("eyJ") ? { Authorization: `Bearer ${key}` } : {}),
      },
    }).catch(() => {});
  }, []);

  useEffect(() => {
    if (!isLoading && (fontsLoaded || fontError)) {
      void SplashScreen.hideAsync();
    }
  }, [fontError, fontsLoaded, isLoading]);

  const isAppReady = !isLoading && (fontsLoaded || Boolean(fontError));

  const isAuthenticated = Boolean(session);

  const headerOptions = {
    headerShown: true,
    headerShadowVisible: false,
    headerTitleAlign: "center" as const,
    headerStyle: {
      backgroundColor: colors.background,
    },
    headerTitleStyle: {
      fontFamily: SANS_FONT.semiBold,
      fontSize: 17,
      color: colors.onBackground,
    },
    headerTintColor: colors.onBackground,
    headerLeft: () => (
      <View className="mr-3">
        <SatinIconButton
          size={40}
          borderRadius={20}
          accessibilityLabel="Go back"
          onPress={() => router.back()}
        >
          <ArrowLeft size={19} color={colors.onSurface} strokeWidth={2} />
        </SatinIconButton>
      </View>
    ),
  };

  const baseTheme = isDark ? DarkTheme : DefaultTheme;
  const navigationTheme = {
    ...baseTheme,
    colors: {
      ...baseTheme.colors,
      background: colors.background,
      card: colors.background,
    },
  };

  return (
    <ThemeProvider value={navigationTheme}>
      <StatusBar style={isDark ? "light" : "dark"} />

      {!isAppReady ? (
        <View
          style={{ backgroundColor: colors.background }}
          className="flex-1 items-center justify-center"
        >
          <Host
            style={{ width: 64, height: 64 }}
            colorScheme={isDark ? "dark" : "light"}
            seedColor={seedColor}
          >
            <ContainedLoadingIndicator color={colors.primary} modifiers={[size(56, 56)]} />
          </Host>
        </View>
      ) : (
        <View style={{ flex: 1, backgroundColor: colors.background }}>
          <Stack
            screenOptions={{
              headerShown: false,
              contentStyle: { backgroundColor: colors.background },
            }}
          >
            <Stack.Protected guard={!isAuthenticated}>
              <Stack.Screen name="index" />
            </Stack.Protected>

            <Stack.Protected guard={isAuthenticated}>
              <Stack.Screen name="(tabs)" />
              <Stack.Screen
                name="account"
                options={{
                  ...headerOptions,
                  title: "Account",
                }}
              />
              <Stack.Screen
                name="appearance"
                options={{
                  ...headerOptions,
                  title: "Appearance",
                }}
              />
              <Stack.Screen
                name="history"
                options={{
                  ...headerOptions,
                  title: "History",
                }}
              />
              <Stack.Screen
                name="import-export"
                options={{
                  ...headerOptions,
                  title: "Import & Export",
                }}
              />
              <Stack.Screen
                name="export"
                options={{
                  ...headerOptions,
                  title: "Export",
                }}
              />
              <Stack.Screen
                name="vault/[id]"
                options={{
                  headerShown: false,
                }}
              />
              <Stack.Screen
                name="vault/form"
                options={{
                  ...headerOptions,
                  title: "Save password",
                }}
              />
            </Stack.Protected>

            <Stack.Screen name="auth/callback" />
          </Stack>
        </View>
      )}

      <AppLockGate isAuthenticated={isAppReady && isAuthenticated} />
      <PortalHost />
      <Toast
        position="top"
        topOffset={56}
        config={
          {
            offlineError: ({ text1, text2, props }) => (
              <View
                style={{
                  marginHorizontal: 16,
                  flexDirection: "row",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: 12,
                  borderRadius: 999,
                  backgroundColor: isDark ? "#2A1B1C" : colors.errorContainer,
                  borderColor: isDark ? "rgba(242, 184, 181, 0.24)" : "rgba(179, 38, 30, 0.18)",
                  borderWidth: 1,
                  paddingVertical: 14,
                  paddingHorizontal: 16,
                  shadowColor: "#000000",
                  shadowOffset: { width: 0, height: 6 },
                  shadowOpacity: 0.35,
                  shadowRadius: 14,
                  elevation: 8,
                }}
              >
                <View style={{ flex: 1, flexDirection: "row", alignItems: "center", gap: 12 }}>
                  <AlertCircle size={24} color={colors.onErrorContainer} strokeWidth={2} />
                  <View style={{ flex: 1, gap: 1 }}>
                    {text1 ? (
                      <Text
                        numberOfLines={1}
                        style={{
                          fontSize: 14,
                          lineHeight: 19,
                          fontFamily: SANS_FONT.semiBold,
                          color: isDark ? "#F4F4F5" : colors.onErrorContainer,
                        }}
                      >
                        {text1}
                      </Text>
                    ) : null}
                    {text2 ? (
                      <Text
                        numberOfLines={2}
                        style={{
                          fontSize: 13,
                          lineHeight: 17,
                          fontFamily: SANS_FONT.regular,
                          color: colors.onErrorContainer,
                        }}
                      >
                        {text2}
                      </Text>
                    ) : null}
                  </View>
                </View>

                {props?.onRetry ? (
                  <View
                    style={{
                      borderRadius: 999,
                      overflow: "hidden",
                      backgroundColor: isDark
                        ? "rgba(255, 255, 255, 0.10)"
                        : "rgba(179, 38, 30, 0.10)",
                    }}
                  >
                    <Pressable
                      onPress={() => {
                        Toast.hide();
                        (props.onRetry as () => void)();
                      }}
                      android_ripple={{
                        color: isDark ? "rgba(255, 255, 255, 0.14)" : "rgba(179, 38, 30, 0.14)",
                      }}
                      style={{
                        flexDirection: "row",
                        alignItems: "center",
                        gap: 7,
                        paddingVertical: 10,
                        paddingHorizontal: 16,
                      }}
                    >
                      <RefreshCw
                        size={16}
                        color={isDark ? "#F4F4F5" : colors.onErrorContainer}
                        strokeWidth={2.2}
                      />
                      <Text
                        style={{
                          fontFamily: SANS_FONT.semiBold,
                          fontSize: 13.5,
                          color: isDark ? "#F4F4F5" : colors.onErrorContainer,
                        }}
                      >
                        Refresh
                      </Text>
                    </Pressable>
                  </View>
                ) : null}
              </View>
            ),
            historyUndo: ({ text1, props }) => {
              const toastKey = String(props?.toastKey ?? text1 ?? "undo");
              return (
                <HistoryUndoToast
                  key={toastKey}
                  toastKey={toastKey}
                  label={text1 ?? "Removed activity"}
                  onUndo={() => {
                    Toast.hide();
                    (props?.onUndo as (() => void) | undefined)?.();
                  }}
                />
              );
            },
          } satisfies ToastConfig
        }
      />
    </ThemeProvider>
  );
}
