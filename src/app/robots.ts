import type { MetadataRoute } from "next";

import { SITE_URL } from "@/lib/seo";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: ["/", "/api/figures/"],
      // Espaces élève et admin : derrière la connexion, rien à indexer.
      disallow: [
        "/api/",
        "/admin",
        "/profile",
        "/topup",
        "/referrals",
        "/guide",
        "/entrainement",
        "/change-password",
        "/test",
      ],
    },
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}
