import { Redirect } from "expo-router";
import { useColorScheme } from "nativewind";
import { ActivityIndicator, View } from "react-native";

import { useAuthStore } from "@/stores/auth-store";

export default function AuthCallbackScreen() {
  const { colorScheme } = useColorScheme();
  const isDark = colorScheme === "dark";
  const isLoading = useAuthStore((state) => state.isLoading);
  const session = useAuthStore((state) => state.session);
  const primaryColor = isDark ? "#FFB4AC" : "#760009";

  if (!isLoading) {
    return <Redirect href={session ? "/(tabs)" : "/"} />;
  }

  return (
    <View className="flex-1 items-center justify-center bg-background">
      <ActivityIndicator size="large" color={primaryColor} />
    </View>
  );
}
