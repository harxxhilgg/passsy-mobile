import AsyncStorage from "@react-native-async-storage/async-storage";
import * as LocalAuthentication from "expo-local-authentication";
import { Platform } from "react-native";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

interface AppLockState {
  appLockEnabled: boolean;
  hasHydrated: boolean;
  isLocked: boolean;
  isAuthenticating: boolean;
  setAppLockEnabled: (enabled: boolean) => void;
  setHasHydrated: (hydrated: boolean) => void;
  lock: () => void;
  unlock: () => void;
  hasDeviceLock: () => Promise<boolean>;
  authenticate: (promptMessage?: string) => Promise<boolean>;
}

let inFlightAuth: Promise<boolean> | null = null;

export const useAppLockStore = create<AppLockState>()(
  persist(
    (set, get) => ({
      appLockEnabled: false,
      hasHydrated: false,
      isLocked: false,
      isAuthenticating: false,

      setAppLockEnabled: (enabled) => set({ appLockEnabled: enabled }),

      setHasHydrated: (hydrated) =>
        set((state) => ({
          hasHydrated: hydrated,
          // Lock immediately on cold launch if app lock was already enabled.
          isLocked: hydrated && state.appLockEnabled ? true : state.isLocked,
        })),

      lock: () => {
        if (get().appLockEnabled) {
          set({ isLocked: true });
        }
      },

      unlock: () => set({ isLocked: false }),

      hasDeviceLock: async () => {
        if (Platform.OS === "web") return false;
        const level = await LocalAuthentication.getEnrolledLevelAsync();
        return level !== LocalAuthentication.SecurityLevel.NONE;
      },

      authenticate: async (promptMessage = "Unlock Passsy") => {
        if (Platform.OS === "web") return true;
        if (inFlightAuth) return inFlightAuth;

        set({ isAuthenticating: true });
        inFlightAuth = (async () => {
          try {
            const result = await LocalAuthentication.authenticateAsync({
              promptMessage,
              cancelLabel: "Cancel",
              disableDeviceFallback: false,
            });
            return result.success;
          } catch {
            return false;
          } finally {
            inFlightAuth = null;
            set({ isAuthenticating: false });
          }
        })();

        return inFlightAuth;
      },
    }),
    {
      name: "passsy-app-lock",
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({ appLockEnabled: state.appLockEnabled }),
      onRehydrateStorage: () => (state) => {
        state?.setHasHydrated(true);
      },
    },
  ),
);
