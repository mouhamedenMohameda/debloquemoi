// node --test src/lib/admin-cache.test.ts
import { test } from "node:test";
import assert from "node:assert/strict";

const { creerMemoireAdmin }: typeof import("./admin-cache") = await import(new URL("./admin-cache.ts", import.meta.url).href);

test("un admin reconnu est gardé 2 minutes, pas plus", () => {
  let t = 1_000;
  const m = creerMemoireAdmin({ now: () => t });
  assert.equal(m.admin("a"), false);
  m.retenir("a");
  t += 119_000;
  assert.equal(m.admin("a"), true);
  t += 2_000;
  assert.equal(m.admin("a"), false, "au-delà de 2 minutes, auth-api est redemandé");
});

test("taille limitée, et oubli possible", () => {
  const m = creerMemoireAdmin({ max: 2, now: () => 0 });
  m.retenir("a");
  m.retenir("b");
  m.retenir("c");
  assert.deepEqual([m.admin("a"), m.admin("b"), m.admin("c")], [false, true, true]);
  m.oublier("b");
  assert.equal(m.admin("b"), false);
});
