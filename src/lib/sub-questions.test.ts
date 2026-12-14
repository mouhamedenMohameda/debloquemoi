/**
 * Tests de la structure des questions : chaque question de l'énoncé doit avoir
 * sa réponse, une seule fois et dans l'ordre (exemple réel : Bac 2018,
 * arithmétique, où la correction sautait de 1° a) à 2° b)).
 *
 * Lancer : node --test src/lib/sub-questions.test.ts   (Node ≥ 22.18)
 */

import { test } from "node:test";
import assert from "node:assert/strict";

type Mod = typeof import("./sub-questions");
const { statementQuestions, coverage, reorderAnswer, layoutStatement, questionKey }: Mod =
  await import(new URL("./sub-questions.ts", import.meta.url).href);

// Énoncé tel que l'OCR le rend : un seul bloc, sans retour à la ligne.
const EX = String.raw`$1^\circ$ On considère l'équation (E) : $25x-49y=5$, où x et y sont des entiers relatifs. a) Déterminer le pgcd de 49 et 25. b) Vérifier que le couple $(10 ; 5)$ est une solution particulière de (E). Résoudre l'équation (E). c) Montrer qu'il existe un unique entier p tel que : $25p \equiv 5[49]$. $2^\circ$ a) Justifier que si $(x,y)$ est une solution. b) Montrer que $5x\equiv1[7]$. 3° a) Soit x un entier relatif, un angle de 30° est donné. b) Existe-t-il un couple ?`;

const KEYS = ["1.a", "1.b", "1.c", "2.a", "2.b", "3.a", "3.b"];

test("les 7 questions de l'énoncé sont trouvées, « 30° » n'en est pas une", () => {
  assert.deepEqual(statementQuestions(EX).map((q) => q.key), KEYS);
});

test("clés stables quel que soit le format du numéro", () => {
  assert.equal(questionKey("1° a)"), "1.a");
  assert.equal(questionKey(String.raw`2^\circ b)`), "2.b");
  assert.equal(questionKey("Question 3"), "3");
  assert.equal(questionKey("3-1"), "3.1");
});

test("une correction qui saute des questions est repérée", () => {
  const bad = "## Question 1° a)\n…\n## Question 1° b)\n…\n## Question 2° b)\n…\n## Question 3° a)\n…";
  assert.deepEqual(coverage(EX, bad).missing.map((m) => m.key), ["1.c", "2.a", "3.b"]);
});

test("une correction dans le désordre est remise dans l'ordre de l'énoncé", () => {
  const ans = [
    "Intro",
    "## Question 1° a)\nA",
    "## Question 1° c)\nC",
    "## Question 1° b)\nB",
    "## Question 2° a)\nD",
    "## Question 2° b)\nE",
    "## Question 3° a)\nF",
    "## Question 3° b)\nG",
  ].join("\n");
  const cov = coverage(EX, ans);
  assert.deepEqual(cov.missing, []);
  assert.equal(cov.ordered, false);
  const fixed = reorderAnswer(EX, ans);
  assert.ok(fixed.startsWith("Intro"));
  assert.deepEqual([...fixed.matchAll(/^## Question (.+)$/gm)].map((m) => questionKey(m[1])), KEYS);
  assert.equal(coverage(EX, fixed).ordered, true);
});

test("la mise en page met une question par paragraphe sans toucher aux formules", () => {
  const out = layoutStatement(EX);
  const paras = out.split(/\n\n/);
  assert.ok(paras.some((p) => p.startsWith(String.raw`$2^\circ$ a) Justifier`)), "« 2° a) » reste groupé");
  assert.ok(paras.some((p) => p.startsWith("3° a) Soit")), "« 3° a) » commence un paragraphe");
  assert.ok(paras.some((p) => p.startsWith("c) Montrer")));
  // Les formules sortent intactes (dont le couple (10 ; 5)).
  const f = (s: string) => [...s.matchAll(/\$[^$]+\$/g)].map((m) => m[0]);
  assert.deepEqual(f(out), f(EX));
  // Aucun texte perdu ni ajouté (hors espaces).
  assert.equal(out.replace(/\s+/g, ""), EX.replace(/\s+/g, ""));
});

test("un énoncé à une seule question ne déclenche aucun contrôle", () => {
  assert.deepEqual(statementQuestions("Calculer $\\int_0^1 x\\,dx$."), []);
});

test("une question déjà seule sur sa ligne devient un paragraphe", () => {
  const t = "Exercice 2\n$1^\\circ$ On considère (E).\na) Déterminer le pgcd.\nb) Vérifier que $(10 ; 5)$ convient.\n2° a) Justifier.\nb) Montrer.";
  assert.equal(
    layoutStatement(t),
    "Exercice 2\n\n$1^\\circ$ On considère (E).\n\na) Déterminer le pgcd.\n\nb) Vérifier que $(10 ; 5)$ convient.\n\n2° a) Justifier.\n\nb) Montrer.",
  );
});

test("un titre d'étape reste avec sa question quand on remet l'ordre", () => {
  const ans = "## Question 1° a)\nA\n## Question 2° a)\n### 1. Calcul\nD\n## Question 1° b)\nB";
  assert.equal(
    reorderAnswer(EX, ans),
    "## Question 1° a)\nA\n\n## Question 1° b)\nB\n\n## Question 2° a)\n### 1. Calcul\nD",
  );
});

test("une question citée deux fois en titre : on ne déplace rien", () => {
  const ans = "## Question 1° a)\nA\n## Question 2° a)\n### 1° a) Rappel\nD\n## Question 1° b)\nB";
  assert.equal(reorderAnswer(EX, ans), ans);
});

test("un titre en gras « **Question 1° c)** » compte comme section", () => {
  const ans = KEYS.map((k) => `**Question ${k.replace(".", "° ")})**\n…`).join("\n");
  assert.deepEqual(coverage(EX, ans).missing, []);
});
