/**
 * Ce que l'élève reçoit d'une annale : plus d'énoncé retapé en LaTeX/KaTeX,
 * mais le sujet officiel en PDF (et le corrigé en PDF quand il existe).
 *
 * Appliqué par les routes élèves (/api/bac/annales, /api/bac/search,
 * /api/bac/analyze, /api/guide).
 * Le texte de l'énoncé reste utilisé côté serveur (reconnaissance d'une photo,
 * indices, correction de copie) : seules les réponses envoyées à l'élève sont
 * changées, sur le site comme dans l'appli.
 *
 * Les corrections rédigées ne sont pas renvoyées non plus, dans aucune matière :
 * l'élève ouvre le corrigé en PDF. `correction: null` reste dans les réponses
 * pour les versions de l'appli déjà installées, qui cachent alors leur bouton.
 */
import "server-only";

import {
  annalePdfPath,
  corrigeBacupName,
  mathSujet,
  pdfLinksIn,
  pdfMatiereOf,
  withCorrigesBacup,
  withMaurimath,
  type PdfLink,
  type PdfMatiere,
} from "./annales-pdf";
import { browseAnnalesPdf, type AnalyzeResult, type AnnalesPdfIndex, type AnnalesYear, type SearchResult } from "./catalog";
import { avecAnnalesAjoutees } from "./bibliotheque/ajouts";
import { entreesAjouts } from "./bibliotheque/ajouts-server";
import { corrigesBacup } from "./corriges-bacup";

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

/** Corrigé rédigé par BacUp, quand l'archive n'a pas de corrigé en PDF. */
async function corrigeBacup(matiere: PdfMatiere, filiere: string, annee: number, session: string): Promise<PdfLink[]> {
  const file = corrigeBacupName(matiere, filiere, annee, session);
  const found = (await corrigesBacup()).some((f) => f.file === file);
  return found ? [{ url: annalePdfPath(matiere, file), source: "BacUp", note: "nonofficiel" }] : [];
}

/** Sujet(s) et corrigé(s) en PDF d'une épreuve : PDF BacUp (maths, PC, SVT) ; maths sans PDF BacUp → maurimath.net. */
export async function pdfRefs(
  matiereId: string | null | undefined,
  filiere: string,
  annee: number,
  session: string,
): Promise<PdfRefs> {
  const m = pdfMatiereOf(matiereId);
  if (!m) return { sujets_pdf: [], corriges_pdf: [] };
  const archive = await pdfIndex(m, filiere.toUpperCase());
  const index = archive ? avecAnnalesAjoutees(m, archive, filiere, await entreesAjouts()) : archive;
  const sujets = pdfLinksIn(m, index, annee, session, "sujets");
  const corriges = pdfLinksIn(m, index, annee, session, "corriges");
  // Maths : l'archive BacUp d'abord, sinon le sujet de maurimath.net.
  const secours = m === "maths" && sujets.length === 0 ? mathSujet(filiere, annee, session) : null;
  return {
    sujets_pdf: secours ? [secours] : sujets,
    corriges_pdf: corriges.length === 0 ? await corrigeBacup(m, filiere, annee, session) : corriges,
  };
}

/**
 * Ancienne liste par exercice (/api/bac/annales, lue par les versions de
 * l'appli d'avant décembre 2026) : énoncés et corrections retirés, PDF ajoutés à chaque session.
 */
export async function yearForStudents(year: AnnalesYear) {
  return {
    ...year,
    sessions: await Promise.all(
      year.sessions.map(async (s) => ({
        ...s,
        ...(await pdfRefs("math", year.filiere_id, year.annee, s.session)),
        exercises: s.exercises.map((r) => ({ ...r, enonce: undefined, correction: null, has_correction: false })),
      })),
    ),
  };
}

/** Index des PDF de maths pour « Parcourir les annales » : archive BacUp et ajouts de l'admin, complétés par maurimath.net. */
export async function mathsIndexForStudents(filiere: string): Promise<AnnalesPdfIndex> {
  const own = (await pdfIndex("maths", filiere.toUpperCase())) ?? { filiere_id: filiere, years: [], recueils: [] };
  const avecAjouts = avecAnnalesAjoutees("maths", own, filiere, await entreesAjouts());
  return withCorrigesBacup("maths", withMaurimath(avecAjouts, filiere), filiere, await corrigesBacup());
}

/** Index des PDF de physique-chimie : archive BacUp et ajouts de l'admin, complétés par nos corrigés. */
export async function pcIndexForStudents(filiere: string): Promise<AnnalesPdfIndex> {
  const own = avecAnnalesAjoutees("pc", await browseAnnalesPdf("pc", filiere), filiere, await entreesAjouts());
  return withCorrigesBacup("pc", own, filiere, await corrigesBacup());
}

/** Index des PDF de sciences naturelles : archive BacUp et ajouts de l'admin. */
export async function svtIndexForStudents(filiere: string): Promise<AnnalesPdfIndex> {
  return avecAnnalesAjoutees("svt", await browseAnnalesPdf("svt", filiere), filiere, await entreesAjouts());
}

/** Recherche écrite : énoncés et corrections retirés, PDF ajoutés. */
export async function searchForStudents(res: SearchResult) {
  return {
    ...res,
    results: await Promise.all(
      res.results.map(async (h) => ({
        ...h,
        enonce: "",
        correction: null,
        ...(await pdfRefs(h.matiere_id, h.filiere_id, h.annee, h.session)),
      })),
    ),
  };
}

/** Résultat d'une photo : énoncés et corrections retirés (exercice reconnu et exercices des notions), PDF ajoutés. */
export async function analyzeForStudents(res: AnalyzeResult) {
  const f = res.filiere_id;
  const exercise = res.exercise
    ? {
        ...res.exercise,
        enonce: "",
        correction: null,
        // L'écran dit seulement si les indices s'appuient sur une correction vérifiée.
        has_correction: !!res.exercise.correction,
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
              correction: null,
              ...(await pdfRefs(res.matiere_id, f, o.annee, o.session)),
            })),
          ),
        })),
      )
    : res.notions;
  return { ...res, exercise, notions };
}
