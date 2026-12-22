// Tests de `newExercise.ts` : une nouvelle photo après une correction commence un nouvel exercice.
//
//   bun run lib/newExercise.test.ts     (ou: npm test)

import { detectSubQuestions } from "./subQuestions";
import { appendPhotoText, photoStartsNewExercise, photosAllowed } from "./newExercise";

let passed = 0;
const failures: string[] = [];

function test(name: string, fn: () => void): void {
  try {
    fn();
    passed++;
    console.log("  ✓ " + name);
  } catch (e) {
    failures.push(name + " — " + (e as Error).message);
    console.log("  ✗ " + name + "\n      " + (e as Error).message);
  }
}
function eq(a: unknown, b: unknown): void {
  const sa = JSON.stringify(a);
  const sb = JSON.stringify(b);
  if (sa !== sb) throw new Error(`attendu ${sb}, obtenu ${sa}`);
}

/**
 * Ce que fait l'accueil quand une photo d'énoncé est lue : même suite d'étapes
 * que pickImages puis extractPendingOcr dans app/(tabs)/home.tsx.
 */
function photoRead(state: { exercise: string; corrections: string[] }, ocrText: string) {
  let { exercise, corrections } = state;
  if (photoStartsNewExercise("exercise", corrections.length)) {
    exercise = "";
    corrections = [];
  }
  return { exercise: appendPhotoText(exercise, ocrText), corrections };
}

const OLD = "Exercice 1\n1) Calculer (2+4i)^2.\n2) Résoudre P(z)=0.";
const NEW = "Exercice 2\n1) Étudier f(x)=ln(x)/x.\n2) Calculer l'intégrale de f.";
/** Corrections déjà affichées pour OLD, avec les mêmes libellés que l'accueil (« Question 1) »…). */
const OLD_DONE = detectSubQuestions(OLD).map((q) => `Question ${q}`);

console.log("Nouvelle photo après une correction");

test("bug reproduit : la nouvelle photo ne s'ajoute plus à l'ancien énoncé", () => {
  const after = photoRead({ exercise: OLD, corrections: OLD_DONE }, NEW);
  eq(after.exercise, NEW);
  eq(after.corrections, []);
});

test("les questions du nouvel exercice ne sont plus sautées (mêmes numéros que l'ancien)", () => {
  const after = photoRead({ exercise: OLD, corrections: OLD_DONE }, NEW);
  const toCorrect = detectSubQuestions(after.exercise).filter((q) => !after.corrections.includes(`Question ${q}`));
  eq(toCorrect, detectSubQuestions(NEW));
  eq(toCorrect.length > 0, true);
});

test("avant toute correction, une 2e photo complète le même énoncé (2 pages)", () => {
  const page1 = photoRead({ exercise: "", corrections: [] }, "Page 1");
  const page2 = photoRead({ exercise: page1.exercise, corrections: [] }, "Page 2");
  eq(page2.exercise, "Page 1\n\nPage 2");
});

test("une photo de la copie (Ma copie) ne vide pas l'exercice", () => {
  eq(photoStartsNewExercise("correction", 2), false);
});

test("nouvel exercice : les photos en attente de l'ancien ne comptent plus dans la limite", () => {
  eq(photosAllowed(5, 3, false), 2);
  eq(photosAllowed(5, 3, true), 5);
  eq(photosAllowed(0, 0, true), 0);
});

console.log(`\n${passed} réussi(s), ${failures.length} échec(s)`);
if (failures.length > 0) process.exit(1);
