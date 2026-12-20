import { Image } from "expo-image";
import { useState } from "react";
import { StyleSheet, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { GoogleSignInButton } from "@/components/landing/google-sign-in-button";
import { LandingHeader } from "@/components/landing/landing-header";
import { LandingHero } from "@/components/landing/landing-hero";
import { useAppColors } from "@/hooks/use-app-colors";
import { signInWithGoogle } from "@/lib/supabase";
import { useAuthStore } from "@/stores/auth-store";

const HERO_BG_DARK = require("@/assets/images/landing/hero-bg-dark.png");
const HERO_BG_LIGHT = require("@/assets/images/landing/hero-bg-light.png");
const HERO_BG_DYNAMIC = require("@/assets/images/landing/hero-bg-dynamic.png");

export default function LandingScreen() {
  const { isDark, monetActive, colors } = useAppColors();
  const setSession = useAuthStore((state) => state.setSession);

  const [isSigningIn, setIsSigningIn] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const heroSource =
    monetActive && isDark ? HERO_BG_DYNAMIC : isDark ? HERO_BG_DARK : HERO_BG_LIGHT;

  const handleGoogleLogin = async () => {
    if (isSigningIn) return;

    setIsSigningIn(true);
    setErrorMessage(null);

    try {
      const result = await signInWithGoogle();
      if (!result.cancelled && result.session) {
        setSession(result.session);
      }
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Unable to sign in with Google. Please try again.";
      setErrorMessage(message);
    } finally {
      setIsSigningIn(false);
    }
  };

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <Image source={heroSource} style={StyleSheet.absoluteFill} contentFit="cover" />

      <SafeAreaView style={styles.safeArea} edges={["top", "bottom"]}>
        <LandingHeader />

        <View style={styles.bottomSection}>
          <LandingHero errorMessage={errorMessage} />
          <GoogleSignInButton isSigningIn={isSigningIn} onPress={() => void handleGoogleLogin()} />
        </View>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  safeArea: {
    flex: 1,
    justifyContent: "space-between",
    paddingHorizontal: 24,
    paddingTop: 14,
    paddingBottom: 20,
  },
  bottomSection: {
    gap: 36,
  },
});
