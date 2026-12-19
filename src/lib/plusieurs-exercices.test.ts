/**
 * Photo de plusieurs exercices : chaque exercice est séparé avec ses propres
 * questions (avant, les « 1. a) » du 2e exercice se confondaient avec ceux du
 * 1er et disparaissaient, et tout était corrigé au prix d'un exercice).
 * Exemple réel : Bac C 2013, session complémentaire, exercices 1 et 2.
 *
 * Lancer : node --test src/lib/plusieurs-exercices.test.ts   (Node ≥ 22.18)
 */

import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

type Mod = typeof import("./sub-questions");
const { splitExercises, statementQuestions, detectSubQuestions, layoutStatement }: Mod =
  await import(new URL("./sub-questions.ts", import.meta.url).href);

const fx = JSON.parse(readFileSync(new URL("./sub-questions.deux-exercices.json", import.meta.url), "utf8")) as {
  exercice1: string;
  exercice2: string;
};
// Texte tel que la lecture de la photo le rend : sans gras, mis en page.
const ocr = (t: string) => layoutStatement(t.replace(/\*\*/g, ""));
const keys = (t: string) => statementQuestions(t).map((q) => q.key);

const EX1 = ["1.a", "1.b", "1.c", "2.a", "2.b", "3.a", "3.b"];
const EX2 = ["1.a", "1.b", "2.a", "2.b", "2.c"];

test("chaque exercice seul : ses questions", () => {
  assert.deepEqual(keys(ocr(fx.exercice1)), EX1);
  assert.deepEqual(keys(ocr(fx.exercice2)), EX2);
  assert.deepEqual(splitExercises(ocr(fx.exercice1)), []);
  assert.deepEqual(splitExercises(ocr(fx.exercice2)), []);
});

test("deux exercices sur la même photo : séparés, 7 + 5 questions", () => {
  const parts = splitExercises(ocr(`${fx.exercice1}\n\n${fx.exercice2}`));
  assert.equal(parts.length, 2);
  assert.equal(parts[0].title, "Exercice 1 (3 points)");
  assert.equal(parts[1].title, "Exercice 2 (4 points)");
  assert.deepEqual(keys(parts[0].text), EX1);
  assert.deepEqual(keys(parts[1].text), EX2);
});

test("lecture d'un seul bloc, sans retour à la ligne : toujours deux exercices", () => {
  const flat = (t: string) => t.replace(/\*\*/g, "").replace(/\s*\n+\s*/g, " ");
  const parts = splitExercises(layoutStatement(`${flat(fx.exercice1)} ${flat(fx.exercice2)}`));
  assert.equal(parts.length, 2);
  assert.match(parts[1].text, /^Exercice 2 \(4 points\)/);
  assert.deepEqual(keys(parts[1].text), EX2);
});

test("en-tête de sujet et « Problème » : un exercice chacun", () => {
  const t = [
    "Baccalauréat 2007 – Série D – Mathématiques",
    "Exercice 1 (4 points)",
    "1) Calculer $u_1$.",
    "2) Montrer que la suite est croissante.",
    "Problème (10 points)",
    "Partie A",
    "1. Étudier les variations de $f$.",
    "2. Tracer la courbe.",
  ].join("\n");
  const parts = splitExercises(t);
  assert.deepEqual(parts.map((p) => p.title), ["Exercice 1 (4 points)", "Problème (10 points)"]);
  assert.match(parts[0].text, /^Baccalauréat 2007/);
});

test("un renvoi à un autre exercice dans une phrase ne coupe pas", () => {
  const t = "Exercice 3\nOn reprend la fonction de l'exercice 1.\n1. Calculer $f(0)$.\n2. Conclure, comme dans l'exercice 2 : la suite converge.";
  assert.deepEqual(splitExercises(t), []);
});

test("numéros « 1- », « 2/ », « 3-a) », « 4.b) » : une question chacun", () => {
  const t = [
    "Soit $f$ la fonction définie sur $\\mathbb{R}$.",
    "1- Calculer la limite de $f$ en $+\\infty$.",
    "2/ Étudier les variations de $f$.",
    "3-a) Montrer que $f$ est continue.",
    "b) En déduire le tableau de variation.",
    "4.a) Résoudre $f(x)=0$.",
    "4.b) Interpréter graphiquement.",
  ].join("\n");
  assert.deepEqual(keys(t), ["1", "2", "3.a", "3.b", "4.a", "4.b"]);
  // « 2-1 » (sous-numérotation de physique) reste une question à part.
  assert.deepEqual(detectSubQuestions("2-1 Calculer la vitesse.\n2-2 En déduire l'énergie."), ["2-1", "2-2"]);
});

test("« Corriger tous les exercices » : chaque exercice au prix d'un exercice", async () => {
  const { allExercisesPrice, EXERCISE_PRICE_CREDITS }: typeof import("./exercise-price") = await import(
    new URL("./exercise-price.ts", import.meta.url).href
  );
  const parts = splitExercises(ocr(`${fx.exercice1}\n\n${fx.exercice2}`));
  const counts = parts.map((p) => detectSubQuestions(p.text).length);
  assert.deepEqual(counts, [7, 5]);
  // Bac C 2013 SC, exercices 1 et 2 : 3 + 3 = 6 crédits (plus 1 pour la photo).
  assert.equal(allExercisesPrice(counts), 2 * EXERCISE_PRICE_CREDITS);
  // Un exercice d'une seule question se paie comme une question.
  assert.equal(allExercisesPrice([1, 4]), 1 + EXERCISE_PRICE_CREDITS);
});
