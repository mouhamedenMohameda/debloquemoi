import { test } from "node:test";
import assert from "node:assert/strict";

process.env.EXERCISE_PASS_SECRET = "secret-de-test";
type Mod = typeof import("./exercise-pass");
const { checkExercisePass, exerciseFingerprint, makeExercisePass, EXERCISE_PASS_TTL_MS }: Mod = await import(
  new URL("./exercise-pass.ts", import.meta.url).href
);
type Price = typeof import("./exercise-price");
const { EXERCISE_PRICE_CREDITS, exercisePassKey }: Price = await import(new URL("./exercise-price.ts", import.meta.url).href);

const ex = "Exercice 2 : soit f(x) = x^2 - 3x + 2. 1) Calculer f(0). 2) Étudier f.";

test("prix par défaut : 3 crédits", () => {
  assert.equal(EXERCISE_PRICE_CREDITS, 3);
});

test("même normalisation des deux côtés", () => {
  assert.equal(exercisePassKey("  A  b\n"), "a b");
});

test("un passe vaut pour le même élève et le même énoncé", () => {
  const p = makeExercisePass(42, ex)!;
  assert.ok(p);
  assert.equal(checkExercisePass(p, 42, ex), true);
  // espaces et casse ne comptent pas
  assert.equal(checkExercisePass(p, 42, "  " + ex.toUpperCase().replace(/ /g, "  ")), true);
});

test("refusé pour un autre élève ou un autre énoncé", () => {
  const p = makeExercisePass(42, ex)!;
  assert.equal(checkExercisePass(p, 43, ex), false);
  assert.equal(checkExercisePass(p, 42, ex + " 3) Conclure."), false);
});

test("refusé s'il est modifié, absent ou expiré", () => {
  const now = Date.now();
  const p = makeExercisePass(42, ex, now)!;
  const [uid, fp, exp, mac] = p.split(".");
  assert.equal(checkExercisePass(`${uid}.${fp}.${Number(exp) + 1}.${mac}`, 42, ex), false);
  assert.equal(checkExercisePass(`${uid}.${exerciseFingerprint("autre")}.${exp}.${mac}`, 42, exerciseFingerprint("autre")), false);
  assert.equal(checkExercisePass(undefined, 42, ex), false);
  assert.equal(checkExercisePass("n'importe quoi", 42, ex), false);
  assert.equal(checkExercisePass(p, 42, ex, now + EXERCISE_PASS_TTL_MS + 1), false);
});

test("refusé avec un autre secret", () => {
  const p = makeExercisePass(42, ex)!;
  process.env.EXERCISE_PASS_SECRET = "autre-secret";
  try {
    assert.equal(checkExercisePass(p, 42, ex), false);
  } finally {
    process.env.EXERCISE_PASS_SECRET = "secret-de-test";
  }
});
