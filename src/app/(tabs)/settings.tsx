import * as Haptics from "expo-haptics";
import { LinearGradient } from "expo-linear-gradient";
import { useMemo } from "react";
import { Pressable, StyleSheet, Text, ToastAndroid, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { ProfileHeader } from "@/components/profile/profile-header";
import { ProfileMenu } from "@/components/profile/profile-menu";
import { TabTransitionView } from "@/components/ui/tab-transition-view";
import { useAppColors } from "@/hooks/use-app-colors";
import { getAppBuildInfo } from "@/lib/build-info";
import { copyToClipboard } from "@/lib/clipboard";
import { MONO_FONT } from "@/lib/fonts";
import { useAuthStore } from "@/stores/auth-store";

export default function SettingsScreen() {
  const { isDark, monetActive, colors } = useAppColors();
  const user = useAuthStore((state) => state.user);
  const versionLabel = useMemo(() => `v${getAppBuildInfo().versionName}`, []);

  const topGlow =
    monetActive && isDark
      ? "rgba(255, 255, 255, 0.06)"
      : isDark
        ? "rgba(255, 255, 255, 0.08)"
        : "rgba(12, 12, 16, 0.045)";

  const handleCopyVersion = async () => {
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    await copyToClipboard(versionLabel, { autoClearMs: 300000 });
    ToastAndroid.show("Version copied to clipboard", ToastAndroid.SHORT);
  };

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

            <View style={styles.versionFooter}>
              <Pressable
                onPress={() => void handleCopyVersion()}
                hitSlop={12}
                accessibilityRole="button"
                accessibilityLabel={`App version ${versionLabel}`}
              >
                <Text
                  style={{
                    color: colors.onSurfaceVariant,
                    fontFamily: MONO_FONT.regular,
                    fontSize: 11.5,
                    letterSpacing: 0.4,
                    opacity: 0.72,
                  }}
                >
                  {versionLabel}
                </Text>
              </Pressable>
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
  versionFooter: {
    alignItems: "center",
    justifyContent: "center",
    paddingTop: 16,
  },
});
