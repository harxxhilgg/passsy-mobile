import {
  createHistoryActivity,
  deleteHistoryActivity,
  fetchHistoryActivities,
} from "@/lib/history";
import { supabase } from "@/lib/supabase";

jest.mock("@/lib/supabase", () => ({
  supabase: {
    auth: {
      getSession: jest.fn(),
    },
  },
}));

describe("history API client", () => {
  const originalApiUrl = process.env.EXPO_PUBLIC_API_URL;
  const originalFetch = globalThis.fetch;

  beforeEach(() => {
    process.env.EXPO_PUBLIC_API_URL = "https://api.passsy.test";
    (supabase.auth.getSession as jest.Mock).mockResolvedValue({
      data: { session: { access_token: "test-token" } },
    });
  });

  afterEach(() => {
    process.env.EXPO_PUBLIC_API_URL = originalApiUrl;
    globalThis.fetch = originalFetch;
    jest.clearAllMocks();
  });

  it("fetches history activities with Bearer token", async () => {
    globalThis.fetch = jest.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        activities: [
          {
            id: "act-1",
            recordId: "rec-1",
            site: "github.com",
            action: "added",
            passwordLength: 16,
            timestamp: "2026-12-17T10:00:00.000Z",
          },
        ],
      }),
    }) as unknown as typeof fetch;

    const activities = await fetchHistoryActivities();
    expect(activities).toHaveLength(1);
    expect(activities[0]).toEqual({
      id: "act-1",
      recordId: "rec-1",
      site: "github.com",
      action: "added",
      passwordLength: 16,
      timestamp: "2026-12-17T10:00:00.000Z",
    });
    expect(globalThis.fetch).toHaveBeenCalledWith("https://api.passsy.test/api/ext/history", {
      headers: { Authorization: "Bearer test-token" },
    });
  });

  it("creates and deletes history activities", async () => {
    globalThis.fetch = jest
      .fn()
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          activity: {
            id: "act-2",
            recordId: "",
            site: "google.com",
            action: "deleted",
            passwordLength: 20,
            timestamp: "2026-12-17T11:00:00.000Z",
          },
        }),
      })
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({ success: true, id: "act-2" }),
      }) as unknown as typeof fetch;

    const created = await createHistoryActivity({
      id: "act-2",
      site: "google.com",
      action: "deleted",
      passwordLength: 20,
    });
    expect(created.id).toBe("act-2");
    expect(created.action).toBe("deleted");

    await expect(deleteHistoryActivity("act-2")).resolves.toBeUndefined();
    expect(globalThis.fetch).toHaveBeenLastCalledWith(
      "https://api.passsy.test/api/ext/history?id=act-2",
      {
        method: "DELETE",
        headers: { Authorization: "Bearer test-token" },
      },
    );
  });

  it("throws when EXPO_PUBLIC_API_URL is missing", async () => {
    process.env.EXPO_PUBLIC_API_URL = "";
    await expect(fetchHistoryActivities()).rejects.toThrow("EXPO_PUBLIC_API_URL is not configured");
  });
});
