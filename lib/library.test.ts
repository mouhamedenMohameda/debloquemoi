// Tests de la Bibliothèque BacUp (catalogue + recherche + suggestions).
//
//   bun run lib/library.test.ts

import {
  CHAPTERS,
  COMPETITIONS,
  coursesFor,
  creditLine,
  fileLabel,
  LIBRARY,
  OLYMPIAD_PAPERS,
  OPEN_COURSES,
  papersFor,
  searchCourses,
  searchPapers,
  SECTION_ORDER,
  formatLine,
  isHeavy,
  normalize,
  resourcesFor,
  searchLibrary,
  suggestionsAfterCorrection,
} from "./library";
import { isViewablePdfUrl, parsePdfViewerMessage, pdfOrigin, pdfViewerHtml } from "./pdfViewer";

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

// ── Cours libres ────────────────────────────────────────────────────────────

test("cours libres : chaque chapitre a un cours, auteur et licence partout", () => {
  assert.equal(CHAPTERS.length, 12);
  for (const ch of CHAPTERS) assert.ok(coursesFor(ch.id).length > 0, `chapitre vide : ${ch.id}`);
  const seen = new Set<string>();
  for (const c of OPEN_COURSES) {
    assert.ok(!seen.has(c.id), `id en double : ${c.id}`);
    seen.add(c.id);
    assert.ok(/^https:\/\/[^\s]+$/.test(c.url), `adresse non https : ${c.id}`);
    assert.ok(c.author.trim() && c.source.trim(), `crédit manquant : ${c.id}`);
    assert.ok(c.licence === "CC BY 4.0" || c.licence === "CC BY-SA 4.0", `licence : ${c.id}`);
    assert.ok(c.chapters.length > 0, `sans chapitre : ${c.id}`);
    // Pas de sources non commerciales ou sans licence.
    assert.ok(!/exo7|khanacademy|maths-et-tiques|skyost|calculus/i.test(c.url), `source exclue : ${c.id}`);
  }
});

test("cours libres : lycée avant prépa, rangés par chapitre", () => {
  const coniques = coursesFor("coniques");
  assert.equal(coniques[0].id, "openstax-geometrie-analytique");
  const all = coursesFor(null);
  const ranks = all.map((c) => CHAPTERS.findIndex((x) => x.id === c.chapters[0]));
  assert.equal(show(ranks), show([...ranks].sort((a, b) => a - b)));
  assert.equal(creditLine(OPEN_COURSES.find((c) => c.id === "bouya-coniques")!), "Ismaël Bouya · CC BY-SA 4.0");
  assert.ok(coursesFor("equadiff").some((c) => c.id === "junier-primitives-equadiff"));
});

test("cours libres : recherche par chapitre, auteur, en arabe", () => {
  assert.ok(ids(searchCourses("coniques")).includes("bouya-coniques"));
  assert.ok(ids(searchCourses("junier suites")).includes("junier-suites-recurrence"));
  assert.ok(ids(searchCourses("المخروطيات")).includes("bouya-coniques"));
  assert.ok(ids(searchCourses("similitudes")).includes("wikiv-similitude"));
  assert.equal(searchCourses("zzzz").length, 0);
});

// ── Sujets d'olympiades en PDF ──────────────────────────────────────────────

test("sujets PDF : adresses https en .pdf, ids uniques, chaque concours rempli", () => {
  const seen = new Set<string>();
  for (const p of OLYMPIAD_PAPERS) {
    assert.ok(!seen.has(p.id), `id en double : ${p.id}`);
    seen.add(p.id);
    assert.ok(p.files.length > 0, `sans fichier : ${p.id}`);
    assert.ok(/[؀-ۿ]/.test(p.title.ar), `titre arabe sans arabe : ${p.id}`);
    for (const f of p.files) {
      assert.ok(isViewablePdfUrl(f.url), `adresse non https : ${f.url}`);
      assert.ok(/\.pdf$/i.test(f.url), `pas un PDF : ${f.url}`);
      assert.ok(!/\s/.test(f.url), `espace non encodé : ${f.url}`);
    }
  }
  for (const c of COMPETITIONS) assert.ok(papersFor(c.id).length > 0, `concours vide : ${c.id}`);
});

test("sujets PDF : OIM 2006 à 2026 en français et en arabe, shortlist jusqu'à 2025", () => {
  const imo = papersFor("imo");
  assert.equal(imo.length, 21);
  assert.equal(imo[0].year, 2026);
  const y2018 = imo.find((p) => p.year === 2018)!;
  assert.equal(
    show(y2018.files.map((f) => f.url)),
    show([
      "https://www.imo-official.org/assets/documents/problems/2018/2018_fre.pdf",
      "https://www.imo-official.org/assets/documents/problems/2018/2018_ara.pdf",
      "https://www.imo-official.org/assets/documents/problems/2018/2018_eng.pdf",
      "https://www.imo-official.org/assets/documents/problems/2018/IMO2018SL.pdf",
    ]),
  );
  assert.ok(!imo[0].files.some((f) => f.kind === "shortlist"), "pas de shortlist 2026");
  assert.equal(fileLabel(y2018.files[1], "fr"), "Sujet · AR");
});

test("sujets PDF : Mauritanie 7C, noms de fichiers encodés", () => {
  const mrt = papersFor("mauritanie");
  assert.ok(mrt.length >= 20);
  const t1 = mrt.find((p) => p.id === "mrt-2020-t1")!;
  assert.equal(t1.files[1].url, "https://maurimath.net/documents/Olympiades/Corrig%C3%A9Olympiades7cT1M2020%20.pdf");
  const y2024 = mrt.find((p) => p.id === "mrt-2024-t1")!;
  assert.equal(y2024.files[0].url, "https://maurimath.net/documents/Olympiades/Corrig%C3%A9%26Bar%C3%A8meT1OlympMaths7C2024.pdf");
  // Du plus récent au plus ancien.
  const years = mrt.map((p) => p.year);
  assert.equal(show(years), show([...years].sort((a, b) => b - a)));
});

test("sujets PDF : recherche « OIM 2015 », « Mauritanie 2019 », année scolaire", () => {
  assert.equal(show(ids(searchPapers("OIM 2015"))), show(["imo-2015"]));
  assert.ok(ids(searchPapers("IMO 2015")).includes("imo-2015"));
  assert.equal(show(ids(searchPapers("mauritanie 2019")).sort()), show(["amimaths-recueils-7c", "mrt-2019-t1", "mrt-2019-t2", "mrt-2019-t3"]));
  assert.ok(ids(searchPapers("موريتانيا 2018")).includes("mrt-2018-t3"));
  assert.ok(ids(searchPapers("PAMO 2024")).includes("pamo-2024"));
  // Les tests 2024-2025 se trouvent avec 2024 comme avec 2025.
  assert.ok(ids(searchPapers("tests 2024")).includes("ofm-tests-2025"));
  assert.ok(ids(searchPapers("tests 2025")).includes("ofm-tests-2025"));
});

// ── Lecteur PDF ─────────────────────────────────────────────────────────────

test("lecteur PDF : adresses acceptées, origine, page Android sûre", () => {
  assert.ok(isViewablePdfUrl("https://maurimath.net/documents/Olympiades/Olymp7C19T1.pdf"));
  assert.ok(!isViewablePdfUrl("http://maurimath.net/a.pdf"));
  assert.ok(!isViewablePdfUrl("javascript:alert(1)"));
  assert.ok(!isViewablePdfUrl(undefined));
  assert.equal(pdfOrigin("https://www.IMO-official.org/assets/x.pdf"), "https://www.imo-official.org/");
  const html = pdfViewerHtml('https://example.org/a.pdf?x="</script><script>alert(1)</script>');
  assert.ok(!html.includes("</script><script>alert(1)"), "adresse non échappée");
  assert.ok(html.includes("isEvalSupported: false"), "polices sans eval");
  assert.equal(show(parsePdfViewerMessage('{"type":"loaded","pages":3}')), show({ type: "loaded", pages: 3 }));
  assert.equal(parsePdfViewerMessage("n'importe quoi"), null);
  assert.equal(parsePdfViewerMessage('{"type":"autre"}'), null);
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
