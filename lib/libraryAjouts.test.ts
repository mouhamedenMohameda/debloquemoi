// Tests de `libraryAjouts.ts` : la liste des ajouts du site, contrôlée avant affichage.
//
//   bun run lib/libraryAjouts.test.ts     (ou: npm test)

import { AJOUTS_VIDES, lireAjouts } from "./libraryAjouts";
import { coursesFor, coursesOfSubject, OPEN_COURSES, papersFor, OLYMPIAD_PAPERS } from "./library";

const BASE = "https://bac.radar-mr.com";
const F1 = "/api/bibliotheque/fichier/0123456789abcdef01234567.pdf";
const F2 = "/api/bibliotheque/fichier/89abcdef0123456789abcdef.pdf";
let passed = 0;
const failures: string[] = [];

function same(name: string, got: unknown, want: unknown): void {
  const g = JSON.stringify(got);
  const w = JSON.stringify(want);
  if (g === w) passed++;
  else failures.push(`${name} : attendu ${w}, obtenu ${g}`);
}

const COURS = {
  id: "ajout-a0123456789ab",
  chapters: ["pc-newton"],
  title: "Lois de Newton, exercices",
  author: "BacUp",
  source: "BacUp",
  url: F1,
  format: "pdf",
  level: "lycee",
  note: { fr: "Terminale C.", ar: "السنة النهائية C." },
};
const OLYMPIADE = {
  id: "ajout-a0123456789ac",
  competition: "mauritanie",
  year: 2026,
  title: { fr: "Olympiade nationale", ar: "الأولمبياد الوطنية" },
  source: "BacUp",
  files: [
    { kind: "sujet", lang: "FR", url: F1 },
    { kind: "corrige", lang: "FR", url: F2 },
  ],
};

const lu = lireAjouts({ cours: [COURS], olympiades: [OLYMPIADE] }, `${BASE}/`);
same("cours lu", lu.cours.length, 1);
same("adresse complète", lu.cours[0]?.url, `${BASE}${F1}`);
same("olympiade lue", lu.olympiades[0]?.files.map((f) => f.url), [`${BASE}${F1}`, `${BASE}${F2}`]);

same("réponse vide", lireAjouts(null, BASE), AJOUTS_VIDES);
same("réponse d'erreur", lireAjouts({ error: "x" }, BASE), AJOUTS_VIDES);
same("autre site refusé", lireAjouts({ cours: [{ ...COURS, url: "https://exemple.com/x.pdf" }] }, BASE).cours, []);
same("adresse avec ../ refusée", lireAjouts({ cours: [{ ...COURS, url: "/api/bibliotheque/fichier/../../x.pdf" }] }, BASE).cours, []);
same("chapitre inconnu refusé", lireAjouts({ cours: [{ ...COURS, chapters: ["inconnu"] }] }, BASE).cours, []);
same("concours inconnu refusé", lireAjouts({ olympiades: [{ ...OLYMPIADE, competition: "x" }] }, BASE).olympiades, []);
same("fichier douteux : sujet entier refusé", lireAjouts({ olympiades: [{ ...OLYMPIADE, files: [{ kind: "sujet", lang: "FR", url: "javascript:x" }] }] }, BASE).olympiades, []);
same("une fiche douteuse n'empêche pas les autres", lireAjouts({ cours: [{}, COURS] }, BASE).cours.length, 1);

// Fusion comme dans l'onglet Bibliothèque : l'ajout en tête de son chapitre et de son concours.
const tous = [...lu.cours, ...OPEN_COURSES];
same("cours ajouté dans sa matière", coursesOfSubject("pc", tous).some((c) => c.id === COURS.id), true);
same("cours ajouté en tête du chapitre", coursesFor("pc-newton", coursesOfSubject("pc", tous))[0]?.id, COURS.id);
same("olympiade ajoutée en tête de l'année", papersFor("mauritanie", [...lu.olympiades, ...OLYMPIAD_PAPERS])[0]?.id, OLYMPIADE.id);

if (failures.length) {
  console.error(failures.join("\n"));
  console.error(`${failures.length} échec(s), ${passed} réussi(s)`);
  process.exit(1);
}
console.log(`libraryAjouts : ${passed} tests réussis`);
