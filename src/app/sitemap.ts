import type { MetadataRoute } from "next";

import { SITE_URL } from "@/lib/seo";

/** Pages fixes seulement : les exercices extraits des annales ne sont jamais
 *  montrés aux élèves, ils n'ont donc ni page ni adresse ici. */
export default function sitemap(): MetadataRoute.Sitemap {
  const url = (path: string) => `${SITE_URL}${path}`;
  return [
    { url: url("/"), changeFrequency: "weekly", priority: 1 },
    { url: url("/bac"), changeFrequency: "weekly", priority: 0.9 },
    { url: url("/telecharger"), changeFrequency: "monthly", priority: 0.8 },
    { url: url("/confidentialite"), changeFrequency: "yearly", priority: 0.2 },
  ];
}
