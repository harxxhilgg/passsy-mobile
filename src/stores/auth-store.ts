import type { Session, User } from "@supabase/supabase-js";
import { create } from "zustand";

import { signOutNativeGoogle, supabase } from "@/lib/supabase";
import { setUnauthorizedHandler } from "@/lib/vault";
import { useSecurityActivityStore } from "@/stores/security-activity-store";
import { useVaultStore } from "@/stores/vault-store";

export interface AuthUser {
  id: string;
  email: string | null;
  name: string | null;
  avatarUrl: string | null;
}

interface AuthState {
  user: AuthUser | null;
  session: Session | null;
  isLoading: boolean;
  isInitialized: boolean;
  initialize: () => () => void;
  setSession: (session: Session | null) => void;
  signOut: () => Promise<void>;
}

function mapSupabaseUser(user: User | null): AuthUser | null {
  if (!user) return null;

  return {
    id: user.id,
    email: user.email ?? null,
    name:
      (user.user_metadata?.full_name as string | undefined) ??
      (user.user_metadata?.name as string | undefined) ??
      null,
    avatarUrl:
      (user.user_metadata?.avatar_url as string | undefined) ??
      (user.user_metadata?.picture as string | undefined) ??
      null,
  };
}

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  session: null,
  isLoading: true,
  isInitialized: false,

  initialize: () => {
    if (get().isInitialized) {
      return () => {};
    }

    set({ isInitialized: true, isLoading: true });
    setUnauthorizedHandler(() => get().signOut());

    supabase.auth
      .getSession()
      .then(({ data, error }) => {
        if (error) {
          console.error("Failed to restore Supabase session:", error);
          set({ session: null, user: null, isLoading: false });
          return;
        }
        set({
          session: data.session,
          user: mapSupabaseUser(data.session?.user ?? null),
          isLoading: false,
        });
      })
      .catch((err) => {
        console.error("Failed to restore Supabase session:", err);
        set({ session: null, user: null, isLoading: false });
      });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === "SIGNED_OUT") {
        useVaultStore.getState().clearRecords();
        useSecurityActivityStore.getState().clearActivities();
      }
      set({
        session,
        user: mapSupabaseUser(session?.user ?? null),
        isLoading: false,
      });
    });

    return () => {
      setUnauthorizedHandler(null);
      subscription.unsubscribe();
    };
  },

  setSession: (session) =>
    set({
      session,
      user: mapSupabaseUser(session?.user ?? null),
      isLoading: false,
    }),

  signOut: async () => {
    const { error } = await supabase.auth.signOut();
    if (error) {
      throw error;
    }
    await signOutNativeGoogle();
    useVaultStore.getState().clearRecords();
    useSecurityActivityStore.getState().clearActivities();
    set({ session: null, user: null });
  },
}));
