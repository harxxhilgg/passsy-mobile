import {
  fetchVaultRecords,
  getCleanDomain,
  getFaviconUrl,
  groupVaultRecords,
  isValidFaviconDomain,
  sortVaultRecords,
} from "@/lib/vault";

let mockSessionToken: string | null = "test-token";

jest.mock("@/lib/supabase", () => ({
  supabase: {
    auth: {
      getSession: async () => ({
        data: {
          session: mockSessionToken ? { access_token: mockSessionToken } : null,
        },
      }),
    },
  },
}));

describe("vault helpers", () => {
  const originalApiUrl = process.env.EXPO_PUBLIC_API_URL;
  const originalFetch = globalThis.fetch;

  beforeEach(() => {
    process.env.EXPO_PUBLIC_API_URL = "https://api.passsy.test";
    mockSessionToken = "test-token";
  });

  afterEach(() => {
    process.env.EXPO_PUBLIC_API_URL = originalApiUrl;
    globalThis.fetch = originalFetch;
  });

  it("normalizes domains and favicon URLs across edge cases", () => {
    expect(getCleanDomain("")).toBe("");
    expect(getCleanDomain("   ")).toBe("");
    expect(getCleanDomain("https://github.com/login")).toBe("github.com");
    expect(getCleanDomain("http://localhost:3000/auth?next=/vault")).toBe("localhost");
    expect(getCleanDomain("accounts.google.com/signin")).toBe("accounts.google.com");
    expect(getCleanDomain("invalid domain/path")).toBe("invalid domain");

    expect(isValidFaviconDomain("github.com")).toBe(true);
    expect(isValidFaviconDomain("app.github.com")).toBe(true);
    expect(isValidFaviconDomain("localhost")).toBe(false);
    expect(isValidFaviconDomain("192.168.1.1")).toBe(false);
    expect(isValidFaviconDomain("")).toBe(false);
    expect(getFaviconUrl("github.com")).toContain("domain=github.com");
  });

  it("sorts pinned records first, then newest createdAt, handling invalid dates", () => {
    const sorted = sortVaultRecords([
      {
        id: "1",
        site: "older.com",
        passwordLength: 10,
        isPinned: false,
        createdAt: "2026-01-01T00:00:00.000Z",
        updatedAt: "2026-01-01T00:00:00.000Z",
      },
      {
        id: "2",
        site: "pinned.com",
        passwordLength: 10,
        isPinned: true,
        createdAt: "invalid-date",
        updatedAt: "",
      },
      {
        id: "3",
        site: "newer.com",
        passwordLength: 10,
        isPinned: false,
        createdAt: "2026-02-01T00:00:00.000Z",
        updatedAt: "2026-02-01T00:00:00.000Z",
      },
      {
        id: "4",
        site: "missing-date.com",
        passwordLength: 10,
        isPinned: false,
        createdAt: "",
        updatedAt: "",
      },
    ]);

    expect(sorted.map((r) => r.id)).toEqual(["2", "3", "1", "4"]);
  });

  it("throws explicit errors when config, session, HTTP status, or payload is invalid", async () => {
    process.env.EXPO_PUBLIC_API_URL = "";
    await expect(fetchVaultRecords()).rejects.toThrow("EXPO_PUBLIC_API_URL is not configured");

    process.env.EXPO_PUBLIC_API_URL = "https://api.passsy.test";
    mockSessionToken = null;
    await expect(fetchVaultRecords()).rejects.toThrow("You must be signed in");

    mockSessionToken = "test-token";
    globalThis.fetch = (async () =>
      new Response(JSON.stringify({ error: "Upstream unavailable" }), {
        status: 503,
        headers: { "Content-Type": "application/json" },
      })) as unknown as typeof fetch;
    await expect(fetchVaultRecords()).rejects.toThrow("Upstream unavailable");

    // Non-JSON error response falls back to HTTP status message
    globalThis.fetch = (async () =>
      new Response("<html>500</html>", { status: 500 })) as unknown as typeof fetch;
    await expect(fetchVaultRecords()).rejects.toThrow("Failed to load vault (HTTP 500).");

    // 200 OK with missing/invalid records array
    globalThis.fetch = (async () =>
      new Response(JSON.stringify({ records: "invalid" }), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      })) as unknown as typeof fetch;
    await expect(fetchVaultRecords()).rejects.toThrow("Unexpected response from vault server.");
  });

  it("fetches and sorts records from the API", async () => {
    globalThis.fetch = (async () =>
      new Response(
        JSON.stringify({
          records: [
            {
              id: "a",
              site: "example.com",
              email: "a@example.com",
              password: "secret",
              isPinned: false,
              createdAt: "2026-01-01T00:00:00.000Z",
            },
            {
              id: "b",
              site: "pinned.com",
              email: "b@pinned.com",
              password: "secret",
              isPinned: true,
              createdAt: "2025-01-01T00:00:00.000Z",
            },
          ],
        }),
        { status: 200, headers: { "Content-Type": "application/json" } },
      )) as unknown as typeof fetch;

    const records = await fetchVaultRecords();
    expect(records.map((r) => r.id)).toEqual(["b", "a"]);
    expect(records[0]?.email).toBe("b@pinned.com");
  });

  it("splits pinned records and groups unpinned records by normalized site", () => {
    expect(groupVaultRecords([])).toEqual({ pinned: [], siteGroups: [] });

    const { pinned, siteGroups } = groupVaultRecords([
      {
        id: "p1",
        site: "https://accounts.google.com/signin",
        email: "pinned@gmail.com",
        passwordLength: 16,
        isPinned: true,
        createdAt: "2026-01-01T00:00:00.000Z",
        updatedAt: "2026-01-01T00:00:00.000Z",
      },
      {
        id: "g1",
        site: "accounts.google.com",
        email: "work@gmail.com",
        passwordLength: 16,
        isPinned: false,
        createdAt: "2026-01-02T00:00:00.000Z",
        updatedAt: "2026-01-02T00:00:00.000Z",
      },
      {
        id: "g2",
        site: "https://accounts.google.com/ServiceLogin",
        email: "personal@gmail.com",
        passwordLength: 16,
        isPinned: false,
        createdAt: "2026-01-03T00:00:00.000Z",
        updatedAt: "2026-01-03T00:00:00.000Z",
      },
      {
        id: "gh1",
        site: "github.com",
        email: "dev@example.com",
        passwordLength: 16,
        isPinned: false,
        createdAt: "2026-01-04T00:00:00.000Z",
        updatedAt: "2026-01-04T00:00:00.000Z",
      },
    ]);

    expect(pinned.map((r) => r.id)).toEqual(["p1"]);
    expect(siteGroups).toHaveLength(2);
    expect(siteGroups[0]?.site).toBe("accounts.google.com");
    expect(siteGroups[0]?.records.map((r) => r.id)).toEqual(["g1", "g2"]);
    expect(siteGroups[1]?.site).toBe("github.com");
    expect(siteGroups[1]?.records.map((r) => r.id)).toEqual(["gh1"]);
  });
});
