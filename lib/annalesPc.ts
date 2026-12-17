/**
 * Annales de physique-chimie en PDF (sans React, testé par lib/annalesPc.test.ts).
 *
 * Même source que le panneau du site (src/app/bac/BacBrowsePc.tsx) :
 *   GET  /api/bac/annales-pc?filiere=C        → années, sessions, sujets, corrigés, recueils
 *   GET  /api/bac/annales-pc/pdf/<fichier>    → le PDF (public, sans connexion)
 * Le site relaie le rag-service ; l'appli ne parle qu'au site, comme pour les
 * annales de maths.
 */

export type PcSession = "normale" | "complementaire";
export type PcFile = { file: string; bytes: number };
export type PcRecueil = { file: string; annees: string | null; kind: "sujet" | "corrige" | null; bytes: number };

export type AnnalesPcIndex = {
  years: { annee: number; sessions: { session: PcSession; sujets: PcFile[]; corriges: PcFile[] }[] }[];
  recueils: PcRecueil[];
};

/** Seuls les noms rangés par le rag-service (même motif que src/lib/catalog.ts du site). */
export const ANNALE_PC_FILE_RE =
  /^PC_(C|D)_(?:(?:19|20)\d\d_(?:sn|sc)_(?:sujet|corrige)|recueil_(?:(?:19|20)\d\d-(?:19|20)\d\d|annales)(?:_(?:sujet|corrige))?)(?:_[2-9])?\.pdf$/;

export function isAnnalePcFile(file: unknown): file is string {
  return typeof file === "string" && ANNALE_PC_FILE_RE.test(file);
}

export function annalesPcIndexPath(filiere: string): string {
  return `/api/bac/annales-pc?filiere=${encodeURIComponent(filiere)}`;
}

/** Adresse complète du PDF sur le site (null si le nom n'est pas un nom rangé). */
export function annalePcPdfUrl(apiBase: string, file: string): string | null {
  if (!isAnnalePcFile(file)) return null;
  return `${apiBase.replace(/\/+$/, "")}/api/bac/annales-pc/pdf/${encodeURIComponent(file)}`;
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

/** Titre affiché en haut du lecteur PDF. */
export function pdfTitle(
  filiere: string,
  what: { annee: number; session: PcSession; label: string } | { recueil: string },
  ar = false,
): string {
  const pc = ar ? "الفيزياء والكيمياء" : "Physique-chimie";
  if ("recueil" in what) return `${pc} · ${ar ? `شعبة ${filiere}` : `Série ${filiere}`} · ${what.recueil}`;
  const sess = ar ? PC_SESSION_LABEL.ar[what.session] : what.session === "normale" ? "SN" : "SC";
  return `${pc} · ${ar ? `باك ${filiere}` : `Bac ${filiere}`} ${what.annee} ${sess} · ${what.label}`;
}

/** Rien à montrer tant qu'aucun PDF n'est rangé côté serveur (comme le site). */
export function isEmptyIndex(index: AnnalesPcIndex | null | undefined): boolean {
  return !!index && index.years.length === 0 && index.recueils.length === 0;
}
