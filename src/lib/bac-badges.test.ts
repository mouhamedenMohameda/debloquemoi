/**
 * Badge « tombée au bac » sous chaque question reconnue d'une correction.
 * Lancer : node --test src/lib/bac-badges.test.ts   (Node ≥ 22.18)
 */
import { test } from "node:test";
import assert from "node:assert/strict";

type Util = typeof import("./resolve-ts.test-util");
type Mod = typeof import("./bac-badges");

const { registerTsResolve }: Util = await import(new URL("./resolve-ts.test-util.ts", import.meta.url).href);
registerTsResolve(); // bac-badges.ts importe « ./sub-questions » sans extension
const m: Mod = await import(new URL("./bac-badges.ts", import.meta.url).href);

const D2019 = {
  id: "bac-d-2019-sn-math-ex3",
  key: "2.b",
  annee: 2019,
  session: "normale",
  serie: "D",
  exercice_numero: 3,
  donnees_identiques: true,
};
const PDF = { url: "/api/bac/annales-maths/pdf/MATH_D_2019_sn_sujet.pdf", source: "BacUp" };

test("mêmes données : la question est tombée, lien vers le sujet", () => {
  const l = m.badgeLine(D2019, PDF);
  assert.equal(
    l,
    "> 📌 Cette question est tombée au bac D 2019, session normale, exercice 3, question 2.b. [Voir le sujet](/api/bac/annales-maths/pdf/MATH_D_2019_sn_sujet.pdf)",
  );
});

test("autres données : même méthode, autre résultat", () => {
  const l = m.badgeLine({ ...D2019, session: "complementaire", donnees_identiques: false }, PDF);
  assert.match(l, /^> 📌 Même question qu'au bac D 2019, session complémentaire, exercice 3, question 2\.b, avec d'autres données : la méthode est la même, le résultat change\. \[Voir le sujet\]/);
});

test("jamais de corrigé, donc jamais « officiel »", () => {
  for (const ar of [false, true]) {
    for (const d of [true, false]) {
      const l = m.badgeLine({ ...D2019, donnees_identiques: d }, PDF, ar);
      assert.ok(!/officiel|corrig|رسمي|تصحيح/i.test(l), l);
    }
  }
});

test("sans PDF : la ligne reste, sans lien ; maurimath et sujet ressaisi signalés", () => {
  assert.equal(m.badgeLine(D2019, null), "> 📌 Cette question est tombée au bac D 2019, session normale, exercice 3, question 2.b.");
  const mm = m.badgeLine(D2019, { url: "https://maurimath.net/documents/sbac/ahid12%20%281%29.pdf", source: "maurimath.net" });
  assert.ok(mm.endsWith("[Voir le sujet](https://maurimath.net/documents/sbac/ahid12%20%281%29.pdf) (maurimath.net)"), mm);
  const rs = m.badgeLine(D2019, { url: "/x (1).pdf", source: "BacUp", note: "ressaisi" });
  assert.ok(rs.endsWith("[Voir le sujet](/x%20%281%29.pdf) (sujet ressaisi)"), rs);
});

test("arabe", () => {
  const l = m.badgeLine(D2019, PDF, true);
  assert.ok(l.includes("باكالوريا 2019 شعبة D") && l.includes("الدورة العادية") && l.includes("التمرين 3"), l);
  assert.ok(l.includes("[افتح الموضوع](/api/bac/annales-maths/pdf/MATH_D_2019_sn_sujet.pdf)"), l);
  assert.ok(m.badgeLine({ ...D2019, donnees_identiques: false }, PDF, true).includes("بمعطيات أخرى"));
});

test("tombeeOf : tombee d'abord, sinon match, rien sans année", () => {
  assert.equal(m.tombeeOf({ tombee: null, match: null }), null);
  assert.equal(m.tombeeOf({ tombee: { ...D2019, annee: null } }), null);
  assert.equal(m.tombeeOf({ match: { ...D2019, answer: "x" } })?.id, D2019.id);
  assert.equal(m.tombeeOf({ match: { ...D2019, answer: "x" } }) && "answer" in m.tombeeOf({ match: { ...D2019, answer: "x" } })!, false);
  assert.equal(m.tombeeOf({ tombee: { ...D2019, key: "1" }, match: D2019 })?.key, "1");
});

test("chaque badge sous sa question, dans l'ordre", () => {
  const c = "Intro.\n\n## Question 1° a)\nRéponse a.\n\n## Question 1° b)\nRéponse b.\n\n## Question 2°\nRéponse 2.";
  const out = m.insertBadges(c, [
    { key: "2", line: "> B2" },
    { key: "1.a", line: "> B1a" },
  ]);
  assert.equal(
    out,
    "Intro.\n\n## Question 1° a)\nRéponse a.\n\n> B1a\n\n## Question 1° b)\nRéponse b.\n\n## Question 2°\nRéponse 2.\n\n> B2\n",
  );
});

test("question parente ou sous-question ; sinon à la fin, sans doublon", () => {
  const c = "## Question 1°\nR1.\n\n## Question 2° a)\nR2a.";
  const out = m.insertBadges(c, [
    { key: "1.b", line: "> P" }, // pas de section 1.b : sous la question 1
    { key: "2", line: "> S" }, // pas de section 2 : sous 2.a
    { key: "", line: "> F" },
    { key: "9", line: "> F" },
  ]);
  assert.equal(out, "## Question 1°\nR1.\n\n> P\n\n## Question 2° a)\nR2a.\n\n> S\n\n> F");
  assert.equal(m.insertBadges("Réponse courte.", [{ key: "1", line: "> X" }]), "Réponse courte.\n\n> X");
  assert.equal(m.insertBadges("Inchangé", []), "Inchangé");
});

test("exercice reconnu en entier", () => {
  assert.equal(
    m.exerciseBadgeLine({ annee: 2024, session: "normale", exercice_numero: 2 }, "C", { url: "/api/bac/annales-pc/pdf/PC_C_2024_sn_sujet.pdf", source: "BacUp" }),
    "> 📌 Cet exercice est tombé au bac C 2024, session normale, exercice 2. [Voir le sujet](/api/bac/annales-pc/pdf/PC_C_2024_sn_sujet.pdf)",
  );
});

test("SVT : nom de la partie du sujet quand ce n'est pas « Exercice N »", () => {
  const t = { ...D2019, id: "bac-d-2025-sn-svt-ex2", annee: 2025, key: "3", exercice_numero: 2, exercice_titre: "QROC" };
  const pdf = { url: "/api/bac/annales-svt/pdf/SVT_D_2025_sn_sujet_ressaisi.pdf", source: "BacUp", note: "ressaisi" };
  assert.equal(
    m.badgeLine(m.tombeeOf({ tombee: t })!, pdf),
    "> 📌 Cette question est tombée au bac D 2025, session normale, QROC, question 3. [Voir le sujet](/api/bac/annales-svt/pdf/SVT_D_2025_sn_sujet_ressaisi.pdf) (sujet ressaisi)",
  );
  assert.ok(m.badgeLine(m.tombeeOf({ tombee: t })!, pdf, true).includes("QROC"));
});
