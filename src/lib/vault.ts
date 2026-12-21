import { supabase } from "@/lib/supabase";

let isHandlingUnauthorized = false;
let unauthorizedHandler: (() => Promise<void>) | null = null;

export function setUnauthorizedHandler(handler: (() => Promise<void>) | null): void {
  unauthorizedHandler = handler;
}

async function handleUnauthorizedResponse(response: Response): Promise<void> {
  if (response.status !== 401) return;

  if (!isHandlingUnauthorized) {
    isHandlingUnauthorized = true;
    try {
      await unauthorizedHandler?.();
    } catch {
      // Ignore sign-out errors during forced session expiry
    } finally {
      isHandlingUnauthorized = false;
    }
  }

  throw new Error("Session expired. Please sign in again.");
}

export interface VaultRecord {
  id: string;
  site: string;
  email?: string;
  username?: string;
  password?: string;
  passwordLength: number;
  isPinned: boolean;
  createdAt: string;
  updatedAt: string;
}

interface ApiRecordPayload {
  id: string;
  site: string;
  email?: string;
  username?: string;
  password?: string;
  isPinned?: boolean;
  createdAt?: string;
  updatedAt?: string;
}

const DEFAULT_DOT_COUNT = 10;

export function getCleanDomain(site: string): string {
  const trimmed = site.trim();
  if (!trimmed) return "";

  try {
    const url =
      trimmed.startsWith("http://") || trimmed.startsWith("https://")
        ? new URL(trimmed)
        : new URL(`https://${trimmed}`);
    return url.hostname;
  } catch {
    return trimmed
      .replace(/^https?:\/\//i, "")
      .split("/")[0]
      .split(":")[0];
  }
}

export function isValidFaviconDomain(domain: string): boolean {
  return domain.includes(".") && !/^\d+\.\d+\.\d+\.\d+$/.test(domain);
}

export function getFaviconUrl(domain: string): string {
  return `https://www.google.com/s2/favicons?domain=${encodeURIComponent(domain)}&sz=64`;
}

export interface VaultSiteGroup {
  key: string;
  site: string;
  records: VaultRecord[];
}

export interface GroupedVaultRecords {
  pinned: VaultRecord[];
  siteGroups: VaultSiteGroup[];
}

/**
 * Splits pinned records into a separate list and groups unpinned records by normalized site domain.
 */
export function groupVaultRecords(records: VaultRecord[]): GroupedVaultRecords {
  const pinned: VaultRecord[] = [];
  const groupMap = new Map<string, VaultSiteGroup>();

  for (const record of records) {
    if (record.isPinned) {
      pinned.push(record);
      continue;
    }

    const cleanDomain = getCleanDomain(record.site).toLowerCase();
    const key = cleanDomain || record.site.trim().toLowerCase() || record.id;
    const existing = groupMap.get(key);

    if (existing) {
      existing.records.push(record);
    } else {
      groupMap.set(key, {
        key,
        site: cleanDomain || record.site.trim() || record.site,
        records: [record],
      });
    }
  }

  return {
    pinned,
    siteGroups: Array.from(groupMap.values()),
  };
}

export function sortVaultRecords(records: VaultRecord[]): VaultRecord[] {
  return [...records].sort((a, b) => {
    if (a.isPinned !== b.isPinned) {
      return a.isPinned ? -1 : 1;
    }
    return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
  });
}

function mapApiRecord(record: ApiRecordPayload, fallbackLength = DEFAULT_DOT_COUNT): VaultRecord {
  return {
    id: record.id,
    site: record.site,
    email: record.email,
    username: record.username,
    password: record.password,
    passwordLength: record.password?.length ?? fallbackLength,
    isPinned: record.isPinned ?? false,
    createdAt: record.createdAt ?? new Date().toISOString(),
    updatedAt: record.updatedAt ?? new Date().toISOString(),
  };
}

async function getApiContext() {
  const apiUrl = process.env.EXPO_PUBLIC_API_URL?.replace(/\/$/, "");
  if (!apiUrl) {
    throw new Error(
      "EXPO_PUBLIC_API_URL is not configured. Add your Passsy backend URL to .env.local.",
    );
  }

  const {
    data: { session },
  } = await supabase.auth.getSession();

  if (!session?.access_token) {
    throw new Error("You must be signed in to access your vault.");
  }

  return { apiUrl, accessToken: session.access_token };
}

export async function fetchVaultRecords(_userId?: string): Promise<VaultRecord[]> {
  const { apiUrl, accessToken } = await getApiContext();

  const response = await fetch(`${apiUrl}/api/ext/passwords`, {
    headers: {
      Authorization: `Bearer ${accessToken}`,
    },
  });

  await handleUnauthorizedResponse(response);

  const json = (await response.json().catch(() => ({}))) as {
    error?: string;
    records?: ApiRecordPayload[];
  };

  await handleUnauthorizedResponse(response);

  if (!response.ok) {
    throw new Error(json.error ?? `Failed to load vault (HTTP ${response.status}).`);
  }

  if (!Array.isArray(json.records)) {
    throw new Error("Unexpected response from vault server.");
  }

  return sortVaultRecords(json.records.map((r) => mapApiRecord(r)));
}

export interface SaveVaultRecordInput {
  site: string;
  email: string;
  username?: string;
  password: string;
}

export async function saveVaultRecord(input: SaveVaultRecordInput): Promise<VaultRecord> {
  const { apiUrl, accessToken } = await getApiContext();

  const response = await fetch(`${apiUrl}/api/ext/passwords`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${accessToken}`,
    },
    body: JSON.stringify({
      site: input.site.trim(),
      email: input.email.trim(),
      username: input.username?.trim() ?? "",
      password: input.password,
    }),
  });

  await handleUnauthorizedResponse(response);

  const json = (await response.json().catch(() => ({}))) as {
    error?: string;
    record?: ApiRecordPayload;
  };

  if (!response.ok || !json.record) {
    throw new Error(json.error ?? "Failed to save password.");
  }

  return mapApiRecord(json.record, input.password.length);
}

export interface UpdateVaultRecordInput {
  id: string;
  site: string;
  email: string;
  username?: string;
  password: string;
}

export async function updateVaultRecord(input: UpdateVaultRecordInput): Promise<VaultRecord> {
  const { apiUrl, accessToken } = await getApiContext();

  const response = await fetch(`${apiUrl}/api/ext/passwords`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${accessToken}`,
    },
    body: JSON.stringify({
      id: input.id,
      site: input.site.trim(),
      email: input.email.trim(),
      username: input.username?.trim() ?? "",
      password: input.password,
    }),
  });

  await handleUnauthorizedResponse(response);

  const json = (await response.json().catch(() => ({}))) as {
    error?: string;
    record?: ApiRecordPayload;
  };

  if (!response.ok || !json.record) {
    throw new Error(json.error ?? "Failed to update password.");
  }

  return mapApiRecord(json.record, input.password.length);
}

export async function togglePinVaultRecord(id: string, isPinned: boolean): Promise<VaultRecord> {
  const { apiUrl, accessToken } = await getApiContext();

  const response = await fetch(`${apiUrl}/api/ext/passwords`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${accessToken}`,
    },
    body: JSON.stringify({ id, isPinned }),
  });

  await handleUnauthorizedResponse(response);

  const json = (await response.json().catch(() => ({}))) as {
    error?: string;
    record?: ApiRecordPayload;
  };

  if (!response.ok || !json.record) {
    throw new Error(json.error ?? "Failed to update pin state.");
  }

  return mapApiRecord(json.record);
}

export async function deleteVaultRecord(id: string): Promise<void> {
  const { apiUrl, accessToken } = await getApiContext();

  const response = await fetch(`${apiUrl}/api/ext/passwords?id=${encodeURIComponent(id)}`, {
    method: "DELETE",
    headers: {
      Authorization: `Bearer ${accessToken}`,
    },
  });

  await handleUnauthorizedResponse(response);

  if (!response.ok) {
    const json = (await response.json().catch(() => ({}))) as { error?: string };
    throw new Error(json.error ?? "Failed to delete password.");
  }
}
