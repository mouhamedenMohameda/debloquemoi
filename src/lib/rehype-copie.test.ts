// node --test src/lib/rehype-copie.test.ts  (Node >= 22.18)
import { test } from "node:test";
import assert from "node:assert/strict";
type Mod = typeof import("./rehype-copie");
const mod: Mod = await import(new URL("./rehype-copie.ts", import.meta.url).href);
const rehypeCopie = mod.default;
const { labelLevel } = mod;

const t = (value: string) => ({ type: "text", value });
const el = (tagName: string, children: object[]) => ({ type: "element", tagName, properties: {}, children });

test("niveaux des numéros", () => {
  assert.equal(labelLevel("1)"), 1);
  assert.equal(labelLevel("12)"), 1);
  assert.equal(labelLevel("2°"), 1);
  assert.equal(labelLevel("b)"), 2);
  assert.equal(labelLevel("1. a)"), 1);
  assert.equal(labelLevel("2° b)"), 1);
  assert.equal(labelLevel("Réponse B."), 0);
  assert.equal(labelLevel("a"), 0);
});

test("paragraphe ouvert par un numéro en gras", () => {
  const label = el("strong", [t("1)")]);
  const p = el("p", [t(" "), label, t(" On a "), el("span", [])]);
  const tree = el("div", [p]);
  rehypeCopie()(tree as never);
  assert.deepEqual((p.properties as { className: string[] }).className, ["q1"]);
  assert.deepEqual((label.properties as { className: string[] }).className, ["q-label"]);
});

test("gras au milieu ou réponse : rien ne change", () => {
  const p1 = el("p", [t("Donc "), el("strong", [t("1)")])]);
  const p2 = el("p", [el("strong", [t("Réponse B.")])]);
  rehypeCopie()(el("div", [p1, p2]) as never);
  assert.equal((p1.properties as { className?: string[] }).className, undefined);
  assert.equal((p2.properties as { className?: string[] }).className, undefined);
});
