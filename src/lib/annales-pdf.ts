/**
 * Annales en PDF : noms de fichiers acceptés, libellés, et lien vers le sujet
 * officiel d'une épreuve.
 *
 * Depuis décembre 2026, l'élève ne voit plus les énoncés d'annales retapés en
 * LaTeX/KaTeX : il ouvre le sujet en PDF. Le texte reste stocké (recherche,
 * reconnaissance d'une photo, indices) mais ne lui est plus renvoyé.
 *
 *   - physique-chimie et SVT : PDF rangés par le rag-service, relayés par
 *     /api/bac/annales-pc/pdf/<fichier> et /api/bac/annales-svt/pdf/<fichier> ;
 *   - maths : lien vers le PDF de maurimath.net (rien n'est recopié chez BacUp),
 *     même liste que l'appli (lib/bacPapers.ts de la branche mobile).
 *
 * Sans dépendance ni « server-only » : utilisé par le serveur, les composants
 * et les tests (node --test src/lib/annales-pdf.test.ts).
 */

export type PdfMatiere = "pc" | "svt";
export type PdfSession = "normale" | "complementaire";
/** Mention portée par le nom du fichier. */
export type PdfNote = "nonofficiel" | "ressaisi" | null;

export const PDF_MATIERES: Record<PdfMatiere, { prefix: string; route: string }> = {
  pc: { prefix: "PC", route: "annales-pc" },
  svt: { prefix: "SVT", route: "annales-svt" },
};

/** Même motif que annales_pdf.py du rag-service (et rien d'autre). */
export function annalePdfFileRe(matiere: PdfMatiere): RegExp {
  const p = PDF_MATIERES[matiere].prefix;
  return new RegExp(
    `^${p}_(C|D)_(?:(?:19|20)\\d\\d_(?:sn|sc)_(?:sujet|corrige)|recueil_(?:(?:19|20)\\d\\d-(?:19|20)\\d\\d|annales)(?:_(?:sujet|corrige))?)(?:_(?:nonofficiel|ressaisi))?(?:_[2-9])?\\.pdf$`,
  );
}

export function isAnnalePdfFile(matiere: PdfMatiere, file: unknown): file is string {
  return typeof file === "string" && annalePdfFileRe(matiere).test(file);
}

/** Chemin du PDF sur le site (relatif : l'appli le préfixe par l'adresse du site). */
export function annalePdfPath(matiere: PdfMatiere, file: string): string {
  return `/api/bac/${PDF_MATIERES[matiere].route}/pdf/${encodeURIComponent(file)}`;
}

/** Mention lue dans le nom, au cas où le rag-service ne l'envoie pas encore. */
export function noteOf(file: string): PdfNote {
  if (/_nonofficiel(?:_[2-9])?\.pdf$/.test(file)) return "nonofficiel";
  if (/_ressaisi(?:_[2-9])?\.pdf$/.test(file)) return "ressaisi";
  return null;
}

/** « non officiel » / « ressaisi » à côté du bouton, ou rien. */
export function noteLabel(note: PdfNote | undefined, ar = false): string | null {
  if (note === "nonofficiel") return ar ? "غير رسمي" : "non officiel";
  if (note === "ressaisi") return ar ? "مُعاد كتابته" : "ressaisi";
  return null;
}

/** Un PDF à ouvrir pour une épreuve : sujet ou corrigé. */
export type PdfLink = {
  /** « /api/bac/… » (PDF rangé par BacUp) ou adresse complète (maurimath.net). */
  url: string;
  /** Site d'origine, montré sous le bouton. */
  source: "BacUp" | "maurimath.net";
  note?: PdfNote;
};

export type PdfIndex = {
  years: {
    annee: number;
    sessions: {
      session: PdfSession;
      sujets: { file: string; note?: PdfNote }[];
      corriges: { file: string; note?: PdfNote }[];
    }[];
  }[];
};

function sessionOf(s: string): PdfSession {
  return /compl/i.test(s) ? "complementaire" : "normale";
}

/** Les PDF (sujets ou corrigés) d'une épreuve dans l'index d'une matière. */
export function pdfLinksIn(
  matiere: PdfMatiere,
  index: PdfIndex | null | undefined,
  annee: number,
  session: string,
  kind: "sujets" | "corriges",
): PdfLink[] {
  const s = index?.years.find((y) => y.annee === annee)?.sessions.find((x) => x.session === sessionOf(session));
  return (s?.[kind] ?? [])
    .filter((f) => isAnnalePdfFile(matiere, f.file))
    .map((f) => ({ url: annalePdfPath(matiere, f.file), source: "BacUp" as const, note: f.note ?? noteOf(f.file) }));
}

// ── Maths : sujets de maurimath.net (relevés le 15 décembre 2026) ───────────

const SBAC = "https://maurimath.net/documents/sbac/";

/** clé « C-2019-normale » → fichier sur maurimath.net. */
const MATHS: Record<string, string> = {
  "C-2025-normale": "BacC2025SN.pdf",
  "D-2025-normale": "BacD2025SN.pdf",
  "C-2024-normale": "SujetBacC2024SN.pdf",
  "D-2024-normale": "SujetBacD2024SN.pdf",
  "C-2022-normale": "BacCExpSN2022.pdf",
  "C-2022-complementaire": "BacCExpSC2022.pdf",
  "D-2022-normale": "BacDExpSN2022.pdf",
  "D-2022-complementaire": "BacDExpSC2022.pdf",
  "C-2021-normale": "BacC2021SN.pdf",
  "D-2021-normale": "BacD2021SN.pdf",
  "C-2020-normale": "BacC2020sn.pdf",
  "D-2020-normale": "BacD2020sn.pdf",
  "C-2019-normale": "BacC2019SN.pdf",
  "D-2019-normale": "BacD2019SN.pdf",
  "C-2018-normale": "MathsBacC18.pdf",
  "D-2018-normale": "MathsBacD18.pdf",
  "C-2017-normale": "MathsBacC2017sn.pdf",
  "C-2016-normale": "BacC2016sn.pdf",
  "C-2016-complementaire": "BacC2016comp.pdf",
  "D-2016-normale": "BacD2016sn.pdf",
  "D-2016-complementaire": "BacD2016comp.pdf",
  "C-2015-normale": "p2a-2015n.pdf",
  "C-2015-complementaire": "p3a-2015c.pdf",
  "D-2015-normale": "BacD2015sn.pdf",
  "D-2015-complementaire": "BacD2015sc.pdf",
  "C-2014-normale": "p4a-2014n.pdf",
  "C-2014-complementaire": "p5a-2014c.pdf",
  "C-2013-normale": "p6a-2013n.pdf",
  "C-2013-complementaire": "p7a-2013c.pdf",
  "C-2012-normale": "p8a-2012n.pdf",
  "C-2012-complementaire": "p9a-2012c.pdf",
  "D-2012-normale": "ahid12%20%281%29.pdf",
};

/** Sujet de maths en PDF (maurimath.net), ou null s'il n'est pas répertorié. */
export function mathSujet(filiere: string, annee: number, session: string): PdfLink | null {
  const f = MATHS[`${filiere.toUpperCase()}-${annee}-${sessionOf(session)}`];
  return f ? { url: SBAC + f, source: "maurimath.net" } : null;
}

/** Matière d'un exercice du catalogue → matière des PDF (null pour les maths). */
export function pdfMatiereOf(matiereId: string | null | undefined): PdfMatiere | null {
  const m = (matiereId ?? "").toLowerCase();
  if (m === "svt" || m.startsWith("science")) return "svt";
  if (m === "pc" || m === "physique" || m === "chimie" || m.startsWith("physique")) return "pc";
  return null;
}

/** Les corrections rédigées de SVT ne sont pas montrées : aucune n'est encore vérifiée. */
export function hidesStoredCorrection(matiereId: string | null | undefined): boolean {
  return pdfMatiereOf(matiereId) === "svt";
}
