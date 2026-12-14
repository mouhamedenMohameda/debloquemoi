import { test } from "node:test";
import assert from "node:assert/strict";
type Sub = typeof import("./sub-questions");
const { withAnnaleFigures, correctionIndex }: Sub = await import(new URL("./sub-questions.ts", import.meta.url).href);

const corr = [
  "**Partie A**",
  "**1. a)** On calcule.",
  "",
  "**b)** Tableau.",
  "**Partie B**",
  "**1°** Limite.",
  "**2° c)** Tracé : on place les points.",
  "Suite du tracé.",
  "",
  "**3°** Aire.",
].join("\n");

test("correctionIndex préfixe les parties et borne les sections", () => {
  const idx = correctionIndex(corr);
  assert.deepEqual(idx.map((s) => s.key), ["A.1.a", "A.1.b", "B.1", "B.2.c", "B.3"]);
  const c = idx.find((s) => s.key === "B.2.c")!;
  assert.equal(c.start, 6);
  assert.equal(c.end, 7);
});

test("withAnnaleFigures insère le bloc sous la bonne question, sans rien enlever", () => {
  const out = withAnnaleFigures(corr, [{ apres: "B.2.c", figure: { courbes: [{ f: "x^2" }] } }])!;
  const lines = out.split("\n");
  const i = lines.indexOf("```figure");
  assert.equal(lines[i - 2], "Suite du tracé.");
  assert.equal(lines[i + 2], "```");
  assert.ok(lines[i + 3] === "" && lines[i + 4] === "**3°** Aire.");
  assert.equal(out.replace(/\n\n```figure\n.*\n```/, ""), corr);
});

test("withAnnaleFigures ne change rien sans figure ou si la question n'existe pas", () => {
  assert.equal(withAnnaleFigures(corr, undefined), corr);
  assert.equal(withAnnaleFigures(corr, [{ apres: "9", figure: {} }]), corr);
  assert.equal(withAnnaleFigures(null, []), null);
});

test("parties en chiffres romains et questions en double", () => {
  const c = "**I. 1.** a\n**2.** b\n**II. 1. a)** c\n**b)** d";
  assert.deepEqual(correctionIndex(c).map((s) => s.key), ["I.1", "I.2", "II.1.a", "II.1.b"]);
  const dup = "**1.** a\n**2.** b\n**1.** c";
  assert.equal(withAnnaleFigures(dup, [{ apres: "1", figure: {} }]), dup);
});

test("chaque figure des annales est lisible et tient dans une adresse d'image", async () => {
  const { FIGURES_ANNALES } = await import(new URL("../data/figures-annales.ts", import.meta.url).href);
  const { parseFigureSpec, replaceFigureBlocks } = await import(new URL("./figure.ts", import.meta.url).href);
  for (const [id, figs] of Object.entries(FIGURES_ANNALES) as [string, { apres: string; figure: unknown }[]][]) {
    for (const f of figs) {
      assert.ok(parseFigureSpec(f.figure), `${id} ${f.apres} illisible`);
      const out = replaceFigureBlocks("```figure\n" + JSON.stringify(f.figure) + "\n```").text;
      assert.match(out, /\/api\/plot\?s=/, `${id} ${f.apres} trop longue`);
    }
  }
});
