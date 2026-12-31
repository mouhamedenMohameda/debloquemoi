// Tests de `cacheLocal.ts` : listes d'annales gardées sur le téléphone.
//
//   bun run lib/cacheLocal.test.ts     (ou: npm test)

import { createLocalCache, type Fetched, type Store } from "./cacheLocal";

let failed = 0;
function eq(label: string, got: unknown, want: unknown): void {
  const [g, w] = [JSON.stringify(got), JSON.stringify(want)];
  if (g !== w) {
    failed++;
    console.error(`✗ ${label}\n    attendu ${w}\n    obtenu  ${g}`);
  } else console.log(`✓ ${label}`);
}

function memoryStore(): Store & { m: Map<string, string>; full: boolean } {
  const m = new Map<string, string>();
  return {
    m,
    full: false,
    getItem: async (k) => m.get(k) ?? null,
    async setItem(k, v) {
      if (this.full) throw new Error("plein");
      m.set(k, v);
    },
    removeItem: async (k) => m.delete(k),
  };
}

function setup(maxChars?: number) {
  const store = memoryStore();
  const s = { t: 0, calls: [] as (string | null)[], answer: (() => ({ etag: null })) as () => Fetched<unknown> };
  const make = () =>
    createLocalCache({
      store, now: () => s.t, freshMs: 100, maxChars,
      fetcher: async (_p, etag) => {
        s.calls.push(etag);
        return s.answer();
      },
    });
  let load = make();
  const see = async (path = "/a", freshMs?: number) => {
    const shown: unknown[] = [];
    await load(path, (d) => shown.push(d), freshMs === undefined ? undefined : { freshMs });
    return shown;
  };
  return { store, s, see, restart: () => (load = make()) };
}
const offline = () => {
  throw new Error("hors ligne");
};

{
  const { s, see, restart } = setup();
  s.answer = () => ({ data: { v: 1 }, etag: "e1" });
  eq("première fois : téléchargé", await see(), [{ v: 1 }]);
  s.t = 99;
  eq("moins de 5 minutes : la copie", await see(), [{ v: 1 }]);
  eq("… sans aucun appel", s.calls.length, 1);
  restart();
  s.t = 200;
  s.answer = () => ({ etag: "e1" });
  eq("appli relancée, inchangé : la copie seule", await see(), [{ v: 1 }]);
  eq("… la version gardée est envoyée au serveur", s.calls, [null, "e1"]);
  await see();
  eq("… puis de nouveau 5 minutes sans appel", s.calls.length, 2);
  s.t = 400;
  s.answer = () => ({ data: { v: 2 }, etag: "e2" });
  eq("changé : la copie puis la nouvelle", await see(), [{ v: 1 }, { v: 2 }]);
  s.t = 9_999_999;
  s.answer = offline;
  eq("hors ligne : la copie, même ancienne", await see(), [{ v: 2 }]);
  eq("hors ligne sans copie : erreur", await see("/b").catch((e: Error) => e.message), "hors ligne");
}
{
  const { store, s, see } = setup(100);
  s.answer = () => ({ data: "x".repeat(38), etag: null }); // 40 caractères
  for (const p of ["/a", "/b"]) {
    s.t++;
    await see(p);
  }
  s.t++;
  await see("/a"); // relue : la plus récente
  s.t++;
  await see("/c");
  eq("place limitée : la moins lue part", [...store.m.keys()].sort(), ["bacup.cache.v1", "bacup.cache.v1:/a", "bacup.cache.v1:/c"]);
}
{
  const { store, s, see } = setup();
  store.full = true;
  s.answer = () => ({ data: 1, etag: null });
  eq("stockage plein : la réponse s'affiche quand même", await see(), [1]);
}
{
  const { store, s, see } = setup();
  store.m.set("bacup.cache.v1", "{abîmé");
  s.answer = () => ({ data: 1, etag: null });
  eq("index abîmé : on repart de zéro", await see(), [1]);
}
{
  // La liste des vidéos : sa propre fraîcheur, plus courte que celle des annales.
  const { s, see } = setup();
  s.answer = () => ({ data: { n: 4 }, etag: "e4" });
  await see("/api/videos", 30);
  s.t = 50; // 50 > 30 mais < 100 (fraîcheur par défaut)
  s.answer = () => ({ data: { n: 6 }, etag: "e6" });
  eq("fraîcheur courte : le serveur est redemandé", await see("/api/videos", 30), [{ n: 4 }, { n: 6 }]);
  s.t = 60;
  eq("… sans redemander avant 30", await see("/api/videos", 30), [{ n: 6 }]);
  eq("… et la fraîcheur par défaut reste 100", await see("/api/videos"), [{ n: 6 }]);
  eq("… appels au serveur", s.calls, [null, "e4"]);
}

if (failed) throw new Error(`${failed} test(s) en échec`);
