/**
 * Service worker des annales (public/sw.js), avec un faux cache et un faux réseau.
 * node --test src/lib/sw.test.ts
 */
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import vm from "node:vm";

const CODE = readFileSync(new URL("../../public/sw.js", import.meta.url), "utf8");
const SITE = "https://bacup.test";
const LISTE = `${SITE}/api/bac/annales-pc?filiere=C`;
const PDF = `${SITE}/api/bac/annales-pc/pdf/PC_C_2019_sn_sujet.pdf`;

type Net = (url: string, headers: Headers) => Response;

class FakeCache {
  m = new Map<string, Response>();
  async match(k: string | { url: string }, o?: { ignoreSearch: boolean }) {
    const url = typeof k === "string" ? k : k.url;
    const cle = o?.ignoreSearch ? [...this.m.keys()].find((x) => x.split("?")[0] === url.split("?")[0]) : url;
    return this.m.get(cle ?? "")?.clone();
  }
  async put(k: string, r: Response) {
    const headers = r.headers;
    const body = await r.arrayBuffer();
    this.m.delete(k);
    this.m.set(k, new Response(body, { status: r.status, headers }));
  }
  async delete(k: string | { url: string }) {
    return this.m.delete(typeof k === "string" ? k : k.url);
  }
  async keys() {
    return [...this.m.keys()].map((url) => ({ url }));
  }
}

function worker(net: Net, { sansCache = false } = {}) {
  const stores = new Map<string, FakeCache>();
  const on: Record<string, (e: unknown) => void> = {};
  const calls: { url: string; headers: Headers }[] = [];
  let actuel = net;
  const caches = {
    open: async (n: string) => {
      if (sansCache) throw new Error("refusé");
      if (!stores.has(n)) stores.set(n, new FakeCache());
      return stores.get(n)!;
    },
    keys: async () => [...stores.keys()],
    delete: async (n: string) => stores.delete(n),
  };
  const fetch = async (r: string | Request, init?: RequestInit) => {
    const url = typeof r === "string" ? r : r.url;
    const headers = new Headers(typeof r === "string" ? init?.headers : r.headers);
    calls.push({ url, headers });
    return actuel(url, headers);
  };
  vm.runInNewContext(CODE, {
    self: {
      location: new URL(SITE),
      addEventListener: (t: string, f: (e: unknown) => void) => (on[t] = f),
      skipWaiting: () => undefined,
      clients: { claim: async () => undefined },
    },
    caches, fetch, URL, Headers, Response, Number, Promise, Math, String,
  });
  return {
    calls,
    stores,
    reseau: (n: Net) => (actuel = n),
    async lancer(type: "activate") {
      const p: Promise<unknown>[] = [];
      on[type]({ waitUntil: (x: Promise<unknown>) => p.push(x) });
      await Promise.all(p);
    },
    /** null : le service worker laisse passer la demande. */
    async demander(url: string, init?: RequestInit): Promise<Response | null> {
      const attente: Promise<unknown>[] = [];
      let rep: Promise<Response> | null = null;
      on.fetch({
        request: new Request(url, init),
        respondWith: (p: Promise<Response>) => (rep = p),
        waitUntil: (p: Promise<unknown>) => attente.push(p),
      });
      if (!rep) return null;
      const res = await (rep as Promise<Response>);
      const corps = await res.arrayBuffer();
      while (attente.length) await attente.shift();
      return new Response(res.status === 304 ? null : corps, { status: res.status, headers: res.headers });
    },
  };
}

const horsLigne: Net = () => {
  throw new TypeError("Failed to fetch");
};
const fichier = (texte: string, etag = '"1"', taille = texte.length): Net => () =>
  new Response(texte, { headers: { "content-length": String(taille), etag, "accept-ranges": "bytes" } });

test("ne touche qu'aux annales publiques", async () => {
  const w = worker(horsLigne);
  for (const p of ["/", "/bac", "/api/history", "/api/auth/me", "/api/hint", "/api/bac/search", "/api/bac/annales-pc/autre"]) {
    assert.equal(await w.demander(SITE + p), null, p);
  }
  assert.equal(await w.demander(LISTE, { method: "POST" }), null);
  assert.equal(await w.demander("https://autre.test/api/bac/annales"), null);
});

test("liste : la copie d'abord, la nouvelle version la fois d'après, et hors ligne", async () => {
  const w = worker(() => new Response("v1"));
  assert.equal(await (await w.demander(LISTE))!.text(), "v1");
  w.reseau(() => new Response("v2"));
  assert.equal(await (await w.demander(LISTE))!.text(), "v1");
  assert.equal(await (await w.demander(LISTE))!.text(), "v2");
  w.reseau(horsLigne);
  assert.equal(await (await w.demander(LISTE))!.text(), "v2");
  w.reseau(() => new Response("panne", { status: 502 }));
  await w.demander(LISTE);
  assert.equal(await (await w.demander(LISTE))!.text(), "v2", "une erreur ne remplace pas la copie");
});

test("PDF avec version : téléchargé une seule fois, remplacé quand la version change", async () => {
  const w = worker(fichier("ancien"));
  const premier = (await w.demander(`${PDF}?v=1`))!;
  assert.equal(await premier.text(), "ancien");
  assert.equal(premier.headers.get("accept-ranges"), null);
  w.reseau(horsLigne);
  assert.equal(await (await w.demander(`${PDF}?v=1`))!.text(), "ancien");
  assert.equal(w.calls.length, 1);
  w.reseau(fichier("nouveau"));
  assert.equal(await (await w.demander(`${PDF}?v=2`))!.text(), "nouveau");
  assert.deepEqual([...w.stores.get("bacup-pdf-v1")!.m.keys()], [`${PDF}?v=2`]);
});

test("PDF sans version : la copie, puis vérification par ETag", async () => {
  const w = worker(fichier("ancien", '"1"'));
  await w.demander(PDF);
  w.reseau((_, h) => (h.get("if-none-match") === '"1"' ? new Response(null, { status: 304 }) : fichier("?")("", h)));
  assert.equal(await (await w.demander(PDF))!.text(), "ancien");
  w.reseau(fichier("nouveau", '"2"'));
  assert.equal(await (await w.demander(PDF))!.text(), "ancien");
  assert.equal(await (await w.demander(PDF))!.text(), "nouveau");
});

test("le lien avec version et le lien sans version partagent la même copie", async () => {
  const w = worker(fichier("pdf", '"1"'));
  await w.demander(PDF);
  w.reseau(horsLigne);
  assert.equal(await (await w.demander(`${PDF}?v=1`))!.text(), "pdf");
  assert.equal(await (await w.demander(PDF))!.text(), "pdf");
  await assert.rejects(w.demander(`${PDF}?v=2`), "une autre version n'est pas la même");
});

test("gros recueil et erreurs : pas gardés, la lecture par morceaux reste possible", async () => {
  const w = worker(fichier("gros", '"1"', 30 * 1024 * 1024));
  assert.equal((await w.demander(PDF))!.headers.get("accept-ranges"), "bytes");
  w.reseau(() => new Response("{}", { status: 404, headers: { "content-length": "2" } }));
  assert.equal((await w.demander(PDF))!.status, 404);
  assert.equal(w.stores.get("bacup-pdf-v1")!.m.size, 0);
});

test("place limitée à 80 Mo : les plus anciens partent", async () => {
  const w = worker(fichier("x", '"1"', 20 * 1024 * 1024));
  for (let y = 2010; y < 2016; y++) await w.demander(`${PDF.replace("2019", String(y))}?v=1`);
  const annees = [...w.stores.get("bacup-pdf-v1")!.m.keys()].map((k) => /_(\d{4})_/.exec(k)![1]);
  assert.deepEqual(annees, ["2012", "2013", "2014", "2015"]);
});

test("morceau d'un PDF gardé", async () => {
  const w = worker(fichier("0123456789"));
  await w.demander(`${PDF}?v=1`);
  const lire = (range: string) => w.demander(`${PDF}?v=1`, { headers: { Range: range } });
  const r = (await lire("bytes=2-4"))!;
  assert.deepEqual([r.status, r.headers.get("content-range"), await r.text()], [206, "bytes 2-4/10", "234"]);
  assert.equal(await (await lire("bytes=7-"))!.text(), "789");
  assert.equal((await lire("bytes=50-"))!.status, 416);
});

test("cache indisponible : le site marche comme avant", async () => {
  const w = worker(fichier("pdf"), { sansCache: true });
  assert.equal(await (await w.demander(PDF))!.text(), "pdf");
  assert.equal(await (await w.demander(LISTE))!.text(), "pdf");
});

test("à l'activation, les anciens caches de BacUp sont effacés, pas ceux des autres", async () => {
  const w = worker(horsLigne);
  for (const n of ["bacup-listes-v1", "bacup-pdf-v1", "autre"]) w.stores.set(n, new FakeCache());
  await w.lancer("activate");
  assert.deepEqual([...w.stores.keys()], ["bacup-pdf-v1", "autre"]);
});
