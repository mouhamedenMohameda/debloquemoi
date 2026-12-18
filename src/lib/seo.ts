/**
 * Référencement : adresse du site, métadonnées communes et adresses des pages d'annales (/bac/serie-c/2024/exercice-2…).
 */
import type { Metadata } from "next";

import type { AnnaleRow, AnnalesSession } from "@/lib/catalog";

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

// ── Séries et adresses des annales ─────────────────────────────────────────

export type Serie = "C" | "D";

export function serieSlug(f: Serie): string {
  return `serie-${f.toLowerCase()}`;
}

export function parseSerie(slug: string): Serie | null {
  if (slug === "serie-c") return "C";
  if (slug === "serie-d") return "D";
  return null;
}

/** « exercice-2 » (session normale) ou « exercice-2-complementaire ». */
export function exerciceSlug(numero: AnnaleRow["exercice_numero"], session: AnnalesSession): string {
  const n = String(numero)
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
  return `exercice-${n}${session === "complementaire" ? "-complementaire" : ""}`;
}

export function anneeUrl(f: Serie, annee: number): string {
  return `/bac/${serieSlug(f)}/${annee}`;
}

export function exerciceUrl(f: Serie, annee: number, numero: AnnaleRow["exercice_numero"], session: AnnalesSession): string {
  return `${anneeUrl(f, annee)}/${exerciceSlug(numero, session)}`;
}

export const SESSION_LABEL: Record<AnnalesSession, string> = {
  normale: "Session normale",
  complementaire: "Session complémentaire",
};

// ── Données structurées ────────────────────────────────────────────────────

export function breadcrumbLd(items: { name: string; path: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((it, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: it.name,
      item: `${SITE_URL}${it.path}`,
    })),
  };
}
