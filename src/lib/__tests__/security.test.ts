import { calculateVaultSecurityScore, formatRelativeActivityTime } from "@/lib/security";
import type { VaultRecord } from "@/lib/vault";

function makeRecord(overrides: Partial<VaultRecord> = {}): VaultRecord {
  return {
    id: "1",
    site: "example.com",
    password: "Strong!Password#2026",
    passwordLength: 20,
    isPinned: false,
    createdAt: "2026-01-01T00:00:00.000Z",
    updatedAt: "2026-01-01T00:00:00.000Z",
    ...overrides,
  };
}

describe("security helpers", () => {
  it("returns 0 for an empty vault", () => {
    expect(calculateVaultSecurityScore([])).toBe(0);
  });

  it("penalizes reused passwords and clamps score to 0..100", () => {
    const uniqueScore = calculateVaultSecurityScore([
      makeRecord({ id: "1", password: "Unique!Password#1" }),
      makeRecord({ id: "2", password: "Unique!Password#2" }),
    ]);

    const reusedScore = calculateVaultSecurityScore([
      makeRecord({ id: "1", password: "Unique!Password#1" }),
      makeRecord({ id: "2", password: "Unique!Password#1" }),
    ]);

    expect(reusedScore).toBeLessThan(uniqueScore);

    // Many weak reused passwords should clamp at 0 instead of going negative
    const manyWeakReused = Array.from({ length: 10 }, (_, idx) =>
      makeRecord({ id: String(idx), password: "123", passwordLength: 3 }),
    );
    expect(calculateVaultSecurityScore(manyWeakReused)).toBe(0);
  });

  it("estimates score from passwordLength when plaintext password is absent", () => {
    const score = calculateVaultSecurityScore([
      makeRecord({ id: "1", password: undefined, passwordLength: 16 }),
    ]);
    expect(score).toBe(100);

    const shortScore = calculateVaultSecurityScore([
      makeRecord({ id: "2", password: undefined, passwordLength: 6 }),
    ]);
    expect(shortScore).toBeGreaterThan(0);
    expect(shortScore).toBeLessThan(100);
  });

  it("formats relative activity timestamps across all ranges", () => {
    expect(formatRelativeActivityTime("")).toBe("");
    expect(formatRelativeActivityTime("not-a-date")).toBe("");
    expect(formatRelativeActivityTime(new Date().toISOString())).toBe("Just now");

    const fiveMinutesAgo = new Date(Date.now() - 5 * 60_000).toISOString();
    expect(formatRelativeActivityTime(fiveMinutesAgo)).toBe("5m ago");

    const twoHoursAgo = new Date(Date.now() - 2 * 60 * 60_000).toISOString();
    expect(formatRelativeActivityTime(twoHoursAgo)).toBe("2h ago");

    const yesterday = new Date(Date.now() - 25 * 60 * 60_000).toISOString();
    expect(formatRelativeActivityTime(yesterday)).toBe("Yesterday");

    const tenDaysAgo = new Date(Date.now() - 10 * 24 * 60 * 60_000).toISOString();
    expect(formatRelativeActivityTime(tenDaysAgo)).toBeTruthy();
  });
});
