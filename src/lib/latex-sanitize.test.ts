/**
 * Tests du nettoyeur LaTeX : une formule déjà correcte doit sortir intacte.
 *
 * Lancer : node --test src/lib/latex-sanitize.test.ts   (Node ≥ 22.18)
 *
 * Avec ANNALES_JSON (export de scripts/export-annales.py), le test vérifie en
 * plus que chaque formule de chaque énoncé et correction des annales sort du
 * nettoyeur exactement comme elle y est entrée (test « rendu fidèle »).
 */

import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

type Mod = typeof import("./latex-sanitize");
const { sanitizeLatex }: Mod = await import(new URL("./latex-sanitize.ts", import.meta.url).href);

// Même découpage que math-validate / remark-math : $$…$$ puis $…$ (sans \n).
const MATH_RE = /(?<!\\)\$\$([\s\S]+?)\$\$|(?<![\\$])\$([^$\n]+?)\$/g;
const formulas = (s: string) => [...s.matchAll(MATH_RE)].map((m) => (m[1] ?? m[2]).trim());

function assertFormulasKept(src: string, where: string) {
  const before = formulas(src);
  const after = formulas(sanitizeLatex(src));
  assert.equal(after.length, before.length, `${where} : ${before.length} formules avant, ${after.length} après`);
  before.forEach((f, i) => assert.equal(after[i], f, `${where} : formule ${i + 1} modifiée`));
}

test("le point-virgule des intervalles, couples et ensembles est gardé", () => {
  const src = String.raw`$[20 ; 60]$, $D_f = ]-\infty ; 3[$, $A(1 ; 2)$ et $S = \{1 + i ; 2\}$.`;
  assertFormulasKept(src, "notation française");
  assert.match(sanitizeLatex(src), /\[20 ; 60\]/);
});

test("les espacements et symboles échappés restent dans la formule", () => {
  assertFormulasKept(
    String.raw`$\theta = \arctan\!\left(\dfrac{y}{x}\right)$ si $x > 0,\; y > 0$, $p = 18\,\%$ et $\|\vec u\| = 1$.`,
    "échappements",
  );
});

test("un environnement dans une formule inline n'est pas déplacé", () => {
  assertFormulasKept(
    String.raw`Pour $z = x$ : $f(x) = 0 \iff \begin{cases} x = 0 \\ y = 1 \end{cases}$, $t \in \mathbb{R}$.`,
    "environnement inline",
  );
  assertFormulasKept(
    String.raw`$\begin{cases} x = 5 + t \\ y = 3 \end{cases}$, $t \in \mathbb{R}$.`,
    "environnement inline seul",
  );
});

test("un environnement nu est toujours enveloppé en bloc", () => {
  const out = sanitizeLatex(String.raw`On a $x=1$ et \begin{aligned} a&=b \end{aligned} puis $y$.`);
  assert.deepEqual(formulas(out), ["x=1", String.raw`\begin{aligned} a&=b \end{aligned}`, "y"]);
});

const annales = process.env.ANNALES_JSON;
test("rendu fidèle : les formules des annales sortent intactes", { skip: !annales && "ANNALES_JSON absent" }, () => {
  const data: Record<string, { enonce: string; correction: string }> = JSON.parse(readFileSync(annales!, "utf8"));
  const ids = Object.keys(data);
  assert.ok(ids.length > 100, `seulement ${ids.length} exercices dans l'export`);
  for (const id of ids) {
    assertFormulasKept(data[id].enonce, `${id} (énoncé)`);
    assertFormulasKept(data[id].correction, `${id} (correction)`);
  }
});
