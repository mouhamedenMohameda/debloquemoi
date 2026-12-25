/**
 * Annales en PDF : maths, physique-chimie et SVT (sans React, testé par lib/annalesPc.test.ts).
 *
 * Même source que le panneau du site (src/app/bac/BacBrowsePdf.tsx) :
 *   GET  /api/bac/annales-<maths|pc|svt>?filiere=C        → années, sessions, sujets, corrigés, recueils
 *   GET  /api/bac/annales-<maths|pc|svt>/pdf/<fichier>    → le PDF (public, sans connexion)
 * En maths, une session que l'archive BacUp n'a pas reçoit un lien maurimath.net
 * (`url`) ; si le site ne répond pas, la liste de la Bibliothèque sert de secours.
 * Le site relaie le rag-service ; l'appli ne parle qu'au site, comme pour les
 * annales de maths.
 *
 * Le nom d'un fichier peut porter la mention « nonofficiel » (corrigé qui
 * n'est pas celui du jury) ou « ressaisi » (sujet retapé) : l'élève la voit.
 */

export type PdfMatiere = "maths" | "pc" | "svt";
export type PdfNote = "nonofficiel" | "ressaisi" | null;
export type PcSession = "normale" | "complementaire";
/** `url` : lien d'un autre site (maurimath.net) à la place d'un PDF rangé par BacUp.
 *  `v` : version du fichier ; la copie du téléphone est bonne tant qu'elle ne change pas. */
export type PcFile = { file: string; bytes: number; note?: PdfNote; url?: string; source?: string; v?: string };
export type PcRecueil = {
  file: string;
  annees: string | null;
  kind: "sujet" | "corrige" | null;
  note?: PdfNote;
  bytes: number;
  v?: string;
};

export type AnnalesPcIndex = {
  years: { annee: number; sessions: { session: PcSession; sujets: PcFile[]; corriges: PcFile[] }[] }[];
  recueils: PcRecueil[];
};

const PREFIX: Record<PdfMatiere, string> = { maths: "MATH", pc: "PC", svt: "SVT" };

/** Seuls les noms rangés par le rag-service (même motif que src/lib/annales-pdf.ts du site). */
export function annalePdfFileRe(matiere: PdfMatiere): RegExp {
  return new RegExp(
    `^${PREFIX[matiere]}_(C|D)_(?:(?:19|20)\\d\\d_(?:sn|sc)_(?:sujet|corrige)|recueil_(?:(?:19|20)\\d\\d-(?:19|20)\\d\\d|annales)(?:_(?:sujet|corrige))?)(?:_(?:nonofficiel|ressaisi))?(?:_[2-9])?\\.pdf$`,
  );
}

export const ANNALE_PC_FILE_RE = annalePdfFileRe("pc");

export function isAnnalePdfFile(matiere: PdfMatiere, file: unknown): file is string {
  return typeof file === "string" && annalePdfFileRe(matiere).test(file);
}

export function isAnnalePcFile(file: unknown): file is string {
  return isAnnalePdfFile("pc", file);
}

export function annalesPdfIndexPath(matiere: PdfMatiere, filiere: string): string {
  return `/api/bac/annales-${matiere}?filiere=${encodeURIComponent(filiere)}`;
}

export function annalesPcIndexPath(filiere: string): string {
  return annalesPdfIndexPath("pc", filiere);
}

/** Adresse complète du PDF sur le site (null si le nom n'est pas un nom rangé). */
export function annalePdfUrl(apiBase: string, matiere: PdfMatiere, file: string): string | null {
  if (!isAnnalePdfFile(matiere, file)) return null;
  return `${apiBase.replace(/\/+$/, "")}/api/bac/annales-${matiere}/pdf/${encodeURIComponent(file)}`;
}

export function annalePcPdfUrl(apiBase: string, file: string): string | null {
  return annalePdfUrl(apiBase, "pc", file);
}

/** Mention lue dans le nom quand le site ne l'envoie pas. */
export function noteOf(file: string): PdfNote {
  if (/_nonofficiel(?:_[2-9])?\.pdf$/.test(file)) return "nonofficiel";
  if (/_ressaisi(?:_[2-9])?\.pdf$/.test(file)) return "ressaisi";
  return null;
}

/** « non officiel » / « ressaisi » à côté du bouton, ou null. */
export function noteLabel(note: PdfNote | undefined, ar = false): string | null {
  if (note === "nonofficiel") return ar ? "غير رسمي" : "non officiel";
  if (note === "ressaisi") return ar ? "مُعاد كتابته" : "ressaisi";
  return null;
}

/** « 1,2 Mo » / « 340 Ko » (arabe : « 1,2 م.ب » / « 340 ك.ب »). */
export function sizeLabel(bytes: number, ar = false): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return "";
  if (bytes >= 1_000_000) return `${(bytes / 1_000_000).toFixed(1).replace(".", ",")} ${ar ? "م.ب" : "Mo"}`;
  return `${Math.max(1, Math.round(bytes / 1000))} ${ar ? "ك.ب" : "Ko"}`;
}

export const PC_SESSION_LABEL: Record<"fr" | "ar", Record<PcSession, string>> = {
  fr: { normale: "Session normale", complementaire: "Session complémentaire" },
  ar: { normale: "الدورة العادية", complementaire: "الدورة التكميلية" },
};

/** « Sujet », « Sujet 2 » quand une session en a plusieurs. */
export function fileLabel(kind: "sujet" | "corrige", index: number, count: number, ar = false): string {
  const base = kind === "sujet" ? (ar ? "الموضوع" : "Sujet") : ar ? "التصحيح" : "Corrigé";
  return count > 1 ? `${base} ${index + 1}` : base;
}

/** « Corrigés 2002–2012 », « Annales 2005–2014 », « Toutes les annales ». */
export function recueilLabel(r: Pick<PcRecueil, "annees" | "kind">, ar = false): string {
  if (!r.annees) return ar ? "كل الحوليات" : "Toutes les annales";
  const what = r.kind === "corrige" ? (ar ? "تصحيحات" : "Corrigés") : ar ? "حوليات" : "Annales";
  return `${what} ${r.annees.replace("-", "–")}`;
}

const MATIERE_NAME: Record<PdfMatiere, { fr: string; ar: string }> = {
  maths: { fr: "Maths", ar: "الرياضيات" },
  pc: { fr: "Physique-chimie", ar: "الفيزياء والكيمياء" },
  svt: { fr: "Sciences naturelles", ar: "العلوم الطبيعية" },
};

/** Titre affiché en haut du lecteur PDF. */
export function pdfTitle(
  filiere: string,
  what: { annee: number; session: PcSession; label: string } | { recueil: string },
  ar = false,
  matiere: PdfMatiere = "pc",
): string {
  const pc = ar ? MATIERE_NAME[matiere].ar : MATIERE_NAME[matiere].fr;
  if ("recueil" in what) return `${pc} · ${ar ? `شعبة ${filiere}` : `Série ${filiere}`} · ${what.recueil}`;
  const sess = ar ? PC_SESSION_LABEL.ar[what.session] : what.session === "normale" ? "SN" : "SC";
  return `${pc} · ${ar ? `باك ${filiere}` : `Bac ${filiere}`} ${what.annee} ${sess} · ${what.label}`;
}

/** Rien à montrer tant qu'aucun PDF n'est rangé côté serveur (comme le site). */
export function isEmptyIndex(index: AnnalesPcIndex | null | undefined): boolean {
  return !!index && index.years.length === 0 && index.recueils.length === 0;
}
