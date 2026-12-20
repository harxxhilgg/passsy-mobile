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
import {
  Button,
  ContainedLoadingIndicator,
  FilledTonalIconButton,
  Host,
  RNHostView,
  Shape,
} from "@expo/ui/jetpack-compose";
import { clip, Shapes, size } from "@expo/ui/jetpack-compose/modifiers";
import { PortalHost } from "@rn-primitives/portal";
import { DarkTheme, DefaultTheme, router, Stack, ThemeProvider } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { StatusBar } from "expo-status-bar";
import * as SystemUI from "expo-system-ui";
import { AlertCircle, ArrowLeft, RefreshCw } from "lucide-react-native";
import { useColorScheme } from "nativewind";
import { useEffect } from "react";
import { LogBox, Text, View } from "react-native";
import { configureReanimatedLogger, ReanimatedLogLevel } from "react-native-reanimated";
import Toast, { type ToastConfig } from "react-native-toast-message";

import { AppLockGate } from "@/components/app-lock/app-lock-gate";
import { HistoryUndoToast } from "@/components/security/history-undo-toast";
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
    headerTintColor: colors.onBackground,
    headerLeft: () => (
      <View className="mr-3">
        <Host matchContents colorScheme={isDark ? "dark" : "light"} seedColor={seedColor}>
          <FilledTonalIconButton
            onClick={() => router.back()}
            colors={{
              containerColor: colors.surfaceContainer,
              contentColor: colors.onSurface,
            }}
            modifiers={[size(40, 40), clip(Shapes.Circle)]}
          >
            <RNHostView matchContents>
              <ArrowLeft size={20} color={colors.onSurface} />
            </RNHostView>
          </FilledTonalIconButton>
        </Host>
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
                  backgroundColor: colors.errorContainer,
                  borderColor: colors.outlineVariant,
                  borderWidth: 1,
                }}
                className="mx-4 flex-row items-center justify-between gap-3 rounded-2xl px-3.5 py-2.5 shadow-md"
              >
                <View className="flex-1 flex-row items-center gap-2.5">
                  <AlertCircle size={18} color={colors.onErrorContainer} />
                  <View className="flex-1">
                    {text1 ? (
                      <Text
                        style={{ color: colors.onErrorContainer }}
                        className="text-xs font-semibold"
                        numberOfLines={1}
                      >
                        {text1}
                      </Text>
                    ) : null}
                    {text2 ? (
                      <Text
                        style={{ color: colors.onErrorContainer }}
                        className="text-xs opacity-90"
                        numberOfLines={1}
                      >
                        {text2}
                      </Text>
                    ) : null}
                  </View>
                </View>

                {props?.onRetry ? (
                  <Host matchContents colorScheme={isDark ? "dark" : "light"} seedColor={seedColor}>
                    <Button
                      shape={Shape.Pill({})}
                      contentPadding={{ top: 6, bottom: 6, start: 10, end: 10 }}
                      colors={{
                        containerColor: "transparent",
                        contentColor: colors.onErrorContainer,
                      }}
                      onClick={() => {
                        Toast.hide();
                        (props.onRetry as () => void)();
                      }}
                    >
                      <RNHostView matchContents>
                        <View className="flex-row items-center gap-1">
                          <RefreshCw size={14} color={colors.onErrorContainer} />
                          <Text
                            style={{ color: colors.onErrorContainer }}
                            className="text-xs font-semibold"
                          >
                            Refresh
                          </Text>
                        </View>
                      </RNHostView>
                    </Button>
                  </Host>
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
