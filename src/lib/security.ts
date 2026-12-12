import { calcPasswordStrength } from "@/lib/password";
import type { VaultRecord } from "@/lib/vault";

/**
 * Computes an overall vault security score (0-100) from password strength
 * and uniqueness across all saved vault records.
 */
export function calculateVaultSecurityScore(records: VaultRecord[]): number {
  if (records.length === 0) {
    return 0;
  }

  let totalStrength = 0;
  const seenPasswords = new Set<string>();
  let duplicateCount = 0;

  for (const record of records) {
    if (record.password) {
      totalStrength += calcPasswordStrength(record.password);
      if (seenPasswords.has(record.password)) {
        duplicateCount += 1;
      } else {
        seenPasswords.add(record.password);
      }
    } else {
      const estimated = Math.min(100, Math.round((record.passwordLength / 16) * 85) + 15);
      totalStrength += estimated;
    }
  }

  const average = totalStrength / records.length;
  const reusePenalty = duplicateCount * 5;
  return Math.max(0, Math.min(100, Math.round(average - reusePenalty)));
}

/**
 * Formats an ISO timestamp into a compact relative label (e.g. "Just now", "2h ago", "Yesterday", "Mon").
 */
export function formatRelativeActivityTime(isoString: string): string {
  const date = new Date(isoString);
  const timestamp = date.getTime();
  if (Number.isNaN(timestamp)) {
    return "";
  }

  const diffMs = Math.max(0, Date.now() - timestamp);
  const diffMinutes = Math.floor(diffMs / 60_000);

  if (diffMinutes < 1) {
    return "Just now";
  }
  if (diffMinutes < 60) {
    return `${diffMinutes}m ago`;
  }

  const diffHours = Math.floor(diffMinutes / 60);
  if (diffHours < 24) {
    return `${diffHours}h ago`;
  }

  const diffDays = Math.floor(diffHours / 24);
  if (diffDays === 1) {
    return "Yesterday";
  }
  if (diffDays < 7) {
    return date.toLocaleDateString(undefined, { weekday: "short" });
  }

  return date.toLocaleDateString(undefined, { month: "short", day: "numeric" });
}
