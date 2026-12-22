/** node --test src/lib/http-cache.test.ts */
import assert from "node:assert/strict";
import test from "node:test";
import { gunzipSync } from "node:zlib";

type Mod = typeof import("./http-cache");
const mod: Mod = await import(new URL("./http-cache.ts", import.meta.url).href);
const { CACHE_ANNALES, cachedJson, memo, sameEtag } = mod;

const req = (headers: Record<string, string> = {}) => new Request("https://bacup.test/api", { headers });
const DATA = { years: Array.from({ length: 200 }, (_, i) => ({ annee: 1900 + i, titre: "Épreuve de mathématiques" })) };

test("compressé si l'appareil l'accepte, sinon en clair", async () => {
  const gz = await cachedJson(req({ "accept-encoding": "br, gzip" }), DATA, CACHE_ANNALES);
  assert.equal(gz.headers.get("content-encoding"), "gzip");
  const octets = Buffer.from(await gz.arrayBuffer());
  assert.deepEqual(JSON.parse(gunzipSync(octets).toString()), DATA);
  assert.equal(Number(gz.headers.get("content-length")), octets.length);
  assert.ok(octets.length < JSON.stringify(DATA).length / 4);

  for (const ae of ["", "br", "gzip;q=0"]) {
    const clair = await cachedJson(req(ae ? { "accept-encoding": ae } : {}), DATA, CACHE_ANNALES);
    assert.equal(clair.headers.get("content-encoding"), null);
    assert.deepEqual(await clair.json(), DATA);
  }
});

test("même contenu : 304 sans corps ; contenu changé : tout le corps", async () => {
  const a = await cachedJson(req(), DATA, CACHE_ANNALES);
  const etag = a.headers.get("etag")!;
  const b = await cachedJson(req({ "if-none-match": etag }), DATA, CACHE_ANNALES);
  assert.equal(b.status, 304);
  assert.equal(await b.text(), "");
  assert.equal(b.headers.get("cache-control"), CACHE_ANNALES);
  const c = await cachedJson(req({ "if-none-match": etag }), { years: [] }, CACHE_ANNALES);
  assert.equal(c.status, 200);
});

test("ETag : liste, « W/ » et « * »", () => {
  assert.ok(sameEtag('"x", W/"abc"', '"abc"'));
  assert.ok(sameEtag("*", '"abc"'));
  assert.ok(!sameEtag(null, '"abc"'));
  assert.ok(!sameEtag('"abcd"', '"abc"'));
});

test("mémoire du serveur : un seul appel à la fois, puis rechargé après la durée", async () => {
  let t = 0;
  let appels = 0;
  const get = memo<number>(100, () => t);
  const load = async () => ++appels;
  assert.deepEqual(await Promise.all([get("a", load), get("a", load), get("a", load)]), [1, 1, 1]);
  t = 99;
  assert.equal(await get("a", load), 1);
  t = 100;
  assert.equal(await get("a", load), 2);
  assert.equal(await get("b", load), 3);
});

test("service en panne : dernière réponse connue, erreur seulement s'il n'y en a pas", async () => {
  let t = 0;
  const get = memo<string>(100, () => t, 10);
  const panne = async () => {
    throw new Error("panne");
  };
  await assert.rejects(get("a", panne));
  assert.equal(await get("a", async () => "ok"), "ok");
  t = 200;
  const log = console.error;
  console.error = () => undefined;
  try {
    assert.equal(await get("a", panne), "ok");
  } finally {
    console.error = log;
  }
  t = 205; // pas de nouvel essai tout de suite
  assert.equal(await get("a", async () => "neuf"), "ok");
  t = 211;
  assert.equal(await get("a", async () => "neuf"), "neuf");
});
