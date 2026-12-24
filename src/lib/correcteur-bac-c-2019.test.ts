/**
 * Bac C 2019, session normale, exercice 1 : le correcteur avait lu
 * « A ≡ 24 [35] » comme « A = 24·35 = 840 » et conclu qu'aucun n ne convient,
 * alors que le corrigé BacUp donne n = 8, a = 3, B = 2019.
 *
 * Lancer : node --test src/lib/correcteur-bac-c-2019.test.ts   (Node ≥ 22.18)
 */
import { test } from "node:test";
import assert from "node:assert/strict";

type Util = typeof import("./resolve-ts.test-util");
const { registerTsResolve }: Util = await import(new URL("./resolve-ts.test-util.ts", import.meta.url).href);
registerTsResolve();
const load = (f: string) => import(new URL(`./${f}.ts`, import.meta.url).href);
const { retablirCongruences }: typeof import("./congruences") = await load("congruences");
const { analyserToutesSeries, vientDuSujet }: typeof import("./meme-sujet") = await load("meme-sujet");
const { focusCorrection, detectSubQuestions }: typeof import("./sub-questions") = await load("sub-questions");
const { buildCorrectionMessages }: typeof import("./prompts") = await load("prompts");
const { getSubject }: typeof import("./subjects") = await load("subjects");

/** L'énoncé tel que la photo est lue : « = » à la place de « ≡ ». */
const PHOTO = String.raw`Exercice 1 (3 points)
1° On considère dans $\mathbb{Z}^2$, l'équation $(E) : 7x - 5y = 1$
a) Justifier que le couple $(3 ; 4)$ est solution de $(E)$ puis résoudre $(E)$.
b) Montrer que si $(x ; y)$ est une solution de $(E)$ alors $\begin{cases} x = 3[5] \\ y = 4[7] \end{cases}$
2° Dans cette question on se propose de déterminer l'ensemble $S$ des entiers relatifs $A$ tels que $\begin{cases} A = 4[5] \\ A = 3[7] \end{cases}$
a) Soit $A$ un élément de $S$. Démontrer qu'il existe un couple d'entiers $(x ; y)$ tel que $A = 7x + 3 = 5y + 4$ où $(x ; y)$ est une solution de $(E)$
b) En déduire que $A \in S$ si et seulement si $A = 24[35]$.
c) Soit $n$ et $a$ deux entiers naturels $(0 < n < 9)$ et $B$ un entier qui s'écrit, en base $n$, sous la forme $\overline{374a}$. Déterminer $n$ puis en déduire l'écriture décimale de l'entier $B$ sachant qu'il appartient à $S$.`;

/** L'énoncé de la base (mise en forme différente). */
const SUJET = String.raw`1) On considère dans $\mathbb{Z}^2$, l'équation (E) : $7x - 5y = 1$
  a) Justifier que le couple (3;4) est solution de (E) puis résoudre (E).
  b) Montrer que si $(x;y)$ est une solution de (E) alors $\begin{cases} x = 3[5] \\ y = 4[7] \end{cases}$

2) Dans cette question on se propose de déterminer l'ensemble $S$ des entiers relatifs $A$ tels que $\begin{cases} A = 4[5] \\ A = 3[7] \end{cases}$
  a) Soit $A$ un élément de $S$. Démontrer qu'il existe un couple d'entiers $(x;y)$ tel que $A = 7x + 3 = 5y + 4$ où $(x;y)$ est une solution de (E)
  b) En déduire que $A \in S$ si et seulement si $A = 24[35]$.
  c) Soit $n$ et $a$ deux entiers naturels $(0 < n < 9)$ et $B$ un entier qui s'écrit, en base $n$, sous la forme $374a$. Déterminer $n$ puis en déduire l'écriture décimale de l'entier $B$ sachant qu'il appartient à $S$.`;

const CORRIGE = String.raw`**1) a)** $7 \times 3 - 5 \times 4 = 1$ : $(3 ; 4)$ est solution. $S = \{(3 + 5k ; 4 + 7k), k \in \mathbb{Z}\}$.

**b)** $x = 3 + 5k$ et $y = 4 + 7k$, donc $x \equiv 3\ [5]$ et $y \equiv 4\ [7]$.

**2) a)** Il existe $x, y$ entiers tels que $A = 7x + 3 = 5y + 4$, d'où $7x - 5y = 1$.

**b)** $A = 7(3 + 5k) + 3 = 24 + 35k$, donc $A \in S \iff A \equiv 24\ [35]$.

**c)** $7$ est un chiffre de la base $n$, donc $n > 7$ ; comme $n < 9$, $n = 8$. $B = 2016 + a$ ; $2016 \equiv 21\ [35]$, donc $a = 3$ et $B = 2019$.`;

const DEUX_QUESTIONS = PHOTO.slice(PHOTO.indexOf("b) En déduire"));

test("« ≡ » lu « = » est rétabli, les vraies égalités ne bougent pas", () => {
  const t = retablirCongruences(PHOTO);
  assert.ok(t.includes(String.raw`$A \equiv 24[35]$`));
  assert.ok(t.includes(String.raw`x \equiv 3[5] \\ y \equiv 4[7]`));
  assert.ok(t.includes("$A = 7x + 3 = 5y + 4$") && t.includes("7x - 5y = 1"));
  assert.equal(retablirCongruences(t), t);
  assert.equal(retablirCongruences(String.raw`$A = 24$ [35]`), String.raw`$A \equiv 24$ [35]`);
  for (const intact of ["$I = [0 ; 1]$", "$f(x) = 2[x + 1]$", "$D = 3$ ; $[2 ; 5]$", "$x \\le 3[5]$"]) {
    assert.equal(retablirCongruences(intact), intact);
  }
});

test("la réponse affichée aux questions 2° b) et c) est celle du corrigé", () => {
  assert.deepEqual(detectSubQuestions(PHOTO), ["1° a)", "1° b)", "2° a)", "2° b)", "2° c)"]);
  const c = focusCorrection(CORRIGE, PHOTO, "Question 2° c)");
  assert.ok(c?.includes("n = 8") && c.includes("B = 2019"));
  assert.ok(!c!.includes("24 + 35k"), "seulement la question demandée");
  assert.ok(focusCorrection(CORRIGE, PHOTO, "السؤال 2° b)")?.includes(String.raw`A \equiv 24\ [35]`));
  assert.equal(focusCorrection(CORRIGE, PHOTO, "2° b) et c)"), null);
  assert.equal(focusCorrection(CORRIGE, PHOTO, undefined), null);
  assert.equal(focusCorrection("**1)** Autre numérotation.", PHOTO, "Question 2° c)"), null);
});

test("le sujet est reconnu en entier ou en partie, jamais avec une donnée changée", () => {
  assert.ok(vientDuSujet(retablirCongruences(PHOTO), SUJET));
  assert.ok(vientDuSujet(DEUX_QUESTIONS, SUJET));
  assert.ok(!vientDuSujet(PHOTO.replace("24[35]", "26[35]"), SUJET));
  assert.ok(!vientDuSujet(PHOTO.replace("7x - 5y", "7x + 5y"), SUJET));
  assert.ok(!vientDuSujet("Résoudre l'équation $7x - 5y = 1$.", SUJET));
});

test("un élève de D, ou sans série, reçoit le corrigé du sujet de C", async () => {
  const matched = { status: "matched", exercise: { enonce: SUJET, correction: CORRIGE } };
  const service = async (serie: string) => (serie === "C" ? matched : { status: "not_published", exercise: null });
  for (const serie of ["D", null]) {
    const r = await analyserToutesSeries(serie, PHOTO, service);
    assert.equal(r.serie, "C");
    assert.equal(r.analyse?.exercise?.correction, CORRIGE);
  }
  // Un exercice voisin de l'autre série n'est jamais pris pour le sien.
  const autre = await analyserToutesSeries("D", "Soit $f(x) = x e^x$. Étudier les variations de f puis tracer sa courbe dans un repère orthonormé.", service);
  assert.deepEqual([autre.serie, autre.analyse?.status], ["D", "not_published"]);
  // L'autre série en panne : la réponse de la sienne reste valable.
  const panne = await analyserToutesSeries("D", PHOTO, async (s) => {
    if (s === "C") throw new Error("délai");
    return service(s);
  });
  assert.deepEqual([panne.serie, panne.analyse?.status], ["D", "not_published"]);
});

test("sans corrigé, l'IA sait lire « b [n] » et relit avant « aucune solution »", () => {
  const { system, user } = buildCorrectionMessages({
    subject: getSubject("math")!,
    examRef: null,
    exercise: retablirCongruences(PHOTO),
    level: 3,
    previousHints: [],
    focus: "Question 2° c)",
    questionTitles: [],
  });
  assert.match(system, /JAMAIS le produit b × n/);
  assert.match(user, /recopiant ce résultat exactement/);
  assert.match(user, /aucune solution/);
  assert.ok(user.includes(String.raw`A \equiv 24[35]`) && !user.includes("A = 24[35]"));
});
