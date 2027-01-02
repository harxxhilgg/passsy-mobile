import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

import { mmkvStorage } from "@/lib/mmkv";
import { fetchVaultRecords, sortVaultRecords, type VaultRecord } from "@/lib/vault";

export const VAULT_STALE_SYNC_MS = 30_000;

let inFlightLoad: { userId: string | null; promise: Promise<VaultRecord[]> } | null = null;

interface VaultState {
  records: VaultRecord[];
  lastSyncedAt: string | null;
  loadedUserId: string | null;
  isLoading: boolean;
  setRecords: (records: VaultRecord[], options?: { sorted?: boolean; userId?: string }) => void;
  loadRecords: (options?: { force?: boolean; userId?: string }) => Promise<VaultRecord[]>;
  upsertRecord: (record: VaultRecord) => void;
  removeRecord: (id: string) => void;
  clearRecords: () => void;
}

export const useVaultStore = create<VaultState>()(
  persist(
    (set, get) => ({
      records: [],
      lastSyncedAt: null,
      loadedUserId: null,
      isLoading: false,
      setRecords: (records, options) =>
        set((state) => ({
          records: options?.sorted ? records : sortVaultRecords(records),
          lastSyncedAt: new Date().toISOString(),
          loadedUserId: options?.userId ?? state.loadedUserId,
        })),
      loadRecords: async (options) => {
        const userKey = options?.userId ?? null;
        const { lastSyncedAt, loadedUserId, records } = get();

        if (
          !options?.force &&
          loadedUserId === userKey &&
          lastSyncedAt &&
          Date.now() - Date.parse(lastSyncedAt) < VAULT_STALE_SYNC_MS
        ) {
          return records;
        }

        if (inFlightLoad && inFlightLoad.userId === userKey) {
          return inFlightLoad.promise;
        }

        set({ isLoading: true });

        const promise = fetchVaultRecords(options?.userId)
          .then((fetched) => {
            // `fetchVaultRecords` already returns sorted records
            set({
              records: fetched,
              lastSyncedAt: new Date().toISOString(),
              loadedUserId: userKey,
              isLoading: false,
            });
            return fetched;
          })
          .catch((error) => {
            set({ isLoading: false });
            throw error;
          })
          .finally(() => {
            if (inFlightLoad?.promise === promise) {
              inFlightLoad = null;
            }
          });

        inFlightLoad = { userId: userKey, promise };
        return promise;
      },
      upsertRecord: (record) =>
        set((state) => {
          const exists = state.records.some((item) => item.id === record.id);
          const next = exists
            ? state.records.map((item) => (item.id === record.id ? record : item))
            : [record, ...state.records];
          return { records: sortVaultRecords(next) };
        }),
      removeRecord: (id) =>
        set((state) => ({
          records: state.records.filter((item) => item.id !== id),
        })),
      clearRecords: () => {
        inFlightLoad = null;
        set({ records: [], lastSyncedAt: null, loadedUserId: null, isLoading: false });
      },
    }),
    {
      name: "passsy-vault-cache",
      storage: createJSONStorage(() => mmkvStorage),
      partialize: (state) => ({
        records: state.records,
        lastSyncedAt: state.lastSyncedAt,
        loadedUserId: state.loadedUserId,
      }),
    },
  ),
);
