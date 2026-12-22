// Tests de `historySync.ts` : l'historique « Mes exercices » partagé entre
// le téléphone et le PC. Même fichier de tests que le site
// (src/lib/history-sync.test.ts), avec un harnais inline (bun / node).
//
//   bun run lib/historySync.test.ts     (ou: npm test)

import { HistorySync, diffSessions, overlayPending, isPermanentError } from "./historySync";

const tests: Array<[string, () => Promise<void> | void]> = [];
function test(name: string, fn: () => Promise<void> | void): void {
  tests.push([name, fn]);
}
const show = (v: unknown) => JSON.stringify(v);
const assert = {
  equal(a: unknown, b: unknown, msg = ""): void {
    if (a !== b) throw new Error(`${msg} attendu ${show(b)}, obtenu ${show(a)}`);
  },
  deepEqual(a: unknown, b: unknown, msg = ""): void {
    if (show(a) !== show(b)) throw new Error(`${msg} attendu ${show(b)}, obtenu ${show(a)}`);
  },
  ok(v: unknown, msg = ""): void {
    if (!v) throw new Error(msg || "valeur fausse");
  },
};
const structuredClone = <T,>(v: T): T => JSON.parse(JSON.stringify(v)) as T;

type S = { id: string; updatedAt: number; createdAt: number; exercise: string; groups: unknown[] };

const sess = (id: string, updatedAt: number, exercise = id): S => ({
  id,
  updatedAt,
  createdAt: 1,
  exercise,
  groups: [{ focusKey: "__all__", hints: [] }],
});

const validate = (raw: unknown): S | null => {
  const o = raw as Partial<S> | null;
  if (!o || typeof o.id !== "string" || typeof o.exercise !== "string" || !Array.isArray(o.groups)) return null;
  return { ...(o as S), updatedAt: typeof o.updatedAt === "number" ? o.updatedAt : 0 };
};

/** Faux serveur auth-api : mêmes règles (la plus récente gagne, pas de retour après suppression). */
class FakeServer {
  rows = new Map<number, Map<string, { s: S | null; deleted: boolean }>>();
  online = true;
  calls: string[] = [];
  private user(u: number) {
    if (!this.rows.has(u)) this.rows.set(u, new Map());
    return this.rows.get(u)!;
  }
  private check() {
    if (!this.online) throw Object.assign(new Error("Erreur réseau"), { status: 0 });
  }
  store(u: number, s: S): boolean {
    const r = this.user(u).get(s.id);
    if (r && (r.deleted || (r.s && r.s.updatedAt > s.updatedAt))) return false;
    this.user(u).set(s.id, { s, deleted: false });
    return true;
  }
  list(u: number): S[] {
    return [...this.user(u).values()]
      .filter((r) => !r.deleted && r.s)
      .map((r) => r.s!)
      .sort((a, b) => b.updatedAt - a.updatedAt)
      .slice(0, 50);
  }
  transport(u: number) {
    return {
      list: async () => (this.check(), this.calls.push("list"), structuredClone(this.list(u))),
      put: async (s: S) => {
        this.check();
        this.calls.push(`put:${s.id}`);
        if (s.exercise === "TROP GROS") throw Object.assign(new Error("Session trop volumineuse."), { status: 422 });
        this.store(u, structuredClone(s));
      },
      remove: async (id: string) => {
        this.check();
        this.calls.push(`delete:${id}`);
        this.user(u).set(id, { s: null, deleted: true });
      },
      importMany: async (list: S[]) => {
        this.check();
        this.calls.push(`import:${list.map((s) => s.id).join(",")}`);
        for (const s of list) this.store(u, structuredClone(s));
        return structuredClone(this.list(u));
      },
    };
  }
}

/** localStorage d'un appareil. */
const device = () => {
  const m = new Map<string, string>();
  return {
    m,
    get: (k: string) => m.get(k) ?? null,
    set: (k: string, v: string) => void m.set(k, v),
    remove: (k: string) => void m.delete(k),
  };
};

/** Minuteries manuelles : rien ne part tant qu'on n'appelle pas flush(). */
const noTimers = { setTimeout: () => 0, clearTimeout: () => {} };

const KEY = "debloquemoi_sessions_v1:42";
const make = (server: FakeServer, store: ReturnType<typeof device>, user = 42) =>
  new HistorySync<S>({ cacheKey: KEY, transport: server.transport(user), store, validate, timers: noTimers });

test("le PC voit l'exercice fait sur le téléphone", async () => {
  const server = new FakeServer();
  const phone = make(server, device());
  const pc = make(server, device());
  await phone.readCache();
  assert.deepEqual(await phone.refresh(), []);
  await phone.persist([sess("a", 10, "Soit f(x) = e^x")]);
  await phone.flush();

  assert.deepEqual(await pc.readCache(), []);
  const onPc = await pc.refresh();
  assert.equal(onPc?.length, 1);
  assert.equal(onPc?.[0].exercise, "Soit f(x) = e^x");
});

test("première connexion après la mise à jour : l'ancien historique local est envoyé", async () => {
  const server = new FakeServer();
  const phoneStore = device();
  phoneStore.set(KEY, JSON.stringify([sess("old1", 5), sess("old2", 3), { pasValide: true }]));
  const pcStore = device();
  pcStore.set(KEY, JSON.stringify([sess("pc1", 7)]));

  const phone = make(server, phoneStore);
  assert.equal((await phone.readCache()).length, 2);
  const afterPhone = await phone.refresh();
  assert.deepEqual(afterPhone?.map((s) => s.id), ["old1", "old2"]);

  const pc = make(server, pcStore);
  await pc.readCache();
  const afterPc = await pc.refresh();
  assert.deepEqual(afterPc?.map((s) => s.id), ["pc1", "old1", "old2"]);
  assert.ok(server.calls.includes("import:pc1"));

  // Deuxième ouverture : plus d'import, simple lecture.
  server.calls = [];
  const phone2 = make(server, phoneStore);
  await phone2.readCache();
  assert.deepEqual((await phone2.refresh())?.map((s) => s.id), ["pc1", "old1", "old2"]);
  assert.deepEqual(server.calls, ["list"]);
});

test("charger la copie locale n'envoie rien", async () => {
  const server = new FakeServer();
  const store = device();
  store.set(KEY, JSON.stringify([sess("a", 1)]));
  store.set(`${KEY}:synced`, "1");
  const h = make(server, store);
  const cached = await h.readCache();
  await h.persist(cached);
  await h.flush();
  assert.deepEqual(server.calls, []);
});

test("une suppression part sur tous les appareils et ne revient pas", async () => {
  const server = new FakeServer();
  const phoneStore = device();
  const phone = make(server, phoneStore);
  const pc = make(server, device());
  await phone.readCache();
  await phone.refresh();
  await phone.persist([sess("a", 10), sess("b", 9)]);
  await phone.flush();
  await pc.readCache();
  const list = (await pc.refresh())!;
  await pc.persist(list.filter((s) => s.id !== "b"));
  await pc.flush();

  assert.deepEqual((await phone.refresh())?.map((s) => s.id), ["a"]);
  // Un vieux téléphone qui renverrait « b » ne le fait pas revenir.
  await server.transport(42).put(sess("b", 99));
  assert.deepEqual(server.list(42).map((s) => s.id), ["a"]);
});

test("hors ligne : rien n'est perdu, tout part au retour du réseau", async () => {
  const server = new FakeServer();
  const store = device();
  const h = make(server, store);
  await h.readCache();
  await h.refresh();
  server.online = false;
  await h.persist([sess("a", 10)]);
  await h.flush();
  assert.equal(await h.refresh(), null, "hors ligne : on garde l'affichage local");
  assert.deepEqual(JSON.parse(store.get(KEY)!).map((s: S) => s.id), ["a"]);
  assert.equal(JSON.parse(store.get(`${KEY}:pending`)!).a.op, "put");

  // L'appli est fermée puis rouverte, le réseau revient.
  server.online = true;
  const again = make(server, store);
  await again.readCache();
  assert.deepEqual((await again.refresh())?.map((s) => s.id), ["a"]);
  assert.deepEqual(server.list(42).map((s) => s.id), ["a"]);
  assert.deepEqual(JSON.parse(store.get(`${KEY}:pending`)!), {});
});

test("une modification faite pendant le chargement n'est pas écrasée", async () => {
  const server = new FakeServer();
  server.store(42, sess("a", 5, "serveur"));
  const store = device();
  store.set(`${KEY}:synced`, "1");
  const h = make(server, store);
  await h.readCache();
  server.online = false;
  await h.persist([sess("a", 8, "modifié ici")]);
  await h.flush();
  server.online = true;
  // Le serveur a encore l'ancienne version ; la nouvelle part au flush du refresh.
  const list = await h.refresh();
  assert.equal(list?.[0].exercise, "modifié ici");
  assert.equal(server.list(42)[0].exercise, "modifié ici");
});

test("le plus récent gagne entre deux appareils", async () => {
  const server = new FakeServer();
  const a = make(server, device());
  const b = make(server, device());
  await a.readCache();
  await a.refresh();
  await b.readCache();
  await b.refresh();
  await a.persist([sess("x", 20, "A récent")]);
  await b.persist([sess("x", 10, "B ancien")]);
  await a.flush();
  await b.flush();
  assert.equal((await b.refresh())?.[0].exercise, "A récent");
});

test("une session refusée par le serveur ne bloque pas les autres", async () => {
  const server = new FakeServer();
  const h = make(server, device());
  await h.readCache();
  await h.refresh();
  await h.persist([sess("ok", 2), sess("big", 3, "TROP GROS")]);
  await h.flush();
  assert.deepEqual(server.list(42).map((s) => s.id), ["ok"]);
  assert.deepEqual((await h.refresh())?.map((s) => s.id), ["ok"]);
});

test("serveur pas encore mis à jour (404) : l'import se fera plus tard", async () => {
  const server = new FakeServer();
  const store = device();
  store.set(KEY, JSON.stringify([sess("a", 1)]));
  const t = server.transport(42);
  const missing = Object.assign(new Error("Not Found"), { status: 404 });
  const h = new HistorySync<S>({
    cacheKey: KEY,
    store,
    validate,
    timers: noTimers,
    transport: { ...t, list: async () => { throw missing; }, importMany: async () => { throw missing; } },
  });
  await h.readCache();
  assert.equal(await h.refresh(), null);
  assert.equal(store.get(`${KEY}:synced`), null);
  // Une fois auth-api déployée, l'import passe.
  const h2 = make(server, store);
  await h2.readCache();
  assert.deepEqual((await h2.refresh())?.map((s) => s.id), ["a"]);
});

test("les comptes ne se mélangent pas sur un même appareil", async () => {
  const server = new FakeServer();
  const store = device();
  const u1 = new HistorySync<S>({ cacheKey: "k:1", transport: server.transport(1), store, validate, timers: noTimers });
  const u2 = new HistorySync<S>({ cacheKey: "k:2", transport: server.transport(2), store, validate, timers: noTimers });
  await u1.readCache();
  await u1.refresh();
  await u1.persist([sess("a", 1)]);
  await u1.flush();
  await u2.readCache();
  assert.deepEqual(await u2.refresh(), []);
});

test("clearLocal efface la copie, la file et le repère d'import", async () => {
  const server = new FakeServer();
  const store = device();
  const h = make(server, store);
  await h.readCache();
  await h.refresh();
  await h.persist([sess("a", 1)]);
  await h.clearLocal();
  assert.equal(store.m.size, 0);
});

test("envoi groupé après une pause (pas une requête par frappe)", async () => {
  const server = new FakeServer();
  const queued: Array<() => void> = [];
  const h = new HistorySync<S>({
    cacheKey: KEY,
    transport: server.transport(42),
    store: device(),
    validate,
    timers: { setTimeout: (fn) => (queued.push(fn), queued.length), clearTimeout: (n) => { queued[(n as number) - 1] = () => {}; } },
  });
  await h.readCache();
  await h.refresh();
  await h.persist([sess("a", 1, "S")]);
  await h.persist([sess("a", 2, "So")]);
  await h.persist([sess("a", 3, "Soi")]);
  for (const fn of queued) fn();
  await h.flush();
  assert.deepEqual(server.calls.filter((c) => c.startsWith("put")), ["put:a"]);
  assert.equal(server.list(42)[0].exercise, "Soi");
});

/** Serveur récent : liste avec etag, 304 si rien n'a changé. */
function etagTransport(server: FakeServer, log: string[], user = 42) {
  const etagOf = () => show(server.list(user));
  return {
    ...server.transport(user),
    listIfChanged: async (etag: string | null) => {
      const list = await server.transport(user).list();
      const now = etagOf();
      log.push(etag === now ? "304" : "200");
      return etag === now ? { etag } : { data: list, etag: now };
    },
  };
}

test("historique inchangé : rien n'est retéléchargé, même après réouverture", async () => {
  const server = new FakeServer();
  server.store(42, sess("a", 1));
  const log: string[] = [];
  const store = device();
  const open = () =>
    new HistorySync<S>({ cacheKey: KEY, transport: etagTransport(server, log), store, validate, timers: noTimers });
  const h = open();
  await h.refresh();
  assert.deepEqual((await h.refresh())?.map((s) => s.id), ["a"]);
  assert.deepEqual((await open().refresh())?.map((s) => s.id), ["a"]);
  assert.deepEqual(log, ["200", "304", "304"]);
  // Fait sur le PC : la nouvelle liste arrive.
  server.store(42, sess("b", 2));
  const again = open();
  assert.deepEqual((await again.refresh())?.map((s) => s.id), ["b", "a"]);
  // Fait ici : envoyé, rien n'est perdu.
  await again.persist([sess("c", 3), sess("b", 2), sess("a", 1)]);
  assert.deepEqual((await again.refresh())?.map((s) => s.id), ["c", "b", "a"]);
  assert.deepEqual((await open().refresh())?.map((s) => s.id), ["c", "b", "a"]);
  assert.deepEqual(log.slice(3), ["200", "200", "304"]);
});

test("copie locale perdue ou stockage plein : la liste complète est redemandée", async () => {
  const server = new FakeServer();
  server.store(42, sess("a", 1));
  const log: string[] = [];
  const store = device();
  const open = (st: ReturnType<typeof device>) =>
    new HistorySync<S>({ cacheKey: KEY, transport: etagTransport(server, log), store: st, validate, timers: noTimers });
  await open(store).refresh();
  store.m.delete(KEY);
  assert.deepEqual((await open(store).refresh())?.map((s) => s.id), ["a"]);
  store.m.set(KEY, "{abîmé");
  assert.deepEqual((await open(store).refresh())?.map((s) => s.id), ["a"]);
  const full = { ...device(), set: (k: string): undefined => { if (k === KEY) throw new Error("plein"); return undefined; } };
  await open(full).refresh();
  assert.deepEqual((await open(full).refresh())?.map((s) => s.id), ["a"]);
  assert.ok(!log.includes("304"), "jamais « inchangé » sans copie");
});

test("vérifié à l'instant : pas de nouvel appel, sauf si on le demande", async () => {
  const server = new FakeServer();
  let now = 1000;
  const h = new HistorySync<S>({ cacheKey: KEY, transport: server.transport(42), store: device(), validate, timers: noTimers, now: () => now });
  await h.refresh(20_000);
  now += 5_000;
  assert.equal(await h.refresh(20_000), null);
  assert.deepEqual(server.calls, ["list"]);
  now += 20_000;
  await h.refresh(20_000);
  await h.refresh();
  assert.deepEqual(server.calls, ["list", "list", "list"]);
});

test("diffSessions / overlayPending / isPermanentError", () => {
  const before = new Map([["a", 1], ["b", 2]]);
  assert.deepEqual(diffSessions(before, [sess("a", 1), sess("b", 3), sess("c", 1)]), [["b", "put"], ["c", "put"]]);
  assert.deepEqual(diffSessions(before, [sess("a", 1)]), [["b", "delete"]]);
  const merged = overlayPending([sess("a", 5), sess("b", 4)], [sess("a", 9, "local"), sess("c", 1)], {
    a: { op: "put", seq: 1 },
    b: { op: "delete", seq: 2 },
    c: { op: "put", seq: 3 },
  });
  assert.deepEqual(merged.map((s) => `${s.id}:${s.exercise}`), ["a:local", "c:c"]);
  assert.equal(isPermanentError({ status: 422 }), true);
  assert.equal(isPermanentError({ status: 401 }), false);
  assert.equal(isPermanentError({ status: 0 }), false);
  assert.equal(isPermanentError(new Error("x")), false);
});

// ─── Bilan ─────────────────────────────────────────────────────────────────
void (async () => {
  let passed = 0;
  const failures: string[] = [];
  for (const [name, fn] of tests) {
    try {
      await fn();
      passed++;
    } catch (e) {
      failures.push(name);
      console.error(`✗ ${name}\n  ${e instanceof Error ? e.message : String(e)}`);
    }
  }
  console.log(`\n${passed} passés, ${failures.length} échoués`);
  if (failures.length > 0) throw new Error(`${failures.length} test(s) en échec`);
})();
