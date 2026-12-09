import { Host, LoadingIndicator } from "@expo/ui/jetpack-compose";
import { size } from "@expo/ui/jetpack-compose/modifiers";
import { Redirect } from "expo-router";
import { View } from "react-native";

import { useAppColors } from "@/hooks/use-app-colors";
import { useAuthStore } from "@/stores/auth-store";

export default function AuthCallbackScreen() {
  const { isDark, seedColor, colors } = useAppColors();
  const isLoading = useAuthStore((state) => state.isLoading);
  const session = useAuthStore((state) => state.session);

  if (!isLoading) {
    return <Redirect href={session ? "/(tabs)" : "/"} />;
  }

  return (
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
  );
}
