import { test } from "node:test";
import assert from "node:assert/strict";

process.env.EXERCISE_PASS_SECRET = "secret-de-test";
type Mod = typeof import("./exercise-pass");
const { checkExercisePass, exerciseFingerprint, makeExercisePass, EXERCISE_PASS_TTL_MS }: Mod = await import(
  new URL("./exercise-pass.ts", import.meta.url).href
);
type Price = typeof import("./exercise-price");
const { EXERCISE_PRICE_CREDITS, EXERCISE_REUSED_PRICE_CREDITS, exerciseCharge, exercisePassKey }: Price = await import(new URL("./exercise-price.ts", import.meta.url).href);

const ex = "Exercice 2 : soit f(x) = x^2 - 3x + 2. 1) Calculer f(0). 2) Étudier f.";

test("prix par défaut : 3 crédits", () => {
  assert.equal(EXERCISE_PRICE_CREDITS, 3);
});

test("même normalisation des deux côtés", () => {
  assert.equal(exercisePassKey("  A  b\n"), "a b");
});

test("un passe vaut pour le même élève et le même énoncé", () => {
  const p = makeExercisePass(42, ex, 3)!;
  assert.ok(p);
  assert.equal(checkExercisePass(p, 42, ex), 3);
  // espaces et casse ne comptent pas
  assert.equal(checkExercisePass(p, 42, "  " + ex.toUpperCase().replace(/ /g, "  ")), 3);
});

test("refusé pour un autre élève ou un autre énoncé", () => {
  const p = makeExercisePass(42, ex, 3)!;
  assert.equal(checkExercisePass(p, 43, ex), 0);
  assert.equal(checkExercisePass(p, 42, ex + " 3) Conclure."), 0);
});

test("refusé s'il est modifié, absent ou expiré", () => {
  const now = Date.now();
  const p = makeExercisePass(42, ex, 3, now)!;
  const [uid, fp, exp, paid, mac] = p.split(".");
  assert.equal(checkExercisePass(`${uid}.${fp}.${Number(exp) + 1}.${paid}.${mac}`, 42, ex), 0);
  assert.equal(checkExercisePass(`${uid}.${exerciseFingerprint("autre")}.${exp}.${paid}.${mac}`, 42, exerciseFingerprint("autre")), 0);
  assert.equal(checkExercisePass(undefined, 42, ex), 0);
  assert.equal(checkExercisePass("n'importe quoi", 42, ex), 0);
  assert.equal(checkExercisePass(p, 42, ex, now + EXERCISE_PASS_TTL_MS + 1), 0);
});

test("refusé avec un autre secret", () => {
  const p = makeExercisePass(42, ex, 3)!;
  process.env.EXERCISE_PASS_SECRET = "autre-secret";
  try {
    assert.equal(checkExercisePass(p, 42, ex), 0);
  } finally {
    process.env.EXERCISE_PASS_SECRET = "secret-de-test";
  }
});

test("le passe garde le montant payé et ne se falsifie pas", () => {
  const p = makeExercisePass(42, ex, 1)!;
  assert.equal(checkExercisePass(p, 42, ex), 1);
  const [uid, fp, exp, , mac] = p.split(".");
  assert.equal(checkExercisePass(`${uid}.${fp}.${exp}.3.${mac}`, 42, ex), 0);
});

test("prix d'un exercice entier : moins cher s'il est réutilisé, complément si besoin", () => {
  assert.equal(EXERCISE_REUSED_PRICE_CREDITS, 1);
  // Rien payé : 3 si l'IA rédige, 1 si tout est resservi.
  assert.deepEqual(exerciseCharge(0, false), { charge: 3, total: 3 });
  assert.deepEqual(exerciseCharge(0, true), { charge: 1, total: 1 });
  // 1 payé (réutilisé), une question doit être rédigée : complément de 2.
  assert.deepEqual(exerciseCharge(1, false), { charge: 2, total: 3 });
  // Déjà payé : rien de plus.
  assert.deepEqual(exerciseCharge(1, true), { charge: 0, total: 1 });
  assert.deepEqual(exerciseCharge(3, false), { charge: 0, total: 3 });
  assert.deepEqual(exerciseCharge(3, true), { charge: 0, total: 3 });
});
