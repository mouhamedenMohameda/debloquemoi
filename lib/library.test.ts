// Tests de la Bibliothèque BacUp (catalogue + recherche + suggestions).
//
//   bun run lib/library.test.ts

import {
  LIBRARY,
  SECTION_ORDER,
  formatLine,
  isHeavy,
  normalize,
  resourcesFor,
  searchLibrary,
  suggestionsAfterCorrection,
} from "./library";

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
const ids = (list: { id: string }[]) => list.map((r) => r.id);

test("catalogue : ids uniques, champs remplis, adresses https", () => {
  const seen = new Set<string>();
  for (const r of LIBRARY) {
    assert.ok(!seen.has(r.id), `id en double : ${r.id}`);
    seen.add(r.id);
    assert.ok(/^https:\/\/[^\s]+$/.test(r.url), `adresse non https : ${r.id}`);
    assert.ok(r.title.fr && r.title.ar && r.advice.fr && r.advice.ar, `texte manquant : ${r.id}`);
    assert.ok(r.source.trim().length > 0, `source manquante : ${r.id}`);
    assert.ok(r.langs.length > 0 && r.kinds.length > 0, `étiquettes manquantes : ${r.id}`);
    assert.ok(SECTION_ORDER[r.track].includes(r.section), `rubrique hors parcours : ${r.id}`);
    assert.ok(/[؀-ۿ]/.test(r.title.ar), `titre arabe sans arabe : ${r.id}`);
  }
});

test("catalogue : 16 fiches, Mathraining absent", () => {
  assert.equal(LIBRARY.length, 16);
  assert.ok(!LIBRARY.some((r) => /mathraining/i.test(r.url + r.source)), "Mathraining présent");
});

test("chaque rubrique a au moins une fiche", () => {
  for (const track of ["bac", "olympiades"] as const) {
    for (const section of SECTION_ORDER[track]) {
      assert.ok(resourcesFor(track, { section }).length > 0, `${track}/${section} vide`);
    }
  }
});

test("série D : les annales C sont cachées", () => {
  const d = ids(resourcesFor("bac", { section: "sujets", filiere: "D" }));
  assert.equal(show(d), show(["sigmaths-bac-d"]));
  const all = ids(resourcesFor("bac", { section: "sujets" }));
  assert.equal(all.length, 2);
});

test("ordre : rubriques dans l'ordre, puis par intérêt", () => {
  const list = resourcesFor("bac");
  const sections = list.map((r) => SECTION_ORDER.bac.indexOf(r.section));
  assert.equal(show(sections), show([...sections].sort((a, b) => a - b)));
  assert.equal(list[0].id, "maths-et-tiques");
});

test("recherche : accents, majuscules, plusieurs mots", () => {
  assert.equal(normalize("  Équations   FONCTIONNELLES "), "equations fonctionnelles");
  assert.ok(ids(searchLibrary("intégrale")).includes("maths-et-tiques"));
  assert.ok(ids(searchLibrary("integrale")).includes("maths-et-tiques"));
  assert.ok(ids(searchLibrary("PAMO")).includes("aops-pamo"));
  assert.equal(show(ids(searchLibrary("PAMO 2015"))), show(["aops-pamo"]));
  assert.equal(searchLibrary("PAMO 2022").length, 0);
  assert.equal(show(ids(searchLibrary("bac 2011 mauritanie"))), show(["sigmaths-bac-c", "sigmaths-bac-d"]));
  assert.ok(ids(searchLibrary("mauritanie série d")).includes("sigmaths-bac-d"));
  assert.equal(searchLibrary("zzzz introuvable").length, 0);
  assert.equal(searchLibrary("   ").length, LIBRARY.length);
});

test("recherche en arabe, avec ou sans hamza", () => {
  assert.ok(ids(searchLibrary("الأولمبياد الإفريقية")).includes("aops-pamo"));
  assert.ok(ids(searchLibrary("الاولمبياد")).length > 0);
  assert.ok(ids(searchLibrary("حوليات")).includes("sigmaths-bac-c"));
});

test("après une correction : comprendre, s'entraîner, sujet de sa série", () => {
  assert.equal(show(ids(suggestionsAfterCorrection("C"))), show(["maths-et-tiques", "reviserbac", "sigmaths-bac-c"]));
  assert.equal(show(ids(suggestionsAfterCorrection("D"))), show(["maths-et-tiques", "reviserbac", "sigmaths-bac-d"]));
  // Série inconnue : pas d'annales d'une série au hasard.
  assert.equal(show(ids(suggestionsAfterCorrection(null))), show(["maths-et-tiques", "reviserbac"]));
});

test("poids : vidéos et gros PDF signalés", () => {
  const byId = (id: string) => LIBRARY.find((r) => r.id === id)!;
  assert.equal(formatLine(byId("sigmaths-bac-c"), "fr"), "PDF · 195 p.");
  assert.equal(formatLine(byId("aops-pamo"), "fr"), "Site web");
  assert.ok(isHeavy(byId("exo7")));
  assert.ok(isHeavy(byId("animath-valbonne")));
  assert.ok(!isHeavy(byId("olympiades-mauritanie-2021")));
});

let failed = 0;
for (const [name, fn] of tests) {
  try {
    fn();
    console.log(`✓ ${name}`);
  } catch (e) {
    failed++;
    console.log(`✗ ${name}\n   ${(e as Error).message}`);
  }
}
console.log(`\n${tests.length - failed}/${tests.length} tests OK`);
if (failed) process.exit(1);
