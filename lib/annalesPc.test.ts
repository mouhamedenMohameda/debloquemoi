// Tests des annales de physique-chimie (panneau « Mes annales »).
//
//   bun run lib/annalesPc.test.ts

import {
  annalePcPdfUrl,
  annalesPcIndexPath,
  fileLabel,
  isAnnalePcFile,
  isEmptyIndex,
  pdfTitle,
  recueilLabel,
  sizeLabel,
} from "./annalesPc";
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

console.log(`annalesPc : ${ok} tests OK`);
