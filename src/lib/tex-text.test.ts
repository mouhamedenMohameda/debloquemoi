/**
 * Réparations sans IA des maths écrites dans \text{…}.
 *
 * Lancer : node --test src/lib/tex-text.test.ts   (Node ≥ 22.18)
 */
import { test } from "node:test";
import assert from "node:assert/strict";

type Mod = typeof import("./tex-text");
const { boxedSentence, readableTex, splitTextMath }: Mod = await import(
  new URL("./tex-text.ts", import.meta.url).href
);

// Cas réel (capture du 18/12) : conclusion encadrée, refusée par KaTeX.
const REEL = String.raw`\boxed{\text{Au point d’équivalence E_{2}, le pH n’est pas égal à 7 parce que le milieu contient le conjugué acide \ce{BH^{+}}, un acide faible qui hydrolyse l’eau et rend la solution légèrement acide.}}`;

test("phrase encadrée → phrase en gras, maths entre $", () => {
  const out = boxedSentence(REEL);
  assert.ok(out);
  assert.ok(out!.startsWith("**Au point d’équivalence $E_{2}$, le pH"), out!);
  assert.ok(out!.includes("$\\ce{BH^{+}}$"), out!);
  assert.ok(out!.endsWith("légèrement acide.**"), out!);
  assert.ok(!out!.includes("\\boxed") && !out!.includes("\\text"));
});

test("un résultat encadré court reste une formule", () => {
  assert.equal(boxedSentence(String.raw`\boxed{\text{pH} = 8{,}2}`), null);
  assert.equal(boxedSentence(String.raw`\boxed{\text{acide faible}}`), null);
  assert.equal(boxedSentence(String.raw`\boxed{t = 2{,}5\text{ ms}}`), null);
});

test("maths sorties de \\text{…}", () => {
  assert.equal(
    splitTextMath(String.raw`\text{à l'équivalence E_{2} le pH} < 7`),
    String.raw`\text{à l'équivalence }{E_{2}}\text{ le pH} < 7`,
  );
  assert.equal(
    splitTextMath(String.raw`\text{l'ion \ce{H3O+} domine}`),
    String.raw`\text{l'ion }{\ce{H3O+}}\text{ domine}`,
  );
  // Rien à sortir : inchangé.
  const ok = String.raw`v = 40\text{ m/s}`;
  assert.equal(splitTextMath(ok), ok);
});

test("dernier filet : texte lisible, sans LaTeX", () => {
  const s = readableTex(REEL);
  assert.ok(!/[\\{}]/.test(s), s);
  assert.ok(s.includes("E2") && s.includes("BH^+"), s);
  assert.equal(readableTex(String.raw`\dfrac{1}{2} \times C_{eq}`), "(1)/(2) × Ceq");
});
