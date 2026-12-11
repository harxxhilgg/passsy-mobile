import { Lock } from "lucide-react-native";
import { useCallback, useEffect, useRef, useState } from "react";
import { Button, Host, Text as ComposeText } from "@expo/ui/jetpack-compose";
import { AppState, StyleSheet, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { Text } from "@/components/ui/text";
import { useAppColors } from "@/hooks/use-app-colors";
import { useAppLockStore } from "@/stores/app-lock-store";

interface AppLockGateProps {
  isAuthenticated: boolean;
}

export function AppLockGate({ isAuthenticated }: AppLockGateProps) {
  const { isDark, seedColor, colors } = useAppColors();
  const appLockEnabled = useAppLockStore((state) => state.appLockEnabled);
  const hasHydrated = useAppLockStore((state) => state.hasHydrated);
  const isLocked = useAppLockStore((state) => state.isLocked);
  const isAuthenticating = useAppLockStore((state) => state.isAuthenticating);
  const lock = useAppLockStore((state) => state.lock);
  const unlock = useAppLockStore((state) => state.unlock);
  const authenticate = useAppLockStore((state) => state.authenticate);

  const [appState, setAppState] = useState<string>(AppState.currentState ?? "active");
  const hasPromptedRef = useRef(false);
  const wasAuthenticatedRef = useRef(isAuthenticated);

  const handleUnlock = useCallback(async () => {
    const success = await authenticate("Unlock Passsy");
    if (success) {
      unlock();
    }
  }, [authenticate, unlock]);

  useEffect(() => {
    if (isAuthenticated) {
      wasAuthenticatedRef.current = true;
      return;
    }

    if (wasAuthenticatedRef.current) {
      wasAuthenticatedRef.current = false;
      hasPromptedRef.current = false;
      unlock();
    }
  }, [isAuthenticated, unlock]);

  useEffect(() => {
    const subscription = AppState.addEventListener("change", (nextState) => {
      setAppState(nextState);

      if (nextState === "background" && isAuthenticated && appLockEnabled) {
        // Avoid locking while the OS biometric prompt itself is open.
        if (!useAppLockStore.getState().isAuthenticating) {
          hasPromptedRef.current = false;
          lock();
        }
      }
    });

    return () => subscription.remove();
  }, [appLockEnabled, isAuthenticated, lock]);

  useEffect(() => {
    if (
      hasHydrated &&
      isAuthenticated &&
      appLockEnabled &&
      isLocked &&
      appState === "active" &&
      !hasPromptedRef.current
    ) {
      hasPromptedRef.current = true;
      void handleUnlock();
    }
  }, [appLockEnabled, appState, handleUnlock, hasHydrated, isAuthenticated, isLocked]);

  if (!isAuthenticated || !appLockEnabled) {
    return null;
  }

  const showPrivacyCover = appState !== "active" && !isAuthenticating;
  if (!isLocked && !showPrivacyCover) {
    return null;
  }

  return (
    <SafeAreaView
      style={[StyleSheet.absoluteFill, { backgroundColor: colors.background, zIndex: 999 }]}
      className="items-center justify-center px-6"
    >
      <View
        style={{ backgroundColor: colors.surfaceContainer }}
        className="mb-6 h-20 w-20 items-center justify-center rounded-full"
      >
        <Lock size={34} color={colors.primary} />
      </View>

      {isLocked ? (
        <>
          <Text style={{ color: colors.onBackground }} className="text-center text-2xl font-bold">
            Passsy is locked
          </Text>
          <Text
            style={{ color: colors.onSurfaceVariant }}
            className="mt-2 max-w-xs text-center text-sm"
          >
            Use your phone’s screen lock to continue
          </Text>

          <View className="mt-8">
            <Host matchContents colorScheme={isDark ? "dark" : "light"} seedColor={seedColor}>
              <Button
                onClick={() => void handleUnlock()}
                enabled={!isAuthenticating}
                colors={{
                  containerColor: colors.primary,
                  contentColor: colors.onPrimary,
                }}
              >
                <ComposeText>{isAuthenticating ? "Verifying…" : "Unlock"}</ComposeText>
              </Button>
            </Host>
          </View>
        </>
      ) : null}
    </SafeAreaView>
  );
}
