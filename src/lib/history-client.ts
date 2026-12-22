/**
 * Côté navigateur : branche la synchronisation de l'historique (history-sync.ts)
 * sur localStorage et sur les routes /api/history du site.
 */

import { HistorySync, type KeyValueStore, type SyncSession } from "@/lib/history-sync";

class HttpError extends Error {
  constructor(
    message: string,
    public status: number,
  ) {
    super(message);
  }
}

async function call<T>(path: string, init?: RequestInit): Promise<T> {
  let res: Response;
  try {
    res = await fetch(path, {
      ...init,
      credentials: "same-origin",
      // Lecture : la copie gardée par le navigateur sert si le serveur répond
      // « inchangé » (304). Écriture : jamais de cache.
      cache: init?.method ? "no-store" : "no-cache",
      headers: { Accept: "application/json", ...(init?.body ? { "Content-Type": "application/json" } : {}) },
    });
  } catch (e) {
    throw new HttpError(e instanceof Error ? e.message : "Erreur réseau", 0);
  }
  const text = await res.text();
  let body: unknown = null;
  try {
    body = text ? JSON.parse(text) : null;
  } catch {
    body = text;
  }
  if (!res.ok) {
    const msg = (body as { error?: string } | null)?.error ?? `HTTP ${res.status}`;
    throw new HttpError(msg, res.status);
  }
  return body as T;
}

const localStore: KeyValueStore = {
  get: (k) => (typeof window === "undefined" ? null : window.localStorage.getItem(k)),
  set: (k, v) => {
    if (typeof window !== "undefined") window.localStorage.setItem(k, v);
  },
  remove: (k) => {
    if (typeof window !== "undefined") window.localStorage.removeItem(k);
  },
};

export function createWebHistorySync<S extends SyncSession>(
  cacheKey: string,
  validate: (raw: unknown) => S | null,
): HistorySync<S> {
  return new HistorySync<S>({
    cacheKey,
    store: localStore,
    validate,
    transport: {
      list: async () => (await call<{ sessions: S[] }>("/api/history")).sessions,
      importMany: async (sessions) =>
        (await call<{ sessions: S[] }>("/api/history", { method: "POST", body: JSON.stringify({ sessions }) })).sessions,
      put: async (s) => {
        await call(`/api/history/${encodeURIComponent(s.id)}`, { method: "PUT", body: JSON.stringify(s) });
      },
      remove: async (id) => {
        await call(`/api/history/${encodeURIComponent(id)}`, { method: "DELETE" });
      },
    },
  });
}
