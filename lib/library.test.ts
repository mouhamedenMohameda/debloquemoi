// Tests de la Bibliothèque BacUp (catalogue + recherche + suggestions).
//
//   bun run lib/library.test.ts

import {
  bacPapersFor,
  BACUP_COURSES,
  BACUP_PC_COURSES,
  BACUP_SVT_COURSES,
  COURSE_SUBJECTS,
  coursesOfSubject,
  subjectOf,
  BACUP_COURSES_BASE,
  BAC_PAPERS,
  chaptersWithCourses,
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

test("catalogue : uniquement des PDF, pas de site ni de prépa", () => {
  assert.equal(show(ids(LIBRARY)), show(["sigmaths-bac-c", "sigmaths-bac-d"]));
  for (const r of LIBRARY) {
    assert.equal(r.format, "pdf", `pas un PDF : ${r.id}`);
    assert.ok(/\.pdf$/i.test(r.url), `adresse non PDF : ${r.id}`);
  }
});

test("série D : les annales C sont cachées", () => {
  const d = ids(resourcesFor("bac", { section: "sujets", filiere: "D" }));
  assert.equal(show(d), show(["sigmaths-bac-d"]));
  const all = ids(resourcesFor("bac", { section: "sujets" }));
  assert.equal(all.length, 2);
});

test("recherche : accents, majuscules, plusieurs mots", () => {
  assert.equal(normalize("  Équations   FONCTIONNELLES "), "equations fonctionnelles");
  assert.equal(show(ids(searchLibrary("bac 2011 mauritanie"))), show(["sigmaths-bac-c", "sigmaths-bac-d"]));
  assert.ok(ids(searchLibrary("mauritanie série d")).includes("sigmaths-bac-d"));
  assert.ok(ids(searchLibrary("ANNALES")).includes("sigmaths-bac-c"));
  assert.equal(searchLibrary("zzzz introuvable").length, 0);
  assert.equal(searchLibrary("   ").length, LIBRARY.length);
});

test("recherche en arabe", () => {
  assert.ok(ids(searchLibrary("حوليات")).includes("sigmaths-bac-c"));
});

test("après une correction : le recueil d'annales de sa série", () => {
  assert.equal(show(ids(suggestionsAfterCorrection("C"))), show(["sigmaths-bac-c"]));
  assert.equal(show(ids(suggestionsAfterCorrection("D"))), show(["sigmaths-bac-d"]));
  // Série inconnue : pas d'annales d'une série au hasard.
  assert.equal(show(ids(suggestionsAfterCorrection(null))), show([]));
});

test("poids : gros PDF signalés", () => {
  const byId = (id: string) => LIBRARY.find((r) => r.id === id)!;
  assert.equal(formatLine(byId("sigmaths-bac-c"), "fr"), "PDF · 195 p.");
  assert.ok(isHeavy(byId("sigmaths-bac-c")));
});

// ── Sujets du bac ───────────────────────────────────────────────────────────

test("sujets du bac : 32 PDF maurimath.net, du plus récent au plus ancien", () => {
  assert.equal(BAC_PAPERS.length, 32);
  const seen = new Set<string>();
  for (const p of BAC_PAPERS) {
    assert.ok(!seen.has(p.id), `id en double : ${p.id}`);
    seen.add(p.id);
    assert.ok(p.series === "C" || p.series === "D", `série : ${p.id}`);
    assert.ok(/[؀-ۿ]/.test(p.title.ar), `titre arabe sans arabe : ${p.id}`);
    for (const f of p.files) {
      assert.ok(isViewablePdfUrl(f.url) && /^https:\/\/maurimath\.net\/documents\/sbac\/[^\s]+\.pdf$/.test(f.url), `adresse : ${f.url}`);
    }
  }
  const all = bacPapersFor(null);
  assert.equal(all[0].year, 2025);
  const years = all.map((p) => p.year);
  assert.equal(show(years), show([...years].sort((a, b) => b - a)));
  assert.ok(bacPapersFor("D").every((p) => p.series === "D"));
  assert.equal(bacPapersFor("C").length + bacPapersFor("D").length, 32);
  assert.equal(BAC_PAPERS.find((p) => p.id === "bac-d-2012-sn")!.files[0].url, "https://maurimath.net/documents/sbac/ahid12%20%281%29.pdf");
});

test("sujets du bac : recherche « bac C 2024 », en arabe", () => {
  assert.equal(show(ids(searchPapers("bac C 2024"))), show(["bac-c-2024-sn"]));
  assert.equal(show(ids(searchPapers("bac D 2022")).sort()), show(["bac-d-2022-sc", "bac-d-2022-sn"]));
  assert.ok(ids(searchPapers("باك 2016")).includes("bac-c-2016-sc"));
});

// ── Cours libres ────────────────────────────────────────────────────────────

test("cours libres : PDF ouverts de niveau lycée, auteur et licence partout", () => {
  assert.equal(CHAPTERS.filter((c) => c.subject === "maths").length, 12);
  assert.equal(CHAPTERS.filter((c) => c.subject === "pc").length, 12);
  assert.equal(CHAPTERS.filter((c) => c.subject === "svt").length, 5);
  assert.equal(new Set(CHAPTERS.map((c) => c.id)).size, CHAPTERS.length);
  for (const ch of CHAPTERS) assert.ok(/[؀-ۿ]/.test(ch.label.ar), `libellé arabe : ${ch.id}`);
  const seen = new Set<string>();
  for (const c of OPEN_COURSES) {
    assert.ok(!seen.has(c.id), `id en double : ${c.id}`);
    seen.add(c.id);
    assert.equal(c.format, "pdf", `pas un PDF : ${c.id}`);
    assert.equal(c.level, "lycee", `pas niveau lycée : ${c.id}`);
    assert.ok(/^https:\/\/[^\s]+\.pdf$/.test(c.url), `adresse non PDF : ${c.id}`);
    assert.ok(c.author.trim() && c.source.trim(), `crédit manquant : ${c.id}`);
    if (c.author === "BacUp") {
      assert.equal(c.licence, undefined, `cours BacUp sans licence libre : ${c.id}`);
    } else {
      assert.ok(c.licence === "CC BY 4.0" || c.licence === "CC BY-SA 4.0", `licence : ${c.id}`);
    }
    assert.ok(c.chapters.length > 0, `sans chapitre : ${c.id}`);
    // Les PDF de frederic-junier.org sont protégés par un mot de passe ; ni site web ni prépa.
    assert.ok(!/frederic-junier\.org|wikiversity|libretexts|immae\.eu/i.test(c.url), `source exclue : ${c.id}`);
  }
});

test("cours libres : chapitres couverts et chapitres vides", () => {
  assert.equal(show(chaptersWithCourses()), show(CHAPTERS.map((c) => c.id)));
  const all = coursesFor(null);
  const ranks = all.map((c) => CHAPTERS.findIndex((x) => x.id === c.chapters[0]));
  assert.equal(show(ranks), show([...ranks].sort((a, b) => a - b)));
  assert.equal(creditLine(OPEN_COURSES.find((c) => c.id === "junier-limites")!), "Frédéric Junier · CC BY-SA 4.0");
  assert.equal(creditLine(BACUP_COURSES[0]), "BacUp");
});

test("cours BacUp : 13 PDF de maths, 12 de physique-chimie, 5 de SVT sur le site BacUp, en tête de chaque chapitre", () => {
  assert.equal(BACUP_COURSES.length, 13);
  assert.equal(BACUP_PC_COURSES.length, 12);
  assert.equal(BACUP_SVT_COURSES.length, 5);
  for (const c of [...BACUP_COURSES, ...BACUP_PC_COURSES, ...BACUP_SVT_COURSES]) {
    assert.ok(/^https:\/\/bac\.radar-mr\.com\/static\/cours\/[a-z-]+-bacup\.pdf$/.test(c.url), `adresse : ${c.url}`);
    assert.ok(c.url.startsWith(BACUP_COURSES_BASE));
    assert.ok(isViewablePdfUrl(c.url), `lecteur : ${c.id}`);
    assert.ok(c.note && /[؀-ۿ]/.test(c.note.ar), `note arabe : ${c.id}`);
    assert.equal(OPEN_COURSES.filter((x) => x.id === c.id).length, 1);
  }
  assert.equal(
    show([...new Set([...BACUP_COURSES, ...BACUP_PC_COURSES, ...BACUP_SVT_COURSES].flatMap((c) => c.chapters))].sort()),
    show(CHAPTERS.map((c) => c.id).sort()),
  );
  for (const ch of CHAPTERS) {
    assert.equal(coursesFor(ch.id)[0].author, "BacUp", `chapitre ${ch.id}`);
  }
  assert.equal(show(ids(coursesFor("fonctions")).slice(0, 2)), show(["bacup-limites-continuite", "bacup-etude-de-fonctions"]));
  assert.ok(ids(searchCourses("bacup coniques")).includes("bacup-coniques"));
  assert.ok(ids(searchCourses("الإحصاء")).includes("bacup-statistique-deux-variables"));
  assert.ok(ids(searchCourses("RLC")).includes("bacup-circuits-rc-rl-rlc"));
  assert.ok(ids(searchCourses("علم المناعة")).includes("bacup-immunologie-svt"));
});

test("cours par matière : chaque matière a ses chapitres et seulement ses cours", () => {
  assert.equal(show(chaptersWithCourses(OPEN_COURSES, "pc")), show(CHAPTERS.filter((c) => c.subject === "pc").map((c) => c.id)));
  assert.equal(show(chaptersWithCourses(OPEN_COURSES, "svt")), show(CHAPTERS.filter((c) => c.subject === "svt").map((c) => c.id)));
  assert.equal(coursesOfSubject("pc").length, 12);
  assert.equal(coursesOfSubject("svt").length, 5);
  assert.equal(coursesOfSubject("maths").length + 17, OPEN_COURSES.length);
  assert.ok(coursesOfSubject("maths").every((c) => subjectOf(c) === "maths"));
  assert.equal(show(ids(coursesFor(null, coursesOfSubject("svt")))), show(ids(BACUP_SVT_COURSES)));
  assert.equal(show(ids(coursesFor("pc-rlc", coursesOfSubject("pc")))), show(["bacup-circuits-rc-rl-rlc"]));
  assert.equal(COURSE_SUBJECTS.length, 3);
});

test("cours libres : recherche par chapitre, auteur, en arabe", () => {
  assert.ok(ids(searchCourses("junier suites")).includes("junier-suites-recurrence"));
  assert.ok(ids(searchCourses("المتتاليات")).includes("junier-suites-recurrence"));
  assert.ok(ids(searchCourses("convexité")).includes("junier-derivation"));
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
      assert.ok(!/frederic-junier\.org|artofproblemsolving|eddirasa|euler\.ac/i.test(f.url), `source exclue : ${f.url}`);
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
  assert.equal(
    show(ids(searchPapers("olympiades mauritanie 2019")).sort()),
    show(["amimaths-recueils-7c", "mrt-2019-t1", "mrt-2019-t2", "mrt-2019-t3"]),
  );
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
