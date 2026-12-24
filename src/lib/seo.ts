/**
 * Référencement : adresse du site et métadonnées communes.
 */
import type { Metadata } from "next";

export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL ?? "https://bac.radar-mr.com").replace(/\/+$/, "");
export const SITE_NAME = "BacUp";

/** Image de partage 1200×630 (app/opengraph-image.png). Next ne la reporte pas
 *  sur une page qui définit son propre `openGraph` : on la remet ici. */
const OG_IMAGE = {
  url: "/opengraph-image.png",
  width: 1200,
  height: 630,
  alt: "BacUp – Maths du bac C et D Mauritanie : annales corrigées et indices",
};

/** Titre, description, canonique, Open Graph et carte Twitter d'une page publique. */
export function pageMetadata({
  title,
  description,
  path,
}: {
  title: string;
  description: string;
  path: string;
}): Metadata {
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: {
      title,
      description,
      url: path,
      siteName: SITE_NAME,
      locale: "fr_FR",
      type: "website",
      images: [OG_IMAGE],
    },
    twitter: { card: "summary_large_image", title, description, images: [OG_IMAGE.url] },
  };
}

/** Pages privées : pas dans Google, mais les liens restent suivis. */
export const NOINDEX: Metadata["robots"] = { index: false, follow: true };
