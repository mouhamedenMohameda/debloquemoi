// Tests de `archivePreview.ts` : l'aperçu lisible des exercices dans l'archive.
// Même fichier de tests que le site (src/lib/archive-preview.test.ts), avec un
// harnais inline (bun / node).
//
//   bun run lib/archivePreview.test.ts

import { archivePreview, latexToText, previewDirection, questionsLabel } from "./archivePreview";

const tests: Array<[string, () => void]> = [];
function test(name: string, fn: () => void): void {
  tests.push([name, fn]);
}
const show = (v: unknown) => JSON.stringify(v);
const assert = {
  equal(a: unknown, b: unknown, msg = ""): void {
    if (a !== b) throw new Error(`${msg} attendu ${show(b)}, obtenu ${show(a)}`);
  },
  ok(v: unknown, msg = ""): void {
    if (!v) throw new Error(msg || "valeur fausse");
  },
};

test("formules entre $…$ converties", () => {
  assert.equal(archivePreview("On considère l'équation (E) : $25x - 49y = 5$."), "On considère l'équation (E) : 25x − 49y = 5.");
});

test("degré, ensembles, exposants", () => {
  assert.equal(archivePreview("$1^{\\circ}$) sur $\\mathbb{R}$ par $f(x) = e^{-x}$"), "1°) sur ℝ par f(x) = e⁻ˣ");
});

test("indices hors délimiteurs", () => {
  assert.equal(archivePreview("Soit (u_n) avec u_0 = 3 et u_{n+1} = 2u_n"), "Soit (uₙ) avec u₀ = 3 et uₙ₊₁ = 2uₙ");
});

test("tirets des mots français gardés hors formules", () => {
  assert.equal(archivePreview("Peut-être u_n, c'est-à-dire"), "Peut-être uₙ, c'est-à-dire");
});

test("fractions, racines, limites", () => {
  assert.equal(latexToText("\\frac{x^2+1}{2x}"), "(x²+1)/(2x)");
  assert.equal(latexToText("\\frac{1}{3}"), "1/3");
  assert.equal(latexToText("\\sqrt{3}"), "√3");
  assert.equal(latexToText("\\sqrt{x+1}"), "√(x+1)");
  assert.equal(latexToText("\\lim_{x \\to +\\infty} f(x)"), "lim(x → +∞) f(x)");
});

test("exposant sans équivalent Unicode", () => {
  assert.equal(latexToText("x^{q}"), "x^q");
  assert.equal(latexToText("e^{i\\theta}"), "e^(iθ)");
});

test("Markdown retiré, titres séparés", () => {
  assert.equal(archivePreview("## Exercice 2\n**Partie A** : on pose $z = i$"), "Exercice 2 · Partie A : on pose z = i");
});

test("coupé sur un mot, sans formule coupée", () => {
  const out = archivePreview("Soit la fonction $f$ définie sur $\\mathbb{R}$ par $f(x) = x^2$. ".repeat(5), 60);
  assert.ok(out.endsWith("…"));
  assert.ok(out.length <= 61);
  assert.ok(!/[\\$]/.test(out));
  assert.ok(!/\s…$/.test(out));
});

test("texte vide", () => {
  assert.equal(archivePreview(""), "");
});

test("nombre de questions", () => {
  assert.equal(questionsLabel(1, "fr"), "1 question");
  assert.equal(questionsLabel(3, "fr"), "3 questions");
  assert.equal(questionsLabel(1, "ar"), "سؤال واحد");
  assert.equal(questionsLabel(2, "ar"), "سؤالان");
  assert.equal(questionsLabel(5, "ar"), "5 أسئلة");
  assert.equal(questionsLabel(12, "ar"), "12 سؤالا");
});

test("sens de lecture", () => {
  assert.equal(previewDirection("Soit (uₙ)"), "ltr");
  assert.equal(previewDirection("25x − 49y = 5"), "ltr");
  assert.equal(previewDirection("لتكن المعادلة (E)"), "rtl");
});

// ─── Bilan ─────────────────────────────────────────────────────────────────
let passed = 0;
const failures: string[] = [];
for (const [name, fn] of tests) {
  try {
    fn();
    passed++;
  } catch (e) {
    failures.push(name);
    console.error(`✗ ${name}\n  ${e instanceof Error ? e.message : String(e)}`);
  }
}
console.log(`\n${passed} passés, ${failures.length} échoués`);
if (failures.length > 0) throw new Error(`${failures.length} test(s) en échec`);
