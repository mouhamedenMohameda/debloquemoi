/**
 * Annales en PDF : noms acceptés, mentions, lien vers le sujet d'une épreuve.
 * Lancer : node --test src/lib/annales-pdf.test.ts   (Node ≥ 22.18)
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { readdirSync } from "node:fs";

type Mod = typeof import("./annales-pdf");
const m: Mod = await import(new URL("./annales-pdf.ts", import.meta.url).href);

test("noms rangés par le rag-service, et rien d'autre", () => {
  for (const f of [
    "PC_C_2019_sn_sujet.pdf",
    "PC_C_2019_sc_corrige_2.pdf",
    "PC_D_recueil_2005-2014_corrige.pdf",
  ]) assert.ok(m.isAnnalePdfFile("pc", f), f);
  for (const f of [
    "SVT_D_2019_sn_sujet.pdf",
    "SVT_D_2024_sn_corrige_nonofficiel.pdf",
    "SVT_D_2025_sn_sujet_ressaisi_2.pdf",
    "SVT_D_recueil_2000-2010_corrige_nonofficiel.pdf",
  ]) assert.ok(m.isAnnalePdfFile("svt", f), f);
  for (const f of [
    "SVT_D_2019_sn_sujet.pdf", // pas de la PC
    "PC_C_2019_sn_sujet_faux.pdf",
    "../PC_C_2019_sn_sujet.pdf",
    "PC_C_2019_sn_sujet.pdf.exe",
  ]) assert.ok(!m.isAnnalePdfFile("pc", f), f);
  assert.ok(!m.isAnnalePdfFile("svt", "PC_C_2019_sn_sujet.pdf"));
  assert.ok(!m.isAnnalePdfFile("svt", 42));
});

test("mentions lues dans le nom", () => {
  assert.equal(m.noteOf("SVT_D_2024_sn_corrige_nonofficiel.pdf"), "nonofficiel");
  assert.equal(m.noteOf("SVT_D_2025_sn_sujet_ressaisi_2.pdf"), "ressaisi");
  assert.equal(m.noteOf("SVT_D_2023_sn_corrige.pdf"), null);
  assert.equal(m.noteLabel("nonofficiel"), "non officiel");
  assert.equal(m.noteLabel("ressaisi", true), "مُعاد كتابته");
  assert.equal(m.noteLabel(null), null);
});

test("PDF d'une épreuve dans l'index d'une matière", () => {
  const index = {
    years: [
      {
        annee: 2024,
        sessions: [
          {
            session: "normale" as const,
            sujets: [{ file: "SVT_D_2024_sn_sujet.pdf" }],
            corriges: [{ file: "SVT_D_2024_sn_corrige_nonofficiel.pdf", note: "nonofficiel" as const }, { file: "intrus.pdf" }],
          },
        ],
      },
    ],
  };
  assert.deepEqual(m.pdfLinksIn("svt", index, 2024, "Session normale", "sujets"), [
    { url: "/api/bac/annales-svt/pdf/SVT_D_2024_sn_sujet.pdf", source: "BacUp", note: null },
  ]);
  assert.deepEqual(m.pdfLinksIn("svt", index, 2024, "normale", "corriges"), [
    { url: "/api/bac/annales-svt/pdf/SVT_D_2024_sn_corrige_nonofficiel.pdf", source: "BacUp", note: "nonofficiel" },
  ]);
  assert.deepEqual(m.pdfLinksIn("svt", index, 2024, "complementaire", "sujets"), []);
  assert.deepEqual(m.pdfLinksIn("svt", null, 2024, "normale", "sujets"), []);
});

test("sujets de maths : maurimath.net quand ils sont répertoriés", () => {
  assert.deepEqual(m.mathSujet("C", 2019, "normale"), {
    url: "https://maurimath.net/documents/sbac/BacC2019SN.pdf",
    source: "maurimath.net",
  });
  assert.equal(m.mathSujet("d", 2016, "Session complémentaire")?.url, "https://maurimath.net/documents/sbac/BacD2016comp.pdf");
  assert.equal(m.mathSujet("C", 2023, "normale"), null);
});

test("maths : noms MATH_, et maurimath.net quand l'archive n'a pas le sujet", () => {
  assert.ok(m.isAnnalePdfFile("maths", "MATH_C_2019_sn_sujet.pdf"));
  assert.ok(m.isAnnalePdfFile("maths", "MATH_C_recueil_2016-2025.pdf"));
  assert.ok(!m.isAnnalePdfFile("maths", "PC_C_2019_sn_sujet.pdf"));
  const own: { filiere_id: string; years: import("./annales-pdf").PdfIndexYear[]; recueils: never[] } = {
    filiere_id: "C",
    years: [
      {
        annee: 2019,
        sessions: [{ session: "normale" as const, sujets: [{ file: "MATH_C_2019_sn_sujet.pdf", bytes: 9 }], corriges: [] }],
      },
    ],
    recueils: [],
  };
  const idx = m.withMaurimath(own, "C");
  const y19 = idx.years.find((y) => y.annee === 2019)!;
  assert.deepEqual(y19.sessions[0].sujets.map((s) => s.file), ["MATH_C_2019_sn_sujet.pdf"]); // l'archive d'abord
  const y16 = idx.years.find((y) => y.annee === 2016)!;
  assert.deepEqual(y16.sessions.map((s) => s.session), ["normale", "complementaire"]);
  assert.equal(y16.sessions[1].sujets[0].url, "https://maurimath.net/documents/sbac/BacC2016comp.pdf");
  assert.deepEqual(m.pdfLinksIn("maths", idx, 2016, "complementaire", "sujets"), [
    { url: "https://maurimath.net/documents/sbac/BacC2016comp.pdf", source: "maurimath.net" },
  ]);
  assert.deepEqual(m.pdfLinksIn("maths", idx, 2019, "normale", "sujets")[0].url, "/api/bac/annales-maths/pdf/MATH_C_2019_sn_sujet.pdf");
  assert.ok(idx.years.every((y, i) => i === 0 || idx.years[i - 1].annee > y.annee), "années récentes d'abord");
  assert.ok(!idx.years.some((y) => y.sessions.some((s) => s.sujets.some((f) => f.url?.includes("BacD")))), "série D absente");
  // un lien d'un autre site n'est jamais suivi
  const bad = { years: [{ annee: 2019, sessions: [{ session: "normale" as const, sujets: [{ file: "x", url: "https://exemple.com/x.pdf" }], corriges: [] }] }] };
  assert.deepEqual(m.pdfLinksIn("maths", bad, 2019, "normale", "sujets"), []);
});

test("matières", () => {
  assert.equal(m.pdfMatiereOf("svt"), "svt");
  assert.equal(m.pdfMatiereOf("pc"), "pc");
  assert.equal(m.pdfMatiereOf("chimie"), "pc");
  assert.equal(m.pdfMatiereOf("math"), "maths");
  assert.equal(m.pdfMatiereOf("biologie"), null);
});

test("corrigé BacUp en PDF, seulement quand l'archive n'a pas de corrigé", () => {
  const files = ["C_2019_sn", "C_2018_sn", "C_2001_sn", "D_2019_sn"].map((k) => ({ file: `MATH_${k}_corrige_nonofficiel.pdf`, bytes: 5, v: "a1" }));
  const own = {
    years: [
      { annee: 2019, sessions: [{ session: "normale" as const, sujets: [], corriges: [] }, { session: "complementaire" as const, sujets: [], corriges: [] }] },
      { annee: 2018, sessions: [{ session: "normale" as const, sujets: [], corriges: [{ file: "MATH_C_2018_sn_corrige.pdf" }] }] },
    ],
  };
  const idx = m.withCorrigesBacup("maths", own, "c", files);
  assert.deepEqual(idx.years[0].sessions[0].corriges, [{ file: "MATH_C_2019_sn_corrige_nonofficiel.pdf", bytes: 5, v: "a1", note: "nonofficiel" }]);
  assert.deepEqual(idx.years[0].sessions[1].corriges, []);
  assert.deepEqual(idx.years[1].sessions[0].corriges, [{ file: "MATH_C_2018_sn_corrige.pdf" }]);
  assert.equal(idx.years.length, 2, "aucune année ajoutée");
  assert.deepEqual(own.years[0].sessions[0].corriges, [], "index d'origine intact");
  assert.equal(m.corrigeBacupName("pc", "d", 2026, "Session complémentaire"), "PC_D_2026_sc_corrige_nonofficiel.pdf");
});

test("chaque corrigé BacUp rangé a un nom que le site et l'appli acceptent", () => {
  const files = readdirSync(new URL("../../content/corriges-bacup/", import.meta.url));
  assert.ok(files.length > 0);
  for (const f of files) {
    assert.ok(m.isAnnalePdfFile(f.startsWith("PC_") ? "pc" : "maths", f), f);
    assert.match(f, /_corrige_nonofficiel\.pdf$/);
  }
});
