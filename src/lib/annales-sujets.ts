/**
 * Ce que l'élève reçoit d'une annale : plus d'énoncé retapé en LaTeX/KaTeX,
 * mais le sujet officiel en PDF (et le corrigé en PDF quand il existe).
 *
 * Appliqué par les routes élèves (/api/bac/annales, /api/bac/search,
 * /api/bac/analyze, /api/guide) et les pages publiques /bac/serie-x/… .
 * Le texte de l'énoncé reste utilisé côté serveur (reconnaissance d'une photo,
 * indices, correction de copie) : seules les réponses envoyées à l'élève sont
 * changées, sur le site comme dans l'appli.
 *
 * SVT : la correction rédigée n'est pas renvoyée non plus (aucune n'est encore
 * vérifiée par un professeur) ; l'élève ouvre le corrigé en PDF.
 */
import "server-only";

import {
  hidesStoredCorrection,
  mathSujet,
  pdfLinksIn,
  pdfMatiereOf,
  type PdfLink,
  type PdfMatiere,
} from "./annales-pdf";
import { browseAnnalesPdf, type AnalyzeResult, type AnnalesPdfIndex, type AnnalesYear, type SearchResult } from "./catalog";

export type { PdfLink } from "./annales-pdf";

/** PDF d'une épreuve, ajoutés aux exercices renvoyés à l'élève. */
export type PdfRefs = { sujets_pdf: PdfLink[]; corriges_pdf: PdfLink[] };

const TTL_MS = 10 * 60 * 1000;
const indexes = new Map<string, { at: number; index: Promise<AnnalesPdfIndex | null> }>();

/** Index des PDF d'une matière, gardé 10 minutes ; null si le service ne répond pas. */
function pdfIndex(matiere: PdfMatiere, filiere: string): Promise<AnnalesPdfIndex | null> {
  const key = `${matiere}-${filiere}`;
  const hit = indexes.get(key);
  const now = Date.now();
  if (hit && now - hit.at < TTL_MS) return hit.index;
  const index = browseAnnalesPdf(matiere, filiere).catch((e) => {
    console.error(`[annales-sujets] index ${key} indisponible`, e instanceof Error ? e.message : e);
    indexes.delete(key);
    return null;
  });
  indexes.set(key, { at: now, index });
  return index;
}

/** Sujet(s) et corrigé(s) en PDF d'une épreuve : maths → maurimath.net ; PC, SVT → BacUp. */
export async function pdfRefs(
  matiereId: string | null | undefined,
  filiere: string,
  annee: number,
  session: string,
): Promise<PdfRefs> {
  const m = pdfMatiereOf(matiereId);
  if (!m) {
    const isMath = !matiereId || /^math/i.test(matiereId);
    const s = isMath ? mathSujet(filiere, annee, session) : null;
    return { sujets_pdf: s ? [s] : [], corriges_pdf: [] };
  }
  const index = await pdfIndex(m, filiere.toUpperCase());
  return {
    sujets_pdf: pdfLinksIn(m, index, annee, session, "sujets"),
    corriges_pdf: pdfLinksIn(m, index, annee, session, "corriges"),
  };
}

/** Parcourir les annales de maths : énoncés retirés, sujet PDF ajouté à chaque session. */
export function yearForStudents(year: AnnalesYear) {
  return {
    ...year,
    sessions: year.sessions.map((s) => {
      const sujet = mathSujet(year.filiere_id, year.annee, s.session);
      return {
        ...s,
        sujets_pdf: sujet ? [sujet] : [],
        exercises: s.exercises.map((r) => ({ ...r, enonce: undefined })),
      };
    }),
  };
}

/** Recherche écrite : énoncés retirés, PDF ajoutés, corrections de SVT retirées. */
export async function searchForStudents(res: SearchResult) {
  return {
    ...res,
    results: await Promise.all(
      res.results.map(async (h) => ({
        ...h,
        enonce: "",
        correction: hidesStoredCorrection(h.matiere_id) ? null : h.correction,
        ...(await pdfRefs(h.matiere_id, h.filiere_id, h.annee, h.session)),
      })),
    ),
  };
}

/** Résultat d'une photo : énoncés retirés (exercice reconnu et exercices des notions), PDF ajoutés. */
export async function analyzeForStudents(res: AnalyzeResult) {
  const f = res.filiere_id;
  const hide = hidesStoredCorrection(res.matiere_id);
  const exercise = res.exercise
    ? {
        ...res.exercise,
        enonce: "",
        correction: hide ? null : res.exercise.correction,
        ...(await pdfRefs(res.matiere_id, f, res.exercise.annee, res.exercise.session)),
      }
    : res.exercise;
  const notions = res.notions
    ? await Promise.all(
        res.notions.map(async (n) => ({
          ...n,
          occurrences: await Promise.all(
            n.occurrences.map(async (o) => ({
              ...o,
              enonce: "",
              correction: hide ? null : o.correction,
              ...(await pdfRefs(res.matiere_id, f, o.annee, o.session)),
            })),
          ),
        })),
      )
    : res.notions;
  return { ...res, exercise, notions };
}
