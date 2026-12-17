import * as historyApi from "@/lib/history";
import { useSecurityActivityStore } from "@/stores/security-activity-store";

describe("useSecurityActivityStore", () => {
  beforeEach(() => {
    useSecurityActivityStore.getState().clearActivities();
  });

  it("removes an activity by id and restores it at its original index", () => {
    const store = useSecurityActivityStore.getState();

    store.logActivity({
      recordId: "r-1",
      site: "github.com",
      action: "added",
      passwordLength: 16,
      timestamp: "2026-12-01T10:00:00.000Z",
    });
    store.logActivity({
      recordId: "r-2",
      site: "google.com",
      action: "updated",
      passwordLength: 20,
      timestamp: "2026-12-02T10:00:00.000Z",
    });
    store.logActivity({
      recordId: "r-3",
      site: "stripe.com",
      action: "deleted",
      passwordLength: 14,
      timestamp: "2026-12-03T10:00:00.000Z",
    });

    // logActivity prepends, so order is [stripe.com, google.com, github.com]
    const middleId = useSecurityActivityStore.getState().activities[1]!.id;
    const removal = useSecurityActivityStore.getState().removeActivity(middleId);

    expect(removal).not.toBeNull();
    expect(removal?.index).toBe(1);
    expect(removal?.removed.site).toBe("google.com");
    expect(useSecurityActivityStore.getState().activities.map((a) => a.site)).toEqual([
      "stripe.com",
      "github.com",
    ]);

    // Restoring puts google.com back at index 1
    useSecurityActivityStore.getState().restoreActivity(removal!.removed, removal!.index);
    expect(useSecurityActivityStore.getState().activities.map((a) => a.site)).toEqual([
      "stripe.com",
      "google.com",
      "github.com",
    ]);

    // Restoring the same activity again is a safe no-op (no duplicates)
    useSecurityActivityStore.getState().restoreActivity(removal!.removed, removal!.index);
    expect(useSecurityActivityStore.getState().activities).toHaveLength(3);
  });

  it("returns null when removing a non-existent activity id and clamps restore index", () => {
    const store = useSecurityActivityStore.getState();
    store.logActivity({
      recordId: "r-1",
      site: "linear.app",
      action: "added",
      passwordLength: 16,
    });

    expect(useSecurityActivityStore.getState().removeActivity("missing-id")).toBeNull();
    expect(useSecurityActivityStore.getState().activities).toHaveLength(1);

    useSecurityActivityStore.getState().restoreActivity(
      {
        id: "manual-1",
        recordId: "r-2",
        site: "figma.com",
        action: "updated",
        passwordLength: 18,
        timestamp: "2026-12-04T10:00:00.000Z",
      },
      99,
    );

    expect(useSecurityActivityStore.getState().activities.map((a) => a.site)).toEqual([
      "linear.app",
      "figma.com",
    ]);
  });

  it("skips updating activities reference when synced data is unchanged", async () => {
    const sample = [
      {
        id: "act-1",
        recordId: "rec-1",
        site: "github.com",
        action: "added" as const,
        passwordLength: 16,
        timestamp: "2026-12-17T10:00:00.000Z",
      },
    ];
    const spy = jest.spyOn(historyApi, "fetchHistoryActivities").mockResolvedValue(sample);

    await useSecurityActivityStore.getState().syncActivities({ force: true });
    const firstRef = useSecurityActivityStore.getState().activities;

    // Second sync with identical items should preserve the exact array reference
    spy.mockResolvedValue([{ ...sample[0]! }]);
    await useSecurityActivityStore.getState().syncActivities({ force: true });
    expect(useSecurityActivityStore.getState().activities).toBe(firstRef);

    // Without force within 30s, syncActivities should not even call the API
    spy.mockClear();
    await useSecurityActivityStore.getState().syncActivities();
    expect(spy).not.toHaveBeenCalled();

    spy.mockRestore();
  });
});
