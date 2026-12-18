import type { MetadataRoute } from "next";

import { exercicesSerie, indexSerie } from "@/lib/annales-public";
import { anneeUrl, CHAPITRES, exerciceUrl, serieSlug, SITE_URL, type Serie } from "@/lib/seo";

// Régénéré toutes les heures : les nouveaux exercices vérifiés y entrent seuls.
export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const url = (path: string) => `${SITE_URL}${path}`;
  const out: MetadataRoute.Sitemap = [
    { url: url("/"), changeFrequency: "weekly", priority: 1 },
    { url: url("/bac"), changeFrequency: "weekly", priority: 0.9 },
    { url: url("/chapitres"), changeFrequency: "monthly", priority: 0.7 },
    ...CHAPITRES.map((c) => ({ url: url(`/chapitres/${c.slug}`), changeFrequency: "weekly" as const, priority: 0.7 })),
    { url: url("/confidentialite"), changeFrequency: "yearly", priority: 0.2 },
  ];

  // Annales : si le catalogue ne répond pas, le sitemap garde au moins les pages fixes.
  for (const f of ["C", "D"] as Serie[]) {
    try {
      const idx = await indexSerie(f);
      out.push({ url: url(`/bac/${serieSlug(f)}`), changeFrequency: "weekly", priority: 0.9 });
      for (const y of idx.years) out.push({ url: url(anneeUrl(f, y.annee)), changeFrequency: "monthly", priority: 0.8 });
      for (const e of await exercicesSerie(f)) {
        out.push({ url: url(exerciceUrl(f, e.annee, e.exercice_numero, e.session)), changeFrequency: "monthly", priority: 0.7 });
      }
    } catch (e) {
      console.error("[sitemap] annales", f, e instanceof Error ? e.message : e);
    }
  }
  return out;
}
