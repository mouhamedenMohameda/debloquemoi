/**
 * Annales de maths pour les pages publiques (/bac/serie-c/…, /chapitres/…,
 * sitemap) : mêmes données que l'aperçu gratuit de /bac, gardées en cache
 * une heure pour que Google ne fasse pas tourner le rag-service à chaque page.
 */
import "server-only";

import { cache } from "react";

import { browseAnnales, type AnnaleRow, type AnnalesIndex, type AnnalesSession, type AnnalesYear } from "@/lib/catalog";
import { chapitresDe, type Serie } from "@/lib/seo";

const REVALIDATE = 3600;

export const indexSerie = cache(
  (f: Serie): Promise<AnnalesIndex> => browseAnnales(f, undefined, { revalidate: REVALIDATE }),
);

export const anneeSerie = cache(
  (f: Serie, annee: number): Promise<AnnalesYear> => browseAnnales(f, annee, { revalidate: REVALIDATE }),
);

export type ExercicePublic = AnnaleRow & { filiere: Serie; annee: number; session: AnnalesSession };

/** Tous les exercices vérifiés (énoncé disponible) d'une série, toutes années. */
export const exercicesSerie = cache(async (f: Serie): Promise<ExercicePublic[]> => {
  const idx = await indexSerie(f);
  const annees = idx.years.filter((y) => y.sessions.some((s) => s.available > 0)).map((y) => y.annee);
  const parAnnee = await Promise.all(annees.map((a) => anneeSerie(f, a).catch(() => null)));
  const out: ExercicePublic[] = [];
  for (const y of parAnnee) {
    if (!y) continue;
    for (const s of y.sessions) {
      for (const r of s.exercises) {
        if (r.available) out.push({ ...r, filiere: f, annee: y.annee, session: s.session });
      }
    }
  }
  return out;
});

/** Exercices vérifiés d'un chapitre public, séries C et D, du plus récent au plus ancien. */
export async function exercicesDuChapitre(slug: string): Promise<ExercicePublic[]> {
  const [c, d] = await Promise.all([
    exercicesSerie("C").catch(() => []),
    exercicesSerie("D").catch(() => []),
  ]);
  return [...c, ...d]
    .filter((e) => chapitresDe(e.chapitre).some((ch) => ch.slug === slug))
    .sort((a, b) => b.annee - a.annee || a.filiere.localeCompare(b.filiere));
}
