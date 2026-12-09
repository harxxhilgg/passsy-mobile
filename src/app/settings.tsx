import Constants from "expo-constants";
import { router } from "expo-router";
import { useState } from "react";
import { View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { LogoutButton } from "@/components/settings/logout-button";
import { LogoutDialog } from "@/components/settings/logout-dialog";
import { SettingsAccountList } from "@/components/settings/settings-account-list";
import { Text } from "@/components/ui/text";
import { useAppColors } from "@/hooks/use-app-colors";
import { useAuthStore } from "@/stores/auth-store";

export default function SettingsScreen() {
  const { colors } = useAppColors();
  const user = useAuthStore((state) => state.user);
  const signOut = useAuthStore((state) => state.signOut);

  const [showLogoutDialog, setShowLogoutDialog] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const appVersion = Constants.expoConfig?.version ?? "0.1.0";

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
      <View>
        <SettingsAccountList
          name={user?.name ?? null}
          email={user?.email ?? null}
          appVersion={appVersion}
        />

        {errorMessage ? (
          <View className="mx-5 mt-3 rounded-2xl border border-destructive/40 bg-destructive/10 px-4 py-3">
            <Text className="text-sm text-destructive">{errorMessage}</Text>
          </View>
        ) : null}
      </View>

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
