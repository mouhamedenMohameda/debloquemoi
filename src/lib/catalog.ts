/**
 * Client serveur du catalogue élève (rag-service /catalog/*).
 *
 * Server-only : utilise la clé S2S. Seul le contenu des chapitres PUBLIÉS est
 * renvoyé par le rag-service ; un chapitre en brouillon répond
 * « Pas encore disponible ».
 */
import "server-only";

import { replaceFigureBlocks } from "./figure";
import type { BacQuestions, CoursFiches } from "./prompts";
import { withAnnaleFigures } from "./sub-questions";
import { FIGURES_ANNALES } from "@/data/figures-annales";
import { annalePdfFileRe, PDF_MATIERES, type PdfMatiere, type PdfNote } from "./annales-pdf";

const BASE = process.env.RAG_SERVICE_URL ?? "http://127.0.0.1:8001";
const S2S_KEY = process.env.RAG_S2S_KEY ?? "";

export type AnalyzeOccurrence = {
  id: string;
  annee: number;
  session: string;
  exercice_numero: string | number;
  chapitre: string;
  enonce: string;
  correction: string | null;
  /** faux = correction rédigée sans corrigé officiel (affichée « non vérifié »). */
  correction_officielle?: boolean;
};

export type AnalyzeNotion = {
  notion_id: string;
  label: string;
  lesson: string | null;
  years: number[];
  occurrences: AnalyzeOccurrence[];
};

export type AnalyzeResult = {
  status: "matched" | "detected" | "not_published" | "unknown";
  filiere_id: string;
  best_score: number;
  matiere_id?: string;
  chapitre?: string | null;
  message?: string;
  exercise?: {
    id: string;
    annee: number;
    session: string;
    exercice_numero: string | number;
    score: number;
    enonce: string;
    correction: string | null;
  /** faux = correction rédigée sans corrigé officiel (affichée « non vérifié »). */
  correction_officielle?: boolean;
  } | null;
  notions?: AnalyzeNotion[];
  other_notions?: { notion_id: string; label: string }[];
};

export class CatalogError extends Error {
  constructor(public status: number, message: string) {
    super(message);
  }
}

/**
 * `statement` = l'énoncé seul (sans la copie de l'élève) : rag-service s'en sert
 * pour vérifier strictement qu'un sujet reconnu est bien le même exercice
 * (mêmes formules, mêmes questions) avant de servir son corrigé.
 */
/**
 * Corrections enregistrées : les blocs ```figure (description écrite dans
 * l'espace admin) deviennent l'image dessinée par le site, sur le web comme
 * dans l'app, et dans la correction servie par /api/hint.
 */
function drawn(text: string | null): string | null {
  return text && text.includes("```") ? replaceFigureBlocks(text).text : text;
}

/** Correction d'une annale : figures relues ajoutées (FIGURES_ANNALES=on), puis dessinées. */
function drawnCorrection(id: string | undefined, text: string | null): string | null {
  const on = (process.env.FIGURES_ANNALES ?? "off").trim().toLowerCase() === "on";
  return drawn(on && id ? withAnnaleFigures(text, FIGURES_ANNALES[id]) : text);
}

export async function analyzeExercise(filiere: string, text: string, statement?: string): Promise<AnalyzeResult> {
  if (!S2S_KEY) throw new CatalogError(500, "RAG_S2S_KEY non configurée côté Next.js.");
  const res = await fetch(`${BASE}/catalog/analyze`, {
    method: "POST",
    headers: { "X-Api-Key": S2S_KEY, "Content-Type": "application/json" },
    body: JSON.stringify(statement ? { filiere, text, statement } : { filiere, text }),
    cache: "no-store",
    signal: AbortSignal.timeout(CATALOG_TIMEOUT_MS),
  });
  if (!res.ok) {
    const t = await res.text().catch(() => "");
    throw new CatalogError(res.status, t || res.statusText);
  }
  const out = (await res.json()) as AnalyzeResult;
  if (out.exercise) out.exercise = { ...out.exercise, enonce: drawn(out.exercise.enonce) ?? "", correction: drawnCorrection(out.exercise.id, out.exercise.correction) };
  return out;
}

// ── Questions déjà tombées au bac (réponse du corrigé) et définitions ──────

export type { BacQuestions, BacQuestionMatch, BacDefinition } from "./prompts";

const QUESTIONS_TIMEOUT_MS = 4000;
/** Reconnaissance et recherche (calcul local du rag-service, sans IA) : quelques
 *  centaines de ms d'habitude ; au-delà de 15 s, le service est en panne. */
const CATALOG_TIMEOUT_MS = 15_000;
/** Listes d'annales (lecture de fichiers) : au-delà de 10 s, le service est en panne. */
const BROWSE_TIMEOUT_MS = 10_000;

/**
 * Questions de l'exercice déjà tombées au bac, avec la réponse de leur corrigé
 * (officiel ou non, données identiques ou non), les définitions du bac demandées,
 * le chapitre et la forme du correcteur pour les types de questions (rag-service
 * POST /catalog/questions, mêmes en-têtes qu'analyzeExercise). Seuls les
 * exercices validés des chapitres publiés de la série répondent.
 * Tolérant aux erreurs : `null` si le service est absent, lent ou en erreur
 * (la correction se fait alors sans).
 */
export async function matchQuestions(
  filiere: string,
  text: string,
  matiere?: "math" | "pc" | "svt",
): Promise<BacQuestions | null> {
  if (!S2S_KEY || !text || text.trim().length < 3) return null;
  try {
    const res = await fetch(`${BASE}/catalog/questions`, {
      method: "POST",
      headers: { "X-Api-Key": S2S_KEY, "Content-Type": "application/json" },
      body: JSON.stringify(matiere ? { filiere, text: text.slice(0, 20000), matiere } : { filiere, text: text.slice(0, 20000) }),
      cache: "no-store",
      signal: AbortSignal.timeout(QUESTIONS_TIMEOUT_MS),
    });
    if (!res.ok) {
      console.error(`[catalog] /catalog/questions : HTTP ${res.status}`);
      return null;
    }
    const out = (await res.json()) as BacQuestions;
    if (!out || !Array.isArray(out.questions) || !Array.isArray(out.definitions)) return null;
    return out;
  } catch (e) {
    console.error("[catalog] /catalog/questions indisponible", e instanceof Error ? e.message : e);
    return null;
  }
}

// ── Recherche par question écrite (V1) ─────────────────────────────────────

export type SearchHit = {
  id: string;
  filiere_id: string;
  matiere_id: string;
  annee: number;
  session: string;
  exercice_numero: string | number;
  chapitre: string;
  score: number;
  source: string;
  fichier?: string | null;
  enonce: string;
  correction: string | null;
  /** faux = correction rédigée sans corrigé officiel (affichée « non vérifié »). */
  correction_officielle?: boolean;
};

export type SearchResult = {
  query: string;
  filters: { filiere: string | null; annees: number[]; matiere: string | null; session: string | null };
  chapters_detected: string[];
  results: SearchHit[];
  pending: { filiere_id: string; matiere_id: string; chapitre: string | null; count: number }[];
  pending_total: number;
};

/** Seuls les exercices validés des chapitres publiés sont renvoyés ; les autres
 *  sont seulement comptés (pending). `user` sert au journal des recherches. */
export async function searchExercises(
  filiere: string | null,
  query: string,
  user?: string,
): Promise<SearchResult> {
  if (!S2S_KEY) throw new CatalogError(500, "RAG_S2S_KEY non configurée côté Next.js.");
  const res = await fetch(`${BASE}/catalog/search`, {
    method: "POST",
    headers: { "X-Api-Key": S2S_KEY, "Content-Type": "application/json" },
    body: JSON.stringify({ query, filiere, user }),
    cache: "no-store",
    signal: AbortSignal.timeout(CATALOG_TIMEOUT_MS),
  });
  if (!res.ok) {
    const t = await res.text().catch(() => "");
    throw new CatalogError(res.status, t || res.statusText);
  }
  const out = (await res.json()) as SearchResult;
  out.results = (out.results ?? []).map((r) => ({ ...r, enonce: drawn(r.enonce) ?? "", correction: drawnCorrection(r.id, r.correction) }));
  return out;
}

// ── Parcourir les annales : série → année → session → exercices ────────────

export type AnnalesSession = "normale" | "complementaire";

export type AnnalesIndex = {
  filiere_id: string;
  years: { annee: number; sessions: { session: AnnalesSession; total: number; available: number }[] }[];
};

export type AnnaleRow = {
  id: string;
  exercice_numero: string | number;
  chapitre: string | null;
  /** faux = exercice pas encore vérifié : listé sans texte. */
  available: boolean;
  has_correction?: boolean;
  enonce?: string;
  correction?: string | null;
  correction_officielle?: boolean;
};

export type AnnalesYear = {
  filiere_id: string;
  annee: number;
  sessions: { session: AnnalesSession; exercises: AnnaleRow[] }[];
};

// ── Annales en PDF (physique-chimie, SVT) : série → année → session → sujet / corrigé ──

/** `v` : version du fichier (son ETag), absente avec un ancien rag-service. */
export type AnnalePdfFile = { file: string; bytes: number; note?: PdfNote; v?: string };
export type AnnalePcFile = AnnalePdfFile;

export type AnnalesPdfIndex = {
  filiere_id: string;
  years: {
    annee: number;
    sessions: { session: AnnalesSession; sujets: AnnalePdfFile[]; corriges: AnnalePdfFile[] }[];
  }[];
  recueils: { file: string; annees: string | null; kind: "sujet" | "corrige" | null; note?: PdfNote; bytes: number; v?: string }[];
};
export type AnnalesPcIndex = AnnalesPdfIndex;

/** Nom de PDF de physique-chimie accepté par le rag-service (et rien d'autre). */
export const ANNALE_PC_FILE_RE = annalePdfFileRe("pc");

export async function browseAnnalesPdf(matiere: PdfMatiere, filiere: string): Promise<AnnalesPdfIndex> {
  if (!S2S_KEY) throw new CatalogError(500, "RAG_S2S_KEY non configurée côté Next.js.");
  const res = await fetch(`${BASE}/catalog/${PDF_MATIERES[matiere].route}?${new URLSearchParams({ filiere })}`, {
    headers: { "X-Api-Key": S2S_KEY },
    cache: "no-store",
    signal: AbortSignal.timeout(BROWSE_TIMEOUT_MS),
  });
  if (!res.ok) {
    const t = await res.text().catch(() => "");
    throw new CatalogError(res.status, t || res.statusText);
  }
  return (await res.json()) as AnnalesPdfIndex;
}

/** Le PDF tel que le rag-service le sert (le nom doit déjà être validé).
 *  `extra` : en-têtes de l'élève (version déjà gardée, partie demandée). */
export async function fetchAnnalePdf(matiere: PdfMatiere, file: string, extra: Record<string, string> = {}): Promise<Response> {
  if (!S2S_KEY) throw new CatalogError(500, "RAG_S2S_KEY non configurée côté Next.js.");
  return fetch(`${BASE}/catalog/${PDF_MATIERES[matiere].route}/file/${encodeURIComponent(file)}`, {
    headers: { ...extra, "X-Api-Key": S2S_KEY },
    cache: "no-store",
  });
}

export const browseAnnalesPc = (filiere: string) => browseAnnalesPdf("pc", filiere);
export const fetchAnnalePcPdf = (file: string) => fetchAnnalePdf("pc", file);

/** Maths seulement. Sans `annee` : les années ; avec : les exercices de l'année
 *  (énoncé et correction pour les exercices validés d'un chapitre publié). */
export async function browseAnnales(filiere: string, annee?: undefined): Promise<AnnalesIndex>;
export async function browseAnnales(filiere: string, annee: number): Promise<AnnalesYear>;
export async function browseAnnales(filiere: string, annee?: number): Promise<AnnalesIndex | AnnalesYear> {
  if (!S2S_KEY) throw new CatalogError(500, "RAG_S2S_KEY non configurée côté Next.js.");
  const qs = new URLSearchParams({ filiere });
  if (annee !== undefined) qs.set("annee", String(annee));
  const res = await fetch(`${BASE}/catalog/annales?${qs}`, {
    headers: { "X-Api-Key": S2S_KEY },
    cache: "no-store",
    signal: AbortSignal.timeout(BROWSE_TIMEOUT_MS),
  });
  if (!res.ok) {
    const t = await res.text().catch(() => "");
    throw new CatalogError(res.status, t || res.statusText);
  }
  const out = (await res.json()) as AnnalesIndex | AnnalesYear;
  if ("sessions" in out) {
    for (const s of out.sessions) {
      s.exercises = s.exercises.map((r) =>
        r.available
          ? { ...r, enonce: drawn(r.enonce ?? "") ?? "", correction: drawnCorrection(r.id, r.correction ?? null) }
          : r,
      );
    }
  }
  return out;
}

/**
 * Alertes « cours à revoir » (rag-service POST /admin/correcteur/alertes) : les
 * notions de l'exercice absentes ou trop peu traitées dans les fiches des cours
 * BacUp, lues dans la réponse du correcteur (lignes cachées) ou vues par le
 * service (`sans_fiche`). Sans attente ni erreur visible : la correction de
 * l'élève ne dépend jamais de cet envoi.
 */
/**
 * Fiches choisies d'après les notions données par l'IA à chaque question (liste
 * fermée du chapitre). null en cas d'erreur ou d'interrupteur éteint : les fiches
 * des mots-clés restent.
 */
export async function fichesEtiquetees(a: {
  texte: string;
  matiere: "math" | "pc" | "svt";
  chapitre?: string | null;
  notions: string[][];
}): Promise<CoursFiches | null> {
  if (!S2S_KEY) return null;
  try {
    const res = await fetch(`${BASE}/catalog/fiches`, {
      method: "POST",
      headers: { "X-Api-Key": S2S_KEY, "Content-Type": "application/json" },
      body: JSON.stringify({
        text: a.texte.slice(0, 20000),
        matiere: a.matiere,
        chapitre: a.chapitre ?? null,
        notions: a.notions.slice(0, 25),
      }),
      cache: "no-store",
      signal: AbortSignal.timeout(QUESTIONS_TIMEOUT_MS),
    });
    if (!res.ok) {
      console.error(`[catalog] /catalog/fiches : HTTP ${res.status}`);
      return null;
    }
    const out = (await res.json()) as { fiches?: CoursFiches };
    return out?.fiches && typeof out.fiches.texte === "string" ? out.fiches : null;
  } catch (e) {
    console.error("[catalog] /catalog/fiches indisponible", e instanceof Error ? e.message : e);
    return null;
  }
}

export function signalerManquesCours(a: {
  matiere: "math" | "pc" | "svt";
  chapitre?: string | null;
  exerciceId?: string | null;
  texte: string;
  manques: { question: string; notion: string; statut: string }[];
  sansFiche: string[];
}): void {
  if (!S2S_KEY || (!a.manques.length && !a.sansFiche.length)) return;
  fetch(`${BASE}/admin/correcteur/alertes`, {
    method: "POST",
    headers: { "X-Api-Key": S2S_KEY, "Content-Type": "application/json" },
    body: JSON.stringify({
      matiere: a.matiere,
      chapitre: a.chapitre ?? null,
      exercice_id: a.exerciceId ?? null,
      texte: a.texte.slice(0, 20000),
      manques: a.manques.slice(0, 10),
      sans_fiche: a.sansFiche.slice(0, 20),
    }),
    cache: "no-store",
    signal: AbortSignal.timeout(5000),
  }).catch((e) => console.error("[catalog] alertes de cours non enregistrées", e instanceof Error ? e.message : e));
}
