/**
 * Tests de l'aperçu de l'archive (formules LaTeX → texte lisible).
 *
 * Lancer : node --test src/lib/archive-preview.test.ts   (Node ≥ 22.18)
 */

import { test } from "node:test";
import assert from "node:assert/strict";

type Mod = typeof import("./archive-preview");
const mod: Mod = await import(new URL("./archive-preview.ts", import.meta.url).href);
const { archivePreview, latexToText, questionsLabel, previewDirection } = mod;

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
