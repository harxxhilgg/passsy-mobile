import { mmkv } from "@/lib/mmkv";
import { useVaultStore } from "@/stores/vault-store";

describe("useVaultStore", () => {
  beforeEach(() => {
    useVaultStore.getState().clearRecords();
  });

  it("sets, upserts, removes, and clears records", () => {
    useVaultStore.getState().setRecords([
      {
        id: "1",
        site: "github.com",
        email: "dev@example.com",
        passwordLength: 16,
        isPinned: false,
        createdAt: "2026-01-01T00:00:00.000Z",
        updatedAt: "2026-01-01T00:00:00.000Z",
      },
    ]);

    expect(useVaultStore.getState().records).toHaveLength(1);
    expect(useVaultStore.getState().lastSyncedAt).not.toBeNull();
    expect(mmkv.getString("passsy-vault-cache")).toContain("github.com");

    useVaultStore.getState().upsertRecord({
      id: "2",
      site: "google.com",
      passwordLength: 14,
      isPinned: true,
      createdAt: "2026-01-02T00:00:00.000Z",
      updatedAt: "2026-01-02T00:00:00.000Z",
    });

    expect(useVaultStore.getState().records.map((r) => r.id)).toEqual(["2", "1"]);

    // Updating an existing record in-place re-sorts when pin changes and preserves count
    useVaultStore.getState().upsertRecord({
      id: "1",
      site: "github.com",
      email: "updated@example.com",
      passwordLength: 16,
      isPinned: true,
      createdAt: "2026-01-03T00:00:00.000Z",
      updatedAt: "2026-01-03T00:00:00.000Z",
    });
    expect(useVaultStore.getState().records.map((r) => r.id)).toEqual(["1", "2"]);
    expect(useVaultStore.getState().records[0]?.email).toBe("updated@example.com");

    // Removing a non-existent ID is a safe no-op
    useVaultStore.getState().removeRecord("non-existent");
    expect(useVaultStore.getState().records).toHaveLength(2);

    useVaultStore.getState().removeRecord("1");
    expect(useVaultStore.getState().records.map((r) => r.id)).toEqual(["2"]);

    useVaultStore.getState().clearRecords();
    expect(useVaultStore.getState().records).toEqual([]);
    expect(useVaultStore.getState().lastSyncedAt).toBeNull();
  });
});
