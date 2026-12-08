import { useState } from "react";
import { SafeAreaView } from "react-native-safe-area-context";

import { GoogleSignInButton } from "@/components/landing/google-sign-in-button";
import { LandingHeader } from "@/components/landing/landing-header";
import { LandingHero } from "@/components/landing/landing-hero";
import { useAppColors } from "@/hooks/use-app-colors";
import { signInWithGoogle } from "@/lib/supabase";
import { useAuthStore } from "@/stores/auth-store";

export default function LandingScreen() {
  const { colors } = useAppColors();
  const setSession = useAuthStore((state) => state.setSession);

  const [isSigningIn, setIsSigningIn] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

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
        error instanceof Error
          ? error.message
          : "Unable to sign in with Google. Please try again.";
      setErrorMessage(message);
    } finally {
      setIsSigningIn(false);
    }
  };

  return (
    <SafeAreaView
      style={{ backgroundColor: colors.background }}
      className="flex-1 justify-between px-5 py-7"
    >
      <LandingHeader />

      <LandingHero errorMessage={errorMessage} />

      <GoogleSignInButton isSigningIn={isSigningIn} onPress={handleGoogleLogin} />
    </SafeAreaView>
  );
}
