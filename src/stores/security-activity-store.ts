import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

import {
  createHistoryActivity,
  deleteHistoryActivity,
  fetchHistoryActivities,
} from "@/lib/history";
import { mmkvStorage } from "@/lib/mmkv";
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
  isSyncing: boolean;
  lastSyncedAt: string | null;
  logActivity: (input: LogActivityInput) => void;
  seedFromRecords: (records: VaultRecord[]) => void;
  syncActivities: (options?: { force?: boolean }) => Promise<void>;
  removeActivity: (id: string) => { removed: SecurityActivity; index: number } | null;
  restoreActivity: (activity: SecurityActivity, index?: number) => void;
  clearActivities: () => void;
}

const MAX_ACTIVITIES = 100;
const STALE_SYNC_MS = 30_000;

function haveActivitiesChanged(prev: SecurityActivity[], next: SecurityActivity[]): boolean {
  if (prev.length !== next.length) {
    return true;
  }
  for (let i = 0; i < prev.length; i += 1) {
    const a = prev[i];
    const b = next[i];
    if (
      a.id !== b.id ||
      a.recordId !== b.recordId ||
      a.site !== b.site ||
      a.action !== b.action ||
      a.passwordLength !== b.passwordLength ||
      a.timestamp !== b.timestamp
    ) {
      return true;
    }
  }
  return false;
}

export const useSecurityActivityStore = create<SecurityActivityState>()(
  persist(
    (set, get) => ({
      activities: [],
      hasSeeded: false,
      isSyncing: false,
      lastSyncedAt: null,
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
      syncActivities: async (options) => {
        const { lastSyncedAt, isSyncing } = get();
        if (isSyncing) {
          return;
        }
        if (
          !options?.force &&
          lastSyncedAt &&
          Date.now() - Date.parse(lastSyncedAt) < STALE_SYNC_MS
        ) {
          return;
        }

        set({ isSyncing: true });
        try {
          const remote = (await fetchHistoryActivities()).slice(0, MAX_ACTIVITIES);
          const current = get().activities;
          const changed = haveActivitiesChanged(current, remote);

          set({
            ...(changed ? { activities: remote } : {}),
            hasSeeded: true,
            isSyncing: false,
            lastSyncedAt: new Date().toISOString(),
          });
        } catch {
          set({ isSyncing: false });
        }
      },
      removeActivity: (id) => {
        const current = get().activities;
        const index = current.findIndex((item) => item.id === id);
        if (index === -1) {
          return null;
        }
        const removed = current[index];
        set({
          activities: current.filter((item) => item.id !== id),
        });
        void deleteHistoryActivity(id).catch(() => {});
        return { removed, index };
      },
      restoreActivity: (activity, index = 0) => {
        set((state) => {
          if (state.activities.some((item) => item.id === activity.id)) {
            return state;
          }
          const next = [...state.activities];
          const clampedIndex = Math.max(0, Math.min(index, next.length));
          next.splice(clampedIndex, 0, activity);
          return {
            activities: next.slice(0, MAX_ACTIVITIES),
          };
        });
        void createHistoryActivity(activity).catch(() => {});
      },
      clearActivities: () => set({ activities: [], hasSeeded: false, lastSyncedAt: null }),
    }),
    {
      name: "passsy-security-activity",
      storage: createJSONStorage(() => mmkvStorage),
    },
  ),
);
