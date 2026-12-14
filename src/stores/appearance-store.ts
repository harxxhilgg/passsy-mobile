import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

import { mmkvStorage } from "@/lib/mmkv";

export type ThemeMode = "system" | "light" | "dark";

interface AppearanceState {
  themeMode: ThemeMode;
  useDynamicColors: boolean;
  setThemeMode: (mode: ThemeMode) => void;
  setUseDynamicColors: (enabled: boolean) => void;
}

export const useAppearanceStore = create<AppearanceState>()(
  persist(
    (set) => ({
      themeMode: "system",
      useDynamicColors: false,
      setThemeMode: (mode) => set({ themeMode: mode }),
      setUseDynamicColors: (enabled) => set({ useDynamicColors: enabled }),
    }),
    {
      name: "passsy-appearance",
      storage: createJSONStorage(() => mmkvStorage),
    },
  ),
);
