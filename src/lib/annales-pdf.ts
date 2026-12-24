/**
 * Annales en PDF : noms de fichiers acceptés, libellés, et lien vers le sujet
 * officiel d'une épreuve.
 *
 * Depuis décembre 2026, l'élève ne voit plus les énoncés d'annales retapés en
 * LaTeX/KaTeX : il ouvre le sujet en PDF. Le texte reste stocké (recherche,
 * reconnaissance d'une photo, indices) mais ne lui est plus renvoyé.
 *
 *   - maths, physique-chimie et SVT : PDF rangés par le rag-service, relayés par
 *     /api/bac/annales-<maths|pc|svt>/pdf/<fichier> ;
 *   - maths, quand l'archive n'a pas le sujet : lien vers le PDF de
 *     maurimath.net (rien n'est recopié chez BacUp), même liste que l'appli
 *     (lib/bacPapers.ts de la branche mobile).
 *
 * Sans dépendance ni « server-only » : utilisé par le serveur, les composants
 * et les tests (node --test src/lib/annales-pdf.test.ts).
 */

export type PdfMatiere = "maths" | "pc" | "svt";
export type PdfSession = "normale" | "complementaire";
/** Mention portée par le nom du fichier. */
export type PdfNote = "nonofficiel" | "ressaisi" | null;

export const PDF_MATIERES: Record<PdfMatiere, { prefix: string; route: string }> = {
  maths: { prefix: "MATH", route: "annales-maths" },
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

/** Chemin du PDF sur le site (relatif : l'appli le préfixe par l'adresse du site).
 *  `version` : l'appareil garde alors le PDF sans jamais le redemander. Jamais
 *  dans les réponses lues par l'appli, qui refuse une adresse avec « ? ». */
export function annalePdfPath(matiere: PdfMatiere, file: string, version?: string): string {
  const path = `/api/bac/${PDF_MATIERES[matiere].route}/pdf/${encodeURIComponent(file)}`;
  return version ? `${path}?v=${encodeURIComponent(version)}` : path;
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

/** Un fichier d'un index : PDF rangé par BacUp (file), ou lien d'un autre site (url, source). */
export type PdfIndexFile = { file: string; note?: PdfNote; url?: string; source?: string };

export type PdfIndexYear = {
  annee: number;
  sessions: {
    session: PdfSession;
    sujets: (PdfIndexFile & { bytes?: number })[];
    corriges: (PdfIndexFile & { bytes?: number })[];
  }[];
};

export type PdfIndex = { years: PdfIndexYear[] };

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
  return (s?.[kind] ?? []).flatMap((f): PdfLink[] => {
    if (f.url && MAURIMATH_URL.test(f.url)) return [{ url: f.url, source: "maurimath.net" }];
    if (!isAnnalePdfFile(matiere, f.file)) return [];
    return [{ url: annalePdfPath(matiere, f.file), source: "BacUp", note: f.note ?? noteOf(f.file) }];
  });
}

// ── Maths : sujets de maurimath.net (relevés le 15 décembre 2026) ───────────

const SBAC = "https://maurimath.net/documents/sbac/";
const MAURIMATH_URL = /^https:\/\/maurimath\.net\/documents\/sbac\/[^/?#]+\.pdf$/;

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

/** Matière d'un exercice du catalogue → matière des PDF (null : inconnue). */
export function pdfMatiereOf(matiereId: string | null | undefined): PdfMatiere | null {
  const m = (matiereId ?? "").toLowerCase();
  if (!m || m.startsWith("math")) return "maths";
  if (m === "svt" || m.startsWith("science")) return "svt";
  if (m === "pc" || m === "physique" || m === "chimie" || m.startsWith("physique")) return "pc";
  return null;
}

/**
 * Index des maths complété par maurimath.net : chaque session de la liste
 * maurimath dont l'archive BacUp n'a pas le sujet reçoit ce lien.
 */
export function withMaurimath<T extends { years: PdfIndexYear[] }>(index: T, filiere: string): T {
  const years = index.years.map((y) => ({ ...y, sessions: y.sessions.map((s) => ({ ...s, sujets: [...s.sujets] })) }));
  for (const [key, file] of Object.entries(MATHS)) {
    const [f, a, session] = key.split("-") as [string, string, PdfSession];
    if (f !== filiere.toUpperCase()) continue;
    const annee = Number(a);
    let y: PdfIndexYear | undefined = years.find((x) => x.annee === annee);
    if (!y) {
      y = { annee, sessions: [] };
      years.push(y);
    }
    let s = y.sessions.find((x) => x.session === session);
    if (!s) {
      s = { session, sujets: [], corriges: [] };
      y.sessions.push(s);
    }
    if (s.sujets.length === 0) s.sujets.push({ file, url: SBAC + file, source: "maurimath.net", bytes: 0 });
  }
  years.sort((a, b) => b.annee - a.annee);
  for (const y of years) y.sessions.sort((a, b) => (a.session === b.session ? 0 : a.session === "normale" ? -1 : 1));
  return { ...index, years };
}

// ── Corrigés BacUp en PDF ───────────────────────────────────────────────────

/** Un corrigé BacUp : « MATH_C_2019_sn_corrige_nonofficiel.pdf ». */
export type CorrigeBacup = { file: string; bytes: number; v: string };

/** Nom du corrigé BacUp d'une épreuve : ce n'est pas celui du jury, d'où la mention. */
export function corrigeBacupName(matiere: PdfMatiere, filiere: string, annee: number, session: string): string {
  return `${PDF_MATIERES[matiere].prefix}_${filiere.toUpperCase()}_${annee}_${sessionOf(session) === "complementaire" ? "sc" : "sn"}_corrige_nonofficiel.pdf`;
}

/**
 * Index d'une matière complété par les corrigés rédigés par BacUp : une session de
 * la liste reçoit le sien seulement si l'archive n'a aucun corrigé en PDF pour elle.
 */
export function withCorrigesBacup<T extends { years: PdfIndexYear[] }>(
  matiere: PdfMatiere,
  index: T,
  filiere: string,
  files: CorrigeBacup[],
): T {
  const years = index.years.map((y) => ({
    ...y,
    sessions: y.sessions.map((s) => {
      const name = corrigeBacupName(matiere, filiere, y.annee, s.session);
      const f = s.corriges.length === 0 ? files.find((x) => x.file === name) : undefined;
      return f ? { ...s, corriges: [{ ...f, note: "nonofficiel" as const }] } : s;
    }),
  }));
  return { ...index, years };
}
