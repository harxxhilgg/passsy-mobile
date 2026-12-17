import { supabase } from "@/lib/supabase";
import type { SecurityActivity, SecurityActivityAction } from "@/stores/security-activity-store";

interface ApiHistoryPayload {
  id: string;
  recordId?: string;
  site: string;
  action: SecurityActivityAction;
  passwordLength?: number;
  timestamp: string;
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
    throw new Error("You must be signed in to access activity history.");
  }

  return { apiUrl, accessToken: session.access_token };
}

function mapApiActivity(item: ApiHistoryPayload): SecurityActivity {
  return {
    id: item.id,
    recordId: item.recordId ?? "",
    site: item.site,
    action: item.action,
    passwordLength: item.passwordLength ?? 0,
    timestamp: item.timestamp,
  };
}

export async function fetchHistoryActivities(): Promise<SecurityActivity[]> {
  const { apiUrl, accessToken } = await getApiContext();

  const response = await fetch(`${apiUrl}/api/ext/history`, {
    headers: {
      Authorization: `Bearer ${accessToken}`,
    },
  });

  const json = (await response.json().catch(() => ({}))) as {
    error?: string;
    activities?: ApiHistoryPayload[];
  };

  if (!response.ok) {
    throw new Error(json.error ?? `Failed to load history (HTTP ${response.status}).`);
  }

  return (json.activities ?? []).map(mapApiActivity);
}

export async function createHistoryActivity(input: {
  id?: string;
  recordId?: string;
  site: string;
  action: SecurityActivityAction;
  passwordLength?: number;
  timestamp?: string;
}): Promise<SecurityActivity> {
  const { apiUrl, accessToken } = await getApiContext();

  const response = await fetch(`${apiUrl}/api/ext/history`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${accessToken}`,
    },
    body: JSON.stringify(input),
  });

  const json = (await response.json().catch(() => ({}))) as {
    error?: string;
    activity?: ApiHistoryPayload;
  };

  if (!response.ok || !json.activity) {
    throw new Error(json.error ?? `Failed to save history entry (HTTP ${response.status}).`);
  }

  return mapApiActivity(json.activity);
}

export async function deleteHistoryActivity(id: string): Promise<void> {
  const { apiUrl, accessToken } = await getApiContext();

  const response = await fetch(`${apiUrl}/api/ext/history?id=${encodeURIComponent(id)}`, {
    method: "DELETE",
    headers: {
      Authorization: `Bearer ${accessToken}`,
    },
  });

  if (!response.ok) {
    const json = (await response.json().catch(() => ({}))) as { error?: string };
    throw new Error(json.error ?? `Failed to delete history entry (HTTP ${response.status}).`);
  }
}
