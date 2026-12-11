import AsyncStorage from "@react-native-async-storage/async-storage";
import { createClient, type Session } from "@supabase/supabase-js";
import * as Linking from "expo-linking";
import * as WebBrowser from "expo-web-browser";
import { Platform } from "react-native";
import {
  GoogleOneTapSignIn,
  isCancelledResponse,
  isErrorWithCode,
  isNoSavedCredentialFoundResponse,
  isSuccessResponse,
  statusCodes,
  toGoogleSignInError,
} from "react-native-nitro-google-signin";

WebBrowser.maybeCompleteAuthSession();

const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL ?? "";
const supabaseKey = process.env.EXPO_PUBLIC_SUPABASE_KEY ?? "";
const googleWebClientId = process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID ?? "";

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

let isGoogleConfigured = false;

function ensureGoogleConfigured(): void {
  if (isGoogleConfigured) return;

  if (!googleWebClientId) {
    throw new Error(
      "Missing EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID in environment variables. Check .env.local.",
    );
  }

  GoogleOneTapSignIn.configure({
    webClientId: googleWebClientId,
    scopes: ["email", "profile"],
  });
  isGoogleConfigured = true;
}

async function signInWithGoogleOAuthFallback(): Promise<GoogleSignInResult> {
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

/**
 * Signs in with Google using the native Credential Manager / One Tap bottom
 * sheet on Android & iOS and exchanges the ID token for a Supabase session.
 * Falls back to browser OAuth on web.
 */
export async function signInWithGoogle(): Promise<GoogleSignInResult> {
  if (!supabaseUrl || !supabaseKey) {
    throw new Error("Supabase environment variables are not configured. Check .env.local.");
  }

  if (Platform.OS === "web") {
    return signInWithGoogleOAuthFallback();
  }

  try {
    ensureGoogleConfigured();
    await GoogleOneTapSignIn.checkPlayServices();

    let response = await GoogleOneTapSignIn.signIn();

    if (isNoSavedCredentialFoundResponse(response)) {
      response = await GoogleOneTapSignIn.presentExplicitSignIn();
    }

    if (isCancelledResponse(response) || !isSuccessResponse(response)) {
      return { cancelled: true };
    }

    const idToken = response.data.idToken;
    if (!idToken) {
      throw new Error("Google Sign-In did not return an ID token.");
    }

    const { data, error } = await supabase.auth.signInWithIdToken({
      provider: "google",
      token: idToken,
    });

    if (error) {
      throw error;
    }

    return { cancelled: false, session: data.session };
  } catch (error) {
    const normalized = toGoogleSignInError(error);
    if (isErrorWithCode(normalized) && normalized.code === statusCodes.SIGN_IN_CANCELLED) {
      return { cancelled: true };
    }
    throw normalized instanceof Error ? normalized : new Error("Google Sign-In failed.");
  }
}

/**
 * Clears the native Google Sign-In / Credential Manager session when signing out.
 */
export async function signOutNativeGoogle(): Promise<void> {
  if (Platform.OS === "web" || !googleWebClientId) return;

  try {
    ensureGoogleConfigured();
    await GoogleOneTapSignIn.signOut();
  } catch {
    // Native Google session may already be empty; don't block Supabase sign-out.
  }
}
