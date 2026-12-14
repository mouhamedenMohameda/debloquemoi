// Tests de `mathSegments.ts` : les formules mises de côté avant le Markdown
// doivent revenir exactement comme elles étaient.
//
//   bun run lib/mathSegments.test.ts     (ou: npm test)

import { protectMath, mathToken } from "./mathSegments";

const BS = String.fromCharCode(92);
let passed = 0;
const failures: string[] = [];

function test(name: string, fn: () => void): void {
  try {
    fn();
    passed++;
    console.log("  ✓ " + name);
  } catch (e) {
    failures.push(name + " — " + (e as Error).message);
    console.log("  ✗ " + name + "\n      " + (e as Error).message);
  }
}
function eq(a: unknown, b: unknown): void {
  const x = JSON.stringify(a);
  const y = JSON.stringify(b);
  if (x !== y) throw new Error(`attendu ${y}, obtenu ${x}`);
}
function restore(text: string, maths: { tex: string; display: boolean }[]): string {
  return text.replace(/KXMATH(\d+)XK/g, (_, i) => {
    const m = maths[Number(i)];
    return m.display ? `$$${m.tex}$$` : `$${m.tex}$`;
  });
}

console.log("protectMath");

test("formules inline et bloc mises de côté, texte sans barre oblique de formule", () => {
  // runtime: Soit $\arctan\!(x)$ et $x > 0,\; y$.\n\n$$\begin{cases} a \\ b \end{cases}$$
  const src =
    "Soit $" + BS + "arctan" + BS + "!(x)$ et $x > 0," + BS + "; y$.\n\n$$" + BS +
    "begin{cases} a " + BS + BS + " b " + BS + "end{cases}$$";
  const { text, maths } = protectMath(src);
  eq(text, "Soit " + mathToken(0) + " et " + mathToken(1) + ".\n\n" + mathToken(2));
  eq(maths.map((m) => m.display), [false, false, true]);
  eq(maths[0].tex, BS + "arctan" + BS + "!(x)");
  eq(restore(text, maths), src);
});

test("un \\$ littéral n'ouvre pas de formule", () => {
  const src = "Prix : 5 " + BS + "$ et $x$.";
  const { text, maths } = protectMath(src);
  eq(maths.length, 1);
  eq(text, "Prix : 5 " + BS + "$ et " + mathToken(0) + ".");
});

test("un $ seul sans fermeture sur la ligne reste du texte", () => {
  const src = "Il reste 3 $ ici\net $y$.";
  const { text, maths } = protectMath(src);
  eq(maths.length, 1);
  eq(maths[0].tex, "y");
  eq(restore(text, maths), src);
});

test("les repères ne contiennent que des lettres et des chiffres", () => {
  if (!/^[A-Za-z0-9]+$/.test(mathToken(12))) throw new Error(mathToken(12));
});

console.log(`\n${passed} passés, ${failures.length} échoués`);
if (failures.length) {
  console.error(failures.join("\n"));
  throw new Error("tests en échec");
}
