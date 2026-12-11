import { readApiJson } from "./api-json";

type MePayload = {
  user?: {
    id?: string;
    name?: string;
    email?: string;
    platformRole?: string;
    isCustomer?: boolean;
  } | null;
  accountKind?: string;
  workspace?: { id?: string; name?: string; credits?: number; plan?: string } | null;
  features?: Record<string, boolean>;
  demoMode?: boolean;
};

const CACHE_KEY = "abbaly_me_v1";
const TTL_MS = 20_000;

let memory: { at: number; data: MePayload } | null = null;

export async function fetchMe(signal?: AbortSignal): Promise<MePayload> {
  const now = Date.now();
  if (memory && now - memory.at < TTL_MS) return memory.data;

  try {
    const raw = sessionStorage.getItem(CACHE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as { at: number; data: MePayload };
      if (now - parsed.at < TTL_MS) {
        memory = parsed;
        return parsed.data;
      }
    }
  } catch {
    /* ignore */
  }

  const data = await readApiJson<MePayload>(await fetch("/api/me", { signal }));
  memory = { at: now, data };
  try {
    sessionStorage.setItem(CACHE_KEY, JSON.stringify(memory));
  } catch {
    /* ignore */
  }
  return data;
}

export function clearMeCache() {
  memory = null;
  try {
    sessionStorage.removeItem(CACHE_KEY);
  } catch {
    /* ignore */
  }
}
