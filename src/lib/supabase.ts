import AsyncStorage from "@react-native-async-storage/async-storage";
import { createClient, type Session } from "@supabase/supabase-js";
import * as Linking from "expo-linking";
import * as WebBrowser from "expo-web-browser";

WebBrowser.maybeCompleteAuthSession();

const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL ?? "";
const supabaseKey = process.env.EXPO_PUBLIC_SUPABASE_KEY ?? "";

if (!supabaseUrl || !supabaseKey) {
  console.warn(
    "Missing EXPO_PUBLIC_SUPABASE_URL or EXPO_PUBLIC_SUPABASE_KEY in environment variables.",
  );
}

export const supabase = createClient(supabaseUrl, supabaseKey, {
  auth: {
    storage: AsyncStorage,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
  },
});

export type GoogleSignInResult =
  { cancelled: true } | { cancelled: false; session: Session | null };

/**
 * Runs Supabase Google OAuth via the system browser session and exchanges the
 * callback code or tokens into a persisted Supabase session.
 */
export async function signInWithGoogle(): Promise<GoogleSignInResult> {
  if (!supabaseUrl || !supabaseKey) {
    throw new Error("Supabase environment variables are not configured. Check .env.local.");
  }

  const redirectTo = Linking.createURL("auth/callback");

  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: "google",
    options: {
      redirectTo,
      skipBrowserRedirect: true,
    },
  });

  if (error) {
    throw error;
  }

  if (!data?.url) {
    throw new Error("No OAuth URL was returned by Supabase.");
  }

  const result = await WebBrowser.openAuthSessionAsync(data.url, redirectTo);

  if (result.type !== "success" || !result.url) {
    return { cancelled: true };
  }

  const callbackUrl = new URL(result.url);
  const hashParams = new URLSearchParams(
    callbackUrl.hash.startsWith("#") ? callbackUrl.hash.slice(1) : callbackUrl.hash,
  );

  const authError =
    callbackUrl.searchParams.get("error_description") ??
    callbackUrl.searchParams.get("error") ??
    hashParams.get("error_description") ??
    hashParams.get("error");

  if (authError) {
    throw new Error(authError);
  }

  const code = callbackUrl.searchParams.get("code");
  if (code) {
    const { data: sessionData, error: exchangeError } =
      await supabase.auth.exchangeCodeForSession(code);

    if (exchangeError) {
      throw exchangeError;
    }

    return { cancelled: false, session: sessionData.session };
  }

  const accessToken = hashParams.get("access_token");
  const refreshToken = hashParams.get("refresh_token");

  if (accessToken && refreshToken) {
    const { data: sessionData, error: sessionError } = await supabase.auth.setSession({
      access_token: accessToken,
      refresh_token: refreshToken,
    });

    if (sessionError) {
      throw sessionError;
    }

    return { cancelled: false, session: sessionData.session };
  }

  throw new Error("Authentication callback did not include a code or session.");
}
