// node --test src/lib/rehype-tables.test.ts  (Node >= 22.18)
import { test } from "node:test";
import assert from "node:assert/strict";
type Mod = typeof import("./rehype-tables");
const mod: Mod = await import(new URL("./rehype-tables.ts", import.meta.url).href);
const rehypeTables = mod.default;
const { isRecordTable } = mod;

const H = (text: string, math = false) => ({ text, math });

test("QCM : fiches", () => {
  assert.equal(isRecordTable([H("N°"), H("Question"), H("Réponse A"), H("Réponse B"), H("Réponse C")], 5), true);
});

test("tableaux gardés tels quels", () => {
  // variations : première colonne en formule
  assert.equal(isRecordTable([H("x", true), H("-∞", true), H(""), H("+∞", true)], 2), false);
  // grille de réponses
  assert.equal(isRecordTable([H("Question"), H("1"), H("2"), H("3"), H("4")], 1), false);
  assert.equal(isRecordTable([H("Question n°"), H("1"), H("2"), H("3")], 2), false);
  // double entrée (coin vide)
  assert.equal(isRecordTable([H(""), H("Parfumées"), H("Non parfumées"), H("Total")], 3), false);
  // trop petit
  assert.equal(isRecordTable([H("Valeur"), H("Effectif")], 4), false);
  assert.equal(isRecordTable([H("N°"), H("Question"), H("Réponse A")], 1), false);
});

const t = (value: string) => ({ type: "text", value });
const el = (tagName: string, children: object[], properties: Record<string, unknown> = {}) => ({ type: "element", tagName, properties, children });

test("classe et intitulés posés sur le QCM", () => {
  const head = el("thead", [el("tr", ["N°", "Question", "Réponse A", "Réponse B"].map((h) => el("th", [t(h)])))]);
  const row = () => el("tr", [el("td", [t("1")]), el("td", [t("f est ")]), el("td", [el("code", [t("x=1")], { className: ["language-math", "math-inline"] })]), el("td", [t("paire")])]);
  const r1 = row();
  const table = el("table", [head, el("tbody", [r1, row()])]);
  rehypeTables()(el("div", [table]) as never);
  assert.deepEqual((table.properties as { className: string[] }).className, ["stack"]);
  const labels = (r1.children as { properties: { dataLabel?: string } }[]).map((c) => c.properties.dataLabel);
  assert.deepEqual(labels, ["N°", "Question", "Réponse A", "Réponse B"]);
});

test("tableau de variations intact", () => {
  const math = (s: string) => el("code", [t(s)], { className: ["language-math", "math-inline"] });
  const head = el("thead", [el("tr", [el("th", [math("x")]), el("th", [math("0")]), el("th", []), el("th", [math("+\\infty")])])]);
  const table = el("table", [head, el("tbody", [el("tr", [el("td", [t("f'")])]), el("tr", [el("td", [t("f")])])])]);
  rehypeTables()(table as never);
  assert.deepEqual(table.properties, {});
});
