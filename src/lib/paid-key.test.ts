import { test } from "node:test";
import assert from "node:assert/strict";

type Mod = typeof import("./paid-key");
const mod2: Mod = await import(new URL("./paid-key.ts", import.meta.url).href);
const { exerciseIdentities, paidKey, paidScope } = mod2;

test("le même énoncé, aux espaces et à la casse près, a la même identité", () => {
  const a = exerciseIdentities({ exercise: "Soit f(x) = x^2.\n1) Calculer f(0)." });
  const b = exerciseIdentities({ exercise: "  soit F(X) = x^2. 1) calculer f(0).  " });
  assert.deepEqual(a, b);
});

test("id d'annale et id « même exercice » passent avant le texte", () => {
  const ids = exerciseIdentities({ annaleId: "C-2018-SN-2", canonIds: ["abc", null, "abc"], exercise: "x" });
  assert.equal(ids[0], "id:C-2018-SN-2");
  assert.equal(ids[1], "same:abc");
  assert.equal(ids.length, 3);
  assert.match(ids[2], /^txt:[0-9a-f]{64}$/);
});

test("portée : exercice entier ou question", () => {
  assert.equal(paidScope(undefined), "all");
  assert.equal(paidScope("  "), "all");
  assert.equal(paidScope("Question  1.a"), "q:question 1.a");
});

test("clé propre à l'élève, au niveau et à la portée, au format du cache", () => {
  const k = paidKey(7, "same:abc", 4, "all");
  assert.match(k, /^[0-9a-f]{64}$/);
  assert.notEqual(k, paidKey(8, "same:abc", 4, "all"));
  assert.notEqual(k, paidKey(7, "same:abc", 3, "all"));
  assert.notEqual(k, paidKey(7, "same:abc", 4, "q:question 1"));
  assert.equal(k, paidKey(7, "same:abc", 4, "all"));
});

test("montant lu dans le registre", () => {
  const { paidAmount } = mod2;
  assert.equal(paidAmount("paid:3"), 3);
  assert.equal(paidAmount("paid:1"), 1);
  assert.equal(paidAmount("paid"), 0);
  assert.equal(paidAmount("une correction"), 0);
  assert.equal(paidAmount(null), 0);
});
