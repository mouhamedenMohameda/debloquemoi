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

// ── Photo d'une seule question d'un exercice de bac reconnu ──────────────────
// Exemple réel : Bac C 2018 session normale, exercice 3. L'élève envoie la
// question 2° b) seule ; il ne doit recevoir que la correction de 2° b).
const { photoPart, extractCorrection, correctionSections }: Mod =
  await import(new URL("./sub-questions.ts", import.meta.url).href);

const ANNALE = String.raw`$1^\circ$ Construire la figure. $2^\circ$ Soit $f = T \circ R_A$. a) Montrer que f est une rotation. b) Déterminer $f(D)$. c) En déduire que $DF = GC$. $3^\circ$ a) Montrer que $\overrightarrow{CE} = \overrightarrow{DF}$. b) Montrer qu'il existe un unique antidéplacement g. c) Montrer que g est une symétrie glissante.`;

const CORR = [
  "**1°** On construit d'abord le parallélogramme.",
  "",
  "**2° a)** La composée de deux déplacements est un déplacement.",
  "",
  "**b)** On calcule l'image de $D$ : $f(D) = G$.",
  "",
  "**Interprétation :** remarque rattachée à 2° b).",
  "",
  "**c)** Une rotation conserve les longueurs.",
  "",
  "**3° a)** Relation de Chasles.",
  "",
  "**b)** Unique antidéplacement.",
  "",
  "**c)** Par l'absurde.",
].join("\n");

test("le corrigé se découpe par question", () => {
  const keys = correctionSections(CORR)!.map((s) => s.key).filter(Boolean);
  assert.deepEqual(keys, ["1", "2.a", "2.b", "2.c", "3.a", "3.b", "3.c"]);
});

test("photo d'une seule question : seule cette question est retenue", () => {
  const part = photoPart(String.raw`$2^\circ$ b) Déterminer $f(D)$.`, ANNALE, CORR);
  assert.equal(part.kind, "questions");
  assert.deepEqual(part.kind === "questions" && part.keys, ["2.b"]);
  const out = extractCorrection(CORR, ["2.b"])!;
  assert.ok(out.startsWith("**2) b)**"), out);
  assert.ok(out.includes("Interprétation"));
  assert.ok(!out.includes("2° a)") && !out.includes("Chasles") && !out.includes("parallélogramme"));
});

test("photo d'une question entière : toutes ses sous-questions", () => {
  const out = extractCorrection(CORR, ["3"])!;
  assert.ok(out.includes("Chasles") && out.includes("antidéplacement") && out.includes("absurde"));
  assert.ok(!out.includes("rotation conserve"));
});

test("exercice entier sur la photo : correction entière", () => {
  assert.equal(photoPart(ANNALE, ANNALE, CORR).kind, "whole");
});

test("question absente du corrigé : pas d'extraction (l'IA rédige)", () => {
  assert.equal(extractCorrection(CORR, ["4.a"]), null);
  assert.equal(photoPart("4° a) Calculer l'aire.", ANNALE, CORR).kind, "whole");
});

test("partie sans numéro lisible : on ne sert pas tout l'exercice", () => {
  assert.equal(photoPart("Montrer que g est une symétrie glissante.", ANNALE, CORR).kind, "unknown");
});

test("corrigé en Partie A / Partie B numérotées pareil : pas de découpage", () => {
  const ab = "**Partie A**\n\n**1.** x\n\n**2.** y\n\n**Partie B**\n\n**1.** z";
  assert.equal(correctionSections(ab), null);
  assert.equal(extractCorrection(ab, ["1"]), null);
});

// --- Découpage des énoncés réels (124 annales vérifiées, décembre 2026) ---

const { detectSubQuestions } = await import(new URL("./sub-questions.ts", import.meta.url).href) as Mod;
const keysOf = (s: string) => detectSubQuestions(s).map((q) => questionKey(q)).filter(Boolean);

test("un renvoi à une autre question n'ouvre pas de question", () => {
  const s = "1° a) Calculer f(0).\nb) En utilisant la question 1° a), en déduire g(0).\n2° a) Étudier f (on pourra utiliser 1° b)).\nb) D'après la question 2 a), conclure.\n3° Conclure.";
  assert.deepEqual(keysOf(s), ["1.a", "1.b", "2.a", "2.b", "3"]);
});

test("« a) » suivi d'une minuscule ou d'une formule reste une question", () => {
  const s = "1° Soit f la fonction.\na) montrer que f est paire.\nb) $f(x)=x^2$ pour tout x ; conclure.\n2° Calculer.";
  assert.deepEqual(keysOf(s), ["1.a", "1.b", "2"]);
});

test("parties A et B numérotées pareil : clés distinctes « A.1 » et « B.1 »", () => {
  const s = "Partie A\n1. Calculer u1.\n2. a) Montrer.\nb) Conclure.\nPartie B\n1. Étudier g.\n2. Tracer.";
  const k = keysOf(s);
  assert.deepEqual(k, ["A.1", "A.2.a", "A.2.b", "B.1", "B.2"]);
  assert.equal(questionKey("Question B. 1° a)"), "B.1.a");
});

test("« b) » mal lu « 6) » en tête de ligne n'invente pas une question 6", () => {
  const s = "1° a) Calculer.\nb) Montrer.\n2° a) Étudier.\n6) Conclure.\n3° Tracer.";
  assert.deepEqual(keysOf(s).includes("6"), false);
});

// --- Texte lu d'un seul bloc, et « b) » lu « 6) » (banc d'extraction, déc. 2026) ---

test("un seul bloc : « 1. a) » reste ensemble et chaque question est trouvée", () => {
  const s = "Exercice 3 (5 points) Soit f la fonction. 1. a) Justifier. b) Calculer f. 2. a) Montrer. b) Étudier. c) Dresser le tableau.";
  assert.deepEqual(keysOf(layoutStatement(s)), ["1.a", "1.b", "2.a", "2.b", "2.c"]);
  assert.match(layoutStatement(s), /\n\n1\. a\) Justifier/);
});

test("un seul bloc : la question 1 commence après « (4 points) »", () => {
  const s = "Exercice 2 (4 points) 1. On considère g. a) Dresser le tableau. b) Montrer. 2. Calculer f.";
  assert.deepEqual(keysOf(layoutStatement(s)), ["1.a", "1.b", "2"]);
});

test("un seul bloc : parties « I. » et « II. » séparées", () => {
  const s = "Exercice 5 (5 points) I. Soit u la fonction. 1. Étudier u. 2. En déduire le signe. II. On considère g. 1. a) Calculer. b) Montrer. 2. a) Montrer. b) Dresser.";
  assert.deepEqual(keysOf(layoutStatement(s)), ["1", "2", "1.a", "1.b", "2.a", "2.b"]);
});

test("« b) » lu « 6) » après « a) » redevient « b) »", () => {
  const s = "1. a) Calculer.\n\n6) Montrer.\n\n2. a) Dresser.\n\n6) Construire.";
  const l = layoutStatement(s);
  assert.equal((l.match(/^b\)/gmu) ?? []).length, 2);
  assert.deepEqual(keysOf(l), ["1.a", "1.b", "2.a", "2.b"]);
});

test("une vraie question 6 après la 5 n'est pas changée", () => {
  const s = "5. a) Calculer.\n\n6) Conclure.";
  assert.match(layoutStatement(s), /^6\) Conclure/mu);
});
