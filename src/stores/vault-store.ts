import { create } from "zustand";

import { sortVaultRecords, type VaultRecord } from "@/lib/vault";

interface VaultState {
  records: VaultRecord[];
  setRecords: (records: VaultRecord[]) => void;
  upsertRecord: (record: VaultRecord) => void;
  removeRecord: (id: string) => void;
}

export const useVaultStore = create<VaultState>((set) => ({
  records: [],
  setRecords: (records) => set({ records: sortVaultRecords(records) }),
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
}));
