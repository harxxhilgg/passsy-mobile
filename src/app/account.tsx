import { router } from "expo-router";
import { Info } from "lucide-react-native";
import { useState } from "react";
import { Alert, ScrollView, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { AppVersionSection } from "@/components/settings/app-version-section";
import { LogoutButton } from "@/components/settings/logout-button";
import { LogoutDialog } from "@/components/settings/logout-dialog";
import { SettingsAccountList } from "@/components/settings/settings-account-list";
import { SettingsSecuritySection } from "@/components/settings/settings-security-section";
import { Text } from "@/components/ui/text";
import { useAppColors } from "@/hooks/use-app-colors";
import { getAppBuildInfo } from "@/lib/build-info";
import { useAppLockStore } from "@/stores/app-lock-store";
import { useAuthStore } from "@/stores/auth-store";

export default function AccountScreen() {
  const { colors } = useAppColors();
  const user = useAuthStore((state) => state.user);
  const signOut = useAuthStore((state) => state.signOut);

  const appLockEnabled = useAppLockStore((state) => state.appLockEnabled);
  const isAuthenticating = useAppLockStore((state) => state.isAuthenticating);
  const setAppLockEnabled = useAppLockStore((state) => state.setAppLockEnabled);
  const hasDeviceLock = useAppLockStore((state) => state.hasDeviceLock);
  const authenticate = useAppLockStore((state) => state.authenticate);

  const [showLogoutDialog, setShowLogoutDialog] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const buildInfo = getAppBuildInfo();

  const handleToggleAppLock = async (nextEnabled: boolean) => {
    if (isAuthenticating) return;

    if (nextEnabled) {
      const enrolled = await hasDeviceLock();
      if (!enrolled) {
        Alert.alert(
          "Screen Lock Required",
          "Set up a PIN, pattern, passcode, or biometric lock in your phone's Settings to use App Lock.",
        );
        return;
      }

      const verified = await authenticate("Confirm screen lock to enable App Lock");
      if (verified) {
        setAppLockEnabled(true);
      }
      return;
    }

    const verified = await authenticate("Verify identity to disable App Lock");
    if (verified) {
      setAppLockEnabled(false);
    }
  };

  const handleConfirmLogout = async () => {
    if (isLoggingOut) return;

    setIsLoggingOut(true);
    setErrorMessage(null);

    try {
      await signOut();
      setShowLogoutDialog(false);
      router.replace("/");
    } catch (error) {
      setShowLogoutDialog(false);
      setErrorMessage(
        error instanceof Error ? error.message : "Failed to log out. Please try again.",
      );
    } finally {
      setIsLoggingOut(false);
    }
  };

  return (
    <SafeAreaView
      edges={["bottom"]}
      style={{ flex: 1, backgroundColor: colors.background }}
      className="justify-between pb-4"
    >
      <ScrollView className="flex-1" contentContainerClassName="gap-6 pb-6">
        <SettingsAccountList
          name={user?.name ?? null}
          email={user?.email ?? null}
          avatarUrl={user?.avatarUrl ?? null}
        />

        <SettingsSecuritySection
          appLockEnabled={appLockEnabled}
          isAuthenticating={isAuthenticating}
          onToggleAppLock={(checked) => void handleToggleAppLock(checked)}
        />

        <AppVersionSection buildInfo={buildInfo} />

        <View className="gap-2 px-5">
          <Info size={16} color={colors.onSurfaceVariant} />
          <Text style={{ color: colors.onSurfaceVariant }} className="text-xs leading-5">
            App lock uses your device screen lock to protect your vault when returning to Passsy.
          </Text>
        </View>

        {errorMessage ? (
          <View className="mx-5 rounded-2xl border border-destructive/40 bg-destructive/10 px-4 py-3">
            <Text className="text-sm text-destructive">{errorMessage}</Text>
          </View>
        ) : null}
      </ScrollView>

      <LogoutButton isLoggingOut={isLoggingOut} onPress={() => setShowLogoutDialog(true)} />

      <LogoutDialog
        visible={showLogoutDialog}
        isLoggingOut={isLoggingOut}
        onConfirm={handleConfirmLogout}
        onDismiss={() => setShowLogoutDialog(false)}
      />
    </SafeAreaView>
  );
}
