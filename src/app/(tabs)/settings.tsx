import { LinearGradient } from "expo-linear-gradient";
import { StyleSheet, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { ProfileHeader } from "@/components/profile/profile-header";
import { ProfileMenu } from "@/components/profile/profile-menu";
import { TabTransitionView } from "@/components/ui/tab-transition-view";
import { useAppColors } from "@/hooks/use-app-colors";
import { useAuthStore } from "@/stores/auth-store";

export default function SettingsScreen() {
  const { isDark, monetActive, colors } = useAppColors();
  const user = useAuthStore((state) => state.user);

  const topGlow =
    monetActive && isDark
      ? "rgba(255, 255, 255, 0.06)"
      : isDark
        ? "rgba(255, 255, 255, 0.08)"
        : "rgba(12, 12, 16, 0.045)";

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <LinearGradient
        pointerEvents="none"
        colors={[topGlow, "transparent"]}
        style={styles.topGlow}
      />

      <SafeAreaView edges={["top"]} style={styles.safeArea}>
        <TabTransitionView>
          <View style={styles.container}>
            <View style={styles.topContent}>
              <ProfileHeader user={user} />
              <ProfileMenu />
            </View>
          </View>
        </TabTransitionView>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  topGlow: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    height: 220,
  },
  safeArea: {
    flex: 1,
  },
  container: {
    flex: 1,
    justifyContent: "space-between",
    paddingTop: 14,
    paddingBottom: 102,
  },
  topContent: {
    gap: 22,
  },
});
