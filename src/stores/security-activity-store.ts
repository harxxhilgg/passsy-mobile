import AsyncStorage from "@react-native-async-storage/async-storage";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

import type { VaultRecord } from "@/lib/vault";

export type SecurityActivityAction = "added" | "updated" | "deleted";

export interface SecurityActivity {
  id: string;
  recordId: string;
  site: string;
  action: SecurityActivityAction;
  passwordLength: number;
  timestamp: string;
}

interface LogActivityInput {
  recordId: string;
  site: string;
  action: SecurityActivityAction;
  passwordLength: number;
  timestamp?: string;
}

interface SecurityActivityState {
  activities: SecurityActivity[];
  hasSeeded: boolean;
  logActivity: (input: LogActivityInput) => void;
  seedFromRecords: (records: VaultRecord[]) => void;
  clearActivities: () => void;
}

const MAX_ACTIVITIES = 50;

export const useSecurityActivityStore = create<SecurityActivityState>()(
  persist(
    (set) => ({
      activities: [],
      hasSeeded: false,
      logActivity: (input) =>
        set((state) => {
          const entry: SecurityActivity = {
            id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
            recordId: input.recordId,
            site: input.site,
            action: input.action,
            passwordLength: input.passwordLength,
            timestamp: input.timestamp ?? new Date().toISOString(),
          };
          return {
            hasSeeded: true,
            activities: [entry, ...state.activities].slice(0, MAX_ACTIVITIES),
          };
        }),
      seedFromRecords: (records) =>
        set((state) => {
          if (state.activities.length > 0 || records.length === 0) {
            return state;
          }

          const seeded: SecurityActivity[] = [...records]
            .sort((a, b) => {
              const timeA = new Date(a.updatedAt || a.createdAt).getTime() || 0;
              const timeB = new Date(b.updatedAt || b.createdAt).getTime() || 0;
              return timeB - timeA;
            })
            .slice(0, 15)
            .map((record) => {
              const createdMs = new Date(record.createdAt).getTime() || 0;
              const updatedMs = new Date(record.updatedAt).getTime() || 0;
              const wasUpdated = updatedMs - createdMs > 1000;
              return {
                id: `seed-${record.id}`,
                recordId: record.id,
                site: record.site,
                action: wasUpdated ? "updated" : "added",
                passwordLength: record.passwordLength,
                timestamp:
                  (wasUpdated ? record.updatedAt : record.createdAt) || new Date().toISOString(),
              };
            });

          return {
            hasSeeded: true,
            activities: seeded,
          };
        }),
      clearActivities: () => set({ activities: [], hasSeeded: false }),
    }),
    {
      name: "passsy-security-activity",
      storage: createJSONStorage(() => AsyncStorage),
    },
  ),
);
