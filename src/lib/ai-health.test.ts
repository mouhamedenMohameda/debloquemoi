import { test } from "node:test";
import assert from "node:assert/strict";

const { createAiHealth, outageCause }: typeof import("./ai-health") = await import(
  new URL("./ai-health.ts", import.meta.url).href
);

const err = (status?: number) => Object.assign(new Error("x"), status ? { status } : {});
const never = async () => assert.fail("aucun essai payant ne doit partir");

async function fail(h: ReturnType<typeof createAiHealth>, kind: "texte" | "photo", e: unknown, times: number) {
  for (let i = 0; i < times; i++) await assert.rejects(h.watch(kind, () => Promise.reject(e)));
}

test("en marche ou après un raté isolé : ok, sans aucun essai", async () => {
  const h = createAiHealth();
  assert.deepEqual(await h.status(never), { ok: true });
  await fail(h, "texte", err(500), 2);
  assert.equal((await h.status(never)).ok, true);
  assert.equal(await h.watch("texte", async () => 7), 7);
  await fail(h, "texte", err(500), 2);
  assert.equal((await h.status(never)).ok, true);
});

test("trois échecs : panne, avec la cause et la fonction touchée", async () => {
  const h = createAiHealth();
  await fail(h, "photo", err(429), 3);
  assert.deepEqual(await h.status(never), { ok: false, detail: "lecture des photos : limite Groq atteinte" });
});

test("une demande refusée par sa faute n'est pas une panne", async () => {
  const h = createAiHealth();
  await fail(h, "photo", err(400), 5);
  await fail(h, "texte", err(413), 5);
  assert.equal((await h.status(never)).ok, true);
});

test("pendant la panne : un essai toutes les deux minutes, puis retour", async () => {
  let t = 0;
  let probes = 0;
  const h = createAiHealth(() => t);
  await fail(h, "texte", err(), 3);
  t += 60_000;
  assert.equal((await h.status(never)).ok, false);
  t += 60_000;
  assert.equal((await h.status(async () => { probes++; throw err(503); })).ok, false);
  t += 60_000;
  assert.equal((await h.status(never)).ok, false);
  t += 60_000;
  assert.deepEqual(await h.status(async () => { probes++; }), { ok: true });
  assert.equal(probes, 2);
});

test("causes", () => {
  assert.equal(outageCause(err(401)), "clé Groq refusée");
  assert.equal(outageCause(err(404)), "modèle retiré par Groq");
  assert.equal(outageCause(Object.assign(err(400), { error: { error: { code: "model_decommissioned" } } })), "modèle retiré par Groq");
  assert.equal(outageCause(err(503)), "panne chez Groq");
});
