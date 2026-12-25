import type { MetadataRoute } from "next";

import { SITE_URL } from "@/lib/seo";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      // Les PDF des annales (sujets et corrigés) et les figures sont publics :
      // Google peut les lire et les indexer, malgré le blocage de /api/.
      allow: ["/", "/api/bac/annales-maths/pdf/", "/api/bac/annales-pc/pdf/", "/api/bac/annales-svt/pdf/", "/api/figures/"],
      // Espaces élève et admin : derrière la connexion, rien à indexer.
      disallow: [
        "/api/",
        "/admin",
        "/profile",
        "/topup",
        "/referrals",
        "/guide",
        "/entrainement",
        "/bibliotheque",
        "/change-password",
        "/test",
      ],
    },
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}
