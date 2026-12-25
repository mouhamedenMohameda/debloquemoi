// Tests des annales de physique-chimie (panneau « Mes annales »).
//
//   bun run lib/annalesPc.test.ts

import {
  annalePdfUrl,
  annalesPdfIndexPath,
  isAnnalePdfFile,
  noteLabel,
  noteOf,
  annalePcPdfUrl,
  annalesPcIndexPath,
  fileLabel,
  isAnnalePcFile,
  isEmptyIndex,
  pdfTitle,
  recueilLabel,
  sizeLabel,
} from "./annalesPc";
import { correctionsMarkdown, localMathsIndex, mathSujetLocal, pdfLinks, pdfLinkUrl, sessionCorrections } from "./annaleSujets";
import { isViewablePdfUrl, pdfOrigin } from "./pdfViewer";

let ok = 0;
function check(name: string, cond: boolean) {
  if (!cond) {
    console.error(`ÉCHEC : ${name}`);
    process.exit(1);
  }
  ok++;
}
const eq = (name: string, got: unknown, want: unknown) => {
  if (got !== want) console.error(`  reçu : ${JSON.stringify(got)}\n  voulu : ${JSON.stringify(want)}`);
  check(name, got === want);
};

// Noms acceptés : ceux rangés par le rag-service (scripts/ranger_annales_pc.py).
for (const f of [
  "PC_C_2019_sn_sujet.pdf",
  "PC_D_2024_sc_corrige.pdf",
  "PC_C_2022_sc_sujet_2.pdf",
  "PC_C_recueil_2002-2012_corrige.pdf",
  "PC_D_recueil_2005-2014.pdf",
  "PC_C_recueil_annales.pdf",
]) check(`nom accepté ${f}`, isAnnalePcFile(f));

for (const f of [
  "../etc/passwd",
  "PC_C_2019_sn_sujet.pdf/../x",
  "PC_E_2019_sn_sujet.pdf",
  "PC_C_2019_sn_sujet.PDF",
  "PC_C_2019_sn_sujet_1.pdf",
  "PC_C_19_sn_sujet.pdf",
  "math_C_2019_sn_sujet.pdf",
  "",
  42,
  null,
]) check(`nom refusé ${String(f)}`, !isAnnalePcFile(f));

// Adresses
eq("chemin de l'index", annalesPcIndexPath("C"), "/api/bac/annales-pc?filiere=C");
const url = annalePcPdfUrl("https://bac.radar-mr.com/", "PC_C_2019_sn_sujet.pdf");
eq("adresse du PDF", url, "https://bac.radar-mr.com/api/bac/annales-pc/pdf/PC_C_2019_sn_sujet.pdf");
check("le PDF s'ouvre dans le lecteur de l'appli", isViewablePdfUrl(url));
eq("origine Android = le site", pdfOrigin(url!), "https://bac.radar-mr.com/");
eq("nom inconnu → pas d'adresse", annalePcPdfUrl("https://bac.radar-mr.com", "../secret.pdf"), null);
check("serveur local en http → navigateur", !isViewablePdfUrl(annalePcPdfUrl("http://localhost:3000", "PC_D_2020_sn_sujet.pdf")));

// Tailles
eq("Mo", sizeLabel(1_234_567), "1,2 Mo");
eq("Ko", sizeLabel(340_400), "340 Ko");
eq("au moins 1 Ko", sizeLabel(12), "1 Ko");
eq("arabe", sizeLabel(2_500_000, true), "2,5 م.ب");
eq("taille inconnue", sizeLabel(0), "");

// Libellés
eq("un seul sujet", fileLabel("sujet", 0, 1), "Sujet");
eq("deuxième sujet", fileLabel("sujet", 1, 2), "Sujet 2");
eq("corrigé arabe", fileLabel("corrige", 0, 1, true), "التصحيح");
eq("recueil de corrigés", recueilLabel({ annees: "2002-2012", kind: "corrige" }), "Corrigés 2002–2012");
eq("recueil de sujets", recueilLabel({ annees: "2005-2014", kind: null }), "Annales 2005–2014");
eq("recueil sans années", recueilLabel({ annees: null, kind: null }), "Toutes les annales");
eq("recueil arabe", recueilLabel({ annees: "2005-2014", kind: "corrige" }, true), "تصحيحات 2005–2014");
eq(
  "titre du lecteur",
  pdfTitle("C", { annee: 2019, session: "complementaire", label: "Corrigé" }),
  "Physique-chimie · Bac C 2019 SC · Corrigé",
);
eq(
  "titre du lecteur, arabe",
  pdfTitle("D", { annee: 2024, session: "normale", label: "الموضوع" }, true),
  "الفيزياء والكيمياء · باك D 2024 الدورة العادية · الموضوع",
);
eq("titre d'un recueil", pdfTitle("D", { recueil: "Annales 2005–2014" }), "Physique-chimie · Série D · Annales 2005–2014");

// Panneau caché tant que rien n'est rangé
check("index vide → caché", isEmptyIndex({ years: [], recueils: [] }));
check("chargement → pas caché", !isEmptyIndex(null));
check("recueil seul → affiché", !isEmptyIndex({ years: [], recueils: [{ file: "PC_C_recueil_annales.pdf", annees: null, kind: null, bytes: 1 }] }));

// SVT : mêmes noms, préfixe SVT, mentions « nonofficiel » et « ressaisi »
for (const f of [
  "SVT_D_2019_sn_sujet.pdf",
  "SVT_D_2024_sn_corrige_nonofficiel.pdf",
  "SVT_D_2025_sc_sujet_ressaisi.pdf",
  "SVT_D_recueil_2000-2010_corrige_nonofficiel.pdf",
]) check(`nom SVT accepté ${f}`, isAnnalePdfFile("svt", f));
check("nom PC refusé en SVT", !isAnnalePdfFile("svt", "PC_C_2019_sn_sujet.pdf"));
check("nom SVT refusé en PC", !isAnnalePdfFile("pc", "SVT_D_2019_sn_sujet.pdf"));
check("PC avec mention acceptée", isAnnalePcFile("PC_D_2021_sc_corrige_nonofficiel.pdf"));
eq("index SVT", annalesPdfIndexPath("svt", "D"), "/api/bac/annales-svt?filiere=D");
eq(
  "adresse d'un PDF de SVT",
  annalePdfUrl("https://bac.radar-mr.com", "svt", "SVT_D_2024_sn_corrige_nonofficiel.pdf"),
  "https://bac.radar-mr.com/api/bac/annales-svt/pdf/SVT_D_2024_sn_corrige_nonofficiel.pdf",
);
eq("mention non officiel", noteLabel(noteOf("SVT_D_2024_sn_corrige_nonofficiel.pdf")), "non officiel");
eq("mention ressaisi, arabe", noteLabel(noteOf("SVT_D_2025_sc_sujet_ressaisi.pdf"), true), "مُعاد كتابته");
eq("pas de mention", noteLabel(noteOf("SVT_D_2023_sn_corrige.pdf")), null);
eq("titre SVT", pdfTitle("D", { annee: 2024, session: "normale", label: "Sujet" }, false, "svt"), "Sciences naturelles · Bac D 2024 SN · Sujet");

// Liens « sujets_pdf » envoyés par le site : seules les adresses attendues s'ouvrent
const B = "https://bac.radar-mr.com";
eq("PDF BacUp", pdfLinkUrl(B, "/api/bac/annales-svt/pdf/SVT_D_2019_sn_sujet.pdf"), `${B}/api/bac/annales-svt/pdf/SVT_D_2019_sn_sujet.pdf`);
eq("maurimath", pdfLinkUrl(B, "https://maurimath.net/documents/sbac/BacD2019SN.pdf"), "https://maurimath.net/documents/sbac/BacD2019SN.pdf");
eq("autre site refusé", pdfLinkUrl(B, "https://exemple.com/x.pdf"), null);
eq("nom inconnu refusé", pdfLinkUrl(B, "/api/bac/annales-svt/pdf/..%2Fsecret.pdf"), null);
eq("mauvaise matière refusée", pdfLinkUrl(B, "/api/bac/annales-pc/pdf/SVT_D_2019_sn_sujet.pdf"), null);
eq("pas une chaîne", pdfLinkUrl(B, 42), null);
eq("liste mal formée", pdfLinks([{ url: 1 }, null, { url: "/x", source: "BacUp" }]).length, 1);
eq("pas une liste", pdfLinks(undefined).length, 0);
eq("sujet de maths de secours", mathSujetLocal("C", 2019, "normale")?.url, "https://maurimath.net/documents/sbac/BacC2019SN.pdf");
eq("session complémentaire", mathSujetLocal("D", 2016, "Session complémentaire")?.url, "https://maurimath.net/documents/sbac/BacD2016comp.pdf");
eq("sujet non répertorié", mathSujetLocal("C", 2023, "normale"), null);

// Maths : noms MATH_, et index de secours depuis la Bibliothèque
check("nom de maths accepté", isAnnalePdfFile("maths", "MATH_C_2019_sn_sujet.pdf"));
check("recueil de maths accepté", isAnnalePdfFile("maths", "MATH_C_recueil_2016-2025.pdf"));
check("nom PC refusé en maths", !isAnnalePdfFile("maths", "PC_C_2019_sn_sujet.pdf"));
eq("PDF de maths BacUp", pdfLinkUrl(B, "/api/bac/annales-maths/pdf/MATH_C_2019_sn_sujet.pdf"), `${B}/api/bac/annales-maths/pdf/MATH_C_2019_sn_sujet.pdf`);
eq("index des maths", annalesPdfIndexPath("maths", "C"), "/api/bac/annales-maths?filiere=C");
const loc = localMathsIndex("D");
check("secours : années récentes d'abord", loc.years.every((y, i) => i === 0 || loc.years[i - 1].annee > y.annee));
const d16 = loc.years.find((y) => y.annee === 2016);
eq("secours : deux sessions en 2016", d16?.sessions.map((s) => s.session).join(","), "normale,complementaire");
eq("secours : lien maurimath", d16?.sessions[1].sujets[0].url, "https://maurimath.net/documents/sbac/BacD2016comp.pdf");
check("secours : seulement la série D", !loc.years.some((y) => y.sessions.some((s) => s.sujets.some((f) => /BacC|p\da-/.test(f.url ?? "")))));
eq("titre maths", pdfTitle("C", { annee: 2019, session: "normale", label: "Sujet" }, false, "maths"), "Maths · Bac C 2019 SN · Sujet");

// Corrigé BacUp : corrections de la session, sans énoncé
const rows = [
  { exercice_numero: 1, available: true, correction: "  A  " },
  { exercice_numero: 2, available: false, correction: "caché" },
  { exercice_numero: 3, available: true, correction: null },
  { exercice_numero: "4", available: true, correction: "D" },
];
const cs = sessionCorrections(rows);
eq("corrections gardées", cs.map((c) => c.numero).join(","), "1,4");
eq("une seule page", correctionsMarkdown(cs), "### Exercice 1\n\nA\n\n---\n\n### Exercice 4\n\nD");
eq("arabe", correctionsMarkdown(cs.slice(1), true), "### التمرين 4\n\nD");
eq("rien reçu", sessionCorrections(undefined).length, 0);

console.log(`annalesPc : ${ok} tests OK`);
