/**
 * Synchronisation de l'historique « Mes exercices » avec le compte (auth-api).
 *
 * Avant, l'historique ne vivait que sur l'appareil (localStorage sur le site,
 * AsyncStorage dans l'appli) : le même compte ne voyait pas sur le PC les
 * exercices faits sur le téléphone. Maintenant :
 *
 * - la copie locale reste (affichage immédiat, et rien n'est perdu hors ligne) ;
 * - chaque changement est envoyé au serveur (après une courte pause, pour ne
 *   pas envoyer une requête par frappe) ; ce qui n'a pas pu partir est gardé
 *   dans une file locale et renvoyé plus tard ;
 * - au chargement, la liste du serveur remplace la copie locale (en gardant
 *   les changements encore dans la file) ;
 * - la première fois, l'historique local de l'appareil est envoyé au serveur
 *   (« import ») : rien de ce qui existait avant la mise à jour n'est perdu.
 *
 * Ce fichier est identique sur le site (src/lib/history-sync.ts) et dans
 * l'appli (lib/historySync.ts) : il ne dépend ni de React, ni du navigateur.
 */

export type SyncSession = { id: string; updatedAt: number };

export type HistoryTransport<S> = {
  list(): Promise<S[]>;
  /**
   * Facultatif : comme `list`, mais `data` absent = la liste `etag` déjà sur
   * l'appareil est la bonne (304). Le site n'en a pas besoin : le navigateur le fait seul.
   */
  listIfChanged?(etag: string | null): Promise<{ data?: S[]; etag: string | null }>;
  put(session: S): Promise<void>;
  remove(id: string): Promise<void>;
  importMany(sessions: S[]): Promise<S[]>;
};

export type KeyValueStore = {
  get(key: string): Promise<string | null> | string | null;
  set(key: string, value: string): Promise<void> | void;
  remove(key: string): Promise<void> | void;
};

type Op = { op: "put" | "delete"; seq: number };
export type Pending = Record<string, Op>;

export type HistorySyncOptions<S extends SyncSession> = {
  /** Clé de la copie locale (la même qu'avant : l'ancien historique en fait partie). */
  cacheKey: string;
  transport: HistoryTransport<S>;
  store: KeyValueStore;
  /** Valide une session lue (copie locale ou serveur) ; null = ignorée. */
  validate: (raw: unknown) => S | null;
  max?: number;
  debounceMs?: number;
  now?: () => number;
  timers?: {
    setTimeout: (fn: () => void, ms: number) => unknown;
    clearTimeout: (handle: unknown) => void;
  };
};

export const MAX_SESSIONS = 50;

/** Erreur que le serveur ne corrigera pas en réessayant (session refusée, route absente…). */
export function isPermanentError(e: unknown): boolean {
  const status = (e as { status?: unknown } | null)?.status;
  if (typeof status !== "number") return false;
  return status >= 400 && status < 500 && status !== 401 && status !== 408 && status !== 429;
}

/** Ce qui a changé entre deux états de la liste (ajouts/modifs → put, retraits → delete). */
export function diffSessions(
  before: ReadonlyMap<string, number>,
  after: readonly SyncSession[],
): Array<[string, "put" | "delete"]> {
  const out: Array<[string, "put" | "delete"]> = [];
  const seen = new Set<string>();
  for (const s of after) {
    seen.add(s.id);
    if (before.get(s.id) !== s.updatedAt) out.push([s.id, "put"]);
  }
  for (const id of before.keys()) if (!seen.has(id)) out.push([id, "delete"]);
  return out;
}

/** Liste du serveur + changements locaux pas encore partis. */
export function overlayPending<S extends SyncSession>(
  server: readonly S[],
  local: readonly S[],
  pending: Pending,
  max = MAX_SESSIONS,
): S[] {
  const byId = new Map<string, S>();
  for (const s of server) byId.set(s.id, s);
  for (const [id, { op }] of Object.entries(pending)) {
    if (op === "delete") {
      byId.delete(id);
      continue;
    }
    const mine = local.find((s) => s.id === id);
    if (!mine) continue;
    const theirs = byId.get(id);
    if (!theirs || mine.updatedAt >= theirs.updatedAt) byId.set(id, mine);
  }
  return [...byId.values()].sort((a, b) => b.updatedAt - a.updatedAt).slice(0, max);
}

function toMap(list: readonly SyncSession[]): Map<string, number> {
  return new Map(list.map((s) => [s.id, s.updatedAt]));
}

export class HistorySync<S extends SyncSession> {
  private readonly o: Required<Omit<HistorySyncOptions<S>, "timers">> & {
    timers: NonNullable<HistorySyncOptions<S>["timers"]>;
  };
  private known = new Map<string, number>();
  private current: S[] = [];
  private pending: Pending = {};
  private seq = 0;
  private timer: unknown = null;
  private flushing: Promise<void> | null = null;
  private flushAgain = false;
  private loaded: Promise<void> | null = null;
  /** La copie de l'appareil est lisible : on peut demander « as-tu plus récent ? ». */
  private hasCopy = false;
  private checkedAt: number | null = null;

  constructor(opts: HistorySyncOptions<S>) {
    this.o = {
      max: MAX_SESSIONS,
      debounceMs: 1500,
      now: () => Date.now(),
      ...opts,
      timers: opts.timers ?? {
        setTimeout: (fn, ms) => globalThis.setTimeout(fn, ms),
        clearTimeout: (h) => globalThis.clearTimeout(h as ReturnType<typeof setTimeout>),
      },
    };
  }

  private get pendingKey() {
    return `${this.o.cacheKey}:pending`;
  }
  private get migratedKey() {
    return `${this.o.cacheKey}:synced`;
  }

  private get etagKey() {
    return `${this.o.cacheKey}:etag`;
  }

  private parseList(raw: unknown): S[] {
    if (!Array.isArray(raw)) return [];
    const out: S[] = [];
    for (const item of raw) {
      const s = this.o.validate(item);
      if (s && !out.some((x) => x.id === s.id)) out.push(s);
    }
    return out.sort((a, b) => b.updatedAt - a.updatedAt).slice(0, this.o.max);
  }

  private async load(): Promise<void> {
    try {
      const raw = await this.o.store.get(this.o.cacheKey);
      this.current = raw ? this.parseList(JSON.parse(raw)) : [];
      this.hasCopy = !!raw;
    } catch {
      this.current = [];
    }
    try {
      const raw = await this.o.store.get(this.pendingKey);
      const p = raw ? (JSON.parse(raw) as unknown) : null;
      if (p && typeof p === "object") {
        for (const [id, v] of Object.entries(p as Record<string, unknown>)) {
          const op = (v as Op | null)?.op;
          if (op === "put" || op === "delete") this.pending[id] = { op, seq: ++this.seq };
        }
      }
    } catch {
      /* file abîmée : on repart de zéro */
    }
    this.known = toMap(this.current);
  }

  private ensureLoaded(): Promise<void> {
    if (!this.loaded) this.loaded = this.load();
    return this.loaded;
  }

  /** false si l'appareil n'a pas pu enregistrer. */
  private async writeLocal(): Promise<boolean> {
    try {
      await this.o.store.set(this.o.cacheKey, JSON.stringify(this.current));
      await this.o.store.set(this.pendingKey, JSON.stringify(this.pending));
      return true;
    } catch {
      return false; // stockage plein ou indisponible
    }
  }

  /** La copie locale (affichage immédiat, avant la réponse du serveur). */
  async readCache(): Promise<S[]> {
    await this.ensureLoaded();
    return this.current;
  }

  /**
   * À appeler à chaque changement de la liste affichée (ajout, mise à jour,
   * suppression). Enregistre la copie locale et prépare l'envoi au serveur.
   */
  async persist(list: readonly S[]): Promise<void> {
    await this.ensureLoaded();
    const next = list.slice(0, this.o.max);
    for (const [id, op] of diffSessions(this.known, next)) {
      this.pending[id] = { op, seq: ++this.seq };
    }
    this.known = toMap(next);
    this.current = [...next];
    await this.writeLocal();
    this.schedule();
  }

  private schedule(): void {
    if (this.timer !== null) this.o.timers.clearTimeout(this.timer);
    if (Object.keys(this.pending).length === 0) {
      this.timer = null;
      return;
    }
    this.timer = this.o.timers.setTimeout(() => {
      this.timer = null;
      void this.flush();
    }, this.o.debounceMs);
  }

  /** Envoie au serveur les changements en attente. Ne lève jamais. */
  flush(): Promise<void> {
    if (this.flushing) {
      this.flushAgain = true;
      return this.flushing;
    }
    this.flushing = (async () => {
      try {
        do {
          this.flushAgain = false;
          await this.ensureLoaded();
          const ok = await this.flushOnce();
          if (!ok) break;
        } while (this.flushAgain);
      } finally {
        this.flushing = null;
      }
    })();
    return this.flushing;
  }

  /** false si le réseau ou le serveur ne répond pas (on réessaiera plus tard). */
  private async flushOnce(): Promise<boolean> {
    const ops = Object.entries(this.pending);
    if (ops.length === 0) return true;
    for (const [id, { op, seq }] of ops) {
      try {
        const session = op === "put" ? this.current.find((s) => s.id === id) : undefined;
        if (op === "put" && session) await this.o.transport.put(session);
        else if (op === "delete") await this.o.transport.remove(id);
      } catch (e) {
        if (!isPermanentError(e)) {
          await this.writeLocal();
          return false;
        }
        // Refus définitif (session trop grosse, serveur pas encore à jour…) : on
        // n'insiste pas ; la copie locale la garde, l'import la renverra.
      }
      if (this.pending[id]?.seq === seq) delete this.pending[id];
    }
    await this.writeLocal();
    return true;
  }

  /**
   * Récupère la liste du compte (et, la première fois, y verse l'historique
   * local de l'appareil). Renvoie la liste à afficher, ou null s'il n'y a rien
   * de nouveau à afficher (hors ligne, ou vérifiée il y a moins de `maxAgeMs`).
   */
  async refresh(maxAgeMs = 0): Promise<S[] | null> {
    await this.ensureLoaded();
    await this.flush();
    if (this.checkedAt !== null) {
      const age = this.o.now() - this.checkedAt;
      if (age >= 0 && age < maxAgeMs) return null;
    }
    const { transport, store } = this.o;
    let server: S[] | null;
    let etag: string | null = null;
    try {
      const synced = await store.get(this.migratedKey);
      if (!synced && this.current.length > 0) {
        server = this.parseList(await transport.importMany(this.current));
      } else if (transport.listIfChanged) {
        const known = this.hasCopy ? await store.get(this.etagKey) : null;
        const res = await transport.listIfChanged(known);
        if (!res.data && !known) return null;
        server = res.data ? this.parseList(res.data) : null;
        etag = res.etag;
      } else {
        server = this.parseList(await transport.list());
      }
      await store.set(this.migratedKey, "1");
    } catch {
      return null;
    }
    this.checkedAt = this.o.now();
    // Rien de nouveau sur le compte : la copie de l'appareil est à jour.
    if (!server) return this.current;
    const merged = overlayPending(server, this.current, this.pending, this.o.max);
    this.current = merged;
    this.known = toMap(merged);
    await this.saveServerCopy(etag);
    this.schedule();
    return merged;
  }

  /**
   * L'etag n'est gardé qu'avec la liste qui lui correspond : sinon le serveur
   * répondrait « inchangé » à un appareil qui n'a pas la liste.
   */
  private async saveServerCopy(etag: string | null): Promise<void> {
    try {
      await this.o.store.remove(this.etagKey);
    } catch {
      return; // stockage indisponible
    }
    this.hasCopy = await this.writeLocal();
    if (!this.hasCopy || !etag) return;
    try {
      await this.o.store.set(this.etagKey, etag);
    } catch {
      /* la prochaine fois, liste complète */
    }
  }

  /** Oublie tout ce qui est local pour ce compte (après suppression du compte). */
  async clearLocal(): Promise<void> {
    if (this.timer !== null) this.o.timers.clearTimeout(this.timer);
    this.timer = null;
    this.pending = {};
    this.current = [];
    this.known = new Map();
    this.hasCopy = false;
    this.checkedAt = null;
    try {
      await this.o.store.remove(this.o.cacheKey);
      await this.o.store.remove(this.pendingKey);
      await this.o.store.remove(this.migratedKey);
      await this.o.store.remove(this.etagKey);
    } catch {
      /* rien à effacer */
    }
  }

  dispose(): void {
    if (this.timer !== null) this.o.timers.clearTimeout(this.timer);
    this.timer = null;
  }
}
