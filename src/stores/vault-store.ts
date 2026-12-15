import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

import { mmkvStorage } from "@/lib/mmkv";
import { sortVaultRecords, type VaultRecord } from "@/lib/vault";

interface VaultState {
  records: VaultRecord[];
  lastSyncedAt: string | null;
  setRecords: (records: VaultRecord[]) => void;
  upsertRecord: (record: VaultRecord) => void;
  removeRecord: (id: string) => void;
  clearRecords: () => void;
}

export const useVaultStore = create<VaultState>()(
  persist(
    (set) => ({
      records: [],
      lastSyncedAt: null,
      setRecords: (records) =>
        set({
          records: sortVaultRecords(records),
          lastSyncedAt: new Date().toISOString(),
        }),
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
      clearRecords: () => set({ records: [], lastSyncedAt: null }),
    }),
    {
      name: "passsy-vault-cache",
      storage: createJSONStorage(() => mmkvStorage),
    },
  ),
);
