/**
 * Cache local des listes publiques (annales) sur le téléphone de l'élève
 * (sans React ni réseau, testé par lib/cacheLocal.test.ts).
 *
 *  - moins de 5 minutes : la copie, sans aucun appel ;
 *  - ensuite : la copie tout de suite, puis une question au serveur (« as-tu
 *    plus récent ? »). S'il répond 304, rien n'est retéléchargé ;
 *  - sans réseau : la copie, quel que soit son âge.
 *
 * Le total est limité : sur Android, AsyncStorage refuse d'écrire au-delà de
 * 6 Mo, historique des exercices compris. Les listes les moins lues partent.
 *
 * Seulement pour des données publiques : la copie n'est pas liée à un compte.
 */
export type Store = {
  getItem(key: string): Promise<string | null>;
  setItem(key: string, value: string): Promise<unknown>;
  removeItem(key: string): Promise<unknown>;
};

/** Réponse du serveur ; `data` absent = inchangé (304). */
export type Fetched<T> = { data?: T; etag: string | null };

type Entry = { path: string; etag: string | null; checked: number; used: number; size: number };

const PREFIX = "bacup.cache.v1:";
const INDEX = "bacup.cache.v1";

export const FRESH_MS = 5 * 60 * 1000;
export const MAX_CHARS = 1_500_000;

export function createLocalCache(opts: {
  store: Store;
  fetcher: (path: string, etag: string | null) => Promise<Fetched<unknown>>;
  now?: () => number;
  freshMs?: number;
  maxChars?: number;
}) {
  const { store, fetcher, now = Date.now, freshMs = FRESH_MS, maxChars = MAX_CHARS } = opts;
  let entries: Promise<Map<string, Entry>> | null = null;

  async function readIndex(): Promise<Map<string, Entry>> {
    try {
      const list = JSON.parse((await store.getItem(INDEX)) ?? "[]") as Entry[];
      return new Map(list.map((e) => [e.path, e]));
    } catch {
      return new Map();
    }
  }
  const index = () => (entries ??= readIndex());

  async function saveIndex(map: Map<string, Entry>) {
    await store.setItem(INDEX, JSON.stringify([...map.values()]));
  }

  async function keep(path: string, data: unknown, etag: string | null) {
    try {
      const map = await index();
      const text = JSON.stringify(data);
      if (text.length > maxChars) return;
      map.set(path, { path, etag, checked: now(), used: now(), size: text.length });
      let total = 0;
      for (const e of [...map.values()].sort((a, b) => b.used - a.used)) {
        total += e.size;
        if (total > maxChars) {
          map.delete(e.path);
          await store.removeItem(PREFIX + e.path);
        }
      }
      await store.setItem(PREFIX + path, text);
      await saveIndex(map);
    } catch {
      // Stockage plein : l'élève voit quand même la réponse, elle n'est pas gardée.
    }
  }

  async function read(path: string): Promise<{ entry: Entry; data: unknown } | null> {
    try {
      const entry = (await index()).get(path);
      const text = entry ? await store.getItem(PREFIX + path) : null;
      return entry && text ? { entry, data: JSON.parse(text) } : null;
    } catch {
      return null;
    }
  }

  /**
   * Donne la copie locale à `show`, puis la version du serveur si elle est
   * différente. Rejette seulement s'il n'y a rien à montrer.
   * `opts.freshMs` : pour cette lecture, âge en dessous duquel la copie suffit
   * sans demander au serveur (la liste des vidéos demande plus souvent).
   */
  return async function load<T>(path: string, show: (data: T) => void, opts?: { freshMs?: number }): Promise<void> {
    const fresh = opts?.freshMs ?? freshMs;
    const local = await read(path);
    if (local) {
      show(local.data as T);
      local.entry.used = now();
      const age = now() - local.entry.checked;
      if (age >= 0 && age < fresh) return;
    }
    let res: Fetched<unknown>;
    try {
      res = await fetcher(path, local?.entry.etag ?? null);
    } catch (e) {
      if (local) return;
      throw e;
    }
    if (res.data === undefined) {
      if (!local) throw new Error("Réponse vide du serveur.");
      local.entry.checked = now();
      await saveIndex(await index()).catch(() => undefined);
      return;
    }
    show(res.data as T);
    await keep(path, res.data, res.etag);
  };
}
