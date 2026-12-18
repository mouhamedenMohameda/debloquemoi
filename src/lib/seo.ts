/**
 * Référencement : adresse du site, métadonnées communes, chapitres publics
 * et adresses des pages d'annales (/bac/serie-c/2024/exercice-2…).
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

// ── Chapitres ──────────────────────────────────────────────────────────────

export type ChapitrePublic = {
  slug: string;
  label: string;
  /** Une phrase pour la page et sa description. */
  intro: string;
  /** Repère le chapitre dans l'intitulé donné par le catalogue (sans accents, minuscules). */
  match: RegExp;
};

export const CHAPITRES: ChapitrePublic[] = [
  {
    slug: "fonctions-ln-exp",
    label: "Fonctions ln et exp",
    intro: "Logarithme népérien, exponentielle, études de fonctions et équations avec ln et exp.",
    match: /logarithm|exponentiel|\bln\b|\bexp\b/,
  },
  {
    slug: "suites",
    label: "Suites",
    intro: "Suites arithmétiques, géométriques et récurrentes, limites et raisonnement par récurrence.",
    match: /\bsuites?\b/,
  },
  {
    slug: "calcul-integral",
    label: "Calcul intégral",
    intro: "Primitives, intégrales, intégration par parties et calculs d'aires.",
    match: /integra|primitive/,
  },
  {
    slug: "nombres-complexes",
    label: "Nombres complexes",
    intro: "Forme algébrique et exponentielle, équations dans ℂ, racines n-ièmes et géométrie.",
    match: /complexe/,
  },
  {
    slug: "limites-continuite",
    label: "Limites et continuité",
    intro: "Limites, asymptotes, continuité et théorème des valeurs intermédiaires.",
    match: /limite|continuite/,
  },
  {
    slug: "etude-de-fonctions",
    label: "Étude de fonctions",
    intro: "Dérivées, variations, tableaux et courbes représentatives.",
    match: /etude de fonction|fonctions? numerique|derivab|variation/,
  },
  {
    slug: "similitudes",
    label: "Similitudes",
    intro: "Similitudes directes et indirectes, isométries et transformations du plan.",
    match: /similitude|isometri|transformation/,
  },
  {
    slug: "arithmetique",
    label: "Arithmétique",
    intro: "Divisibilité, PGCD, congruences et équations diophantiennes.",
    match: /arithmetique|divisib|congruence|pgcd/,
  },
  {
    slug: "coniques",
    label: "Coniques",
    intro: "Paraboles, ellipses et hyperboles : foyers, directrices et équations.",
    match: /conique|parabole|ellipse|hyperbole/,
  },
  {
    slug: "probabilites",
    label: "Probabilités",
    intro: "Dénombrement, probabilités conditionnelles, variables aléatoires et loi binomiale.",
    match: /probabilit|denombrement|aleatoire/,
  },
  {
    slug: "equations-differentielles",
    label: "Équations différentielles",
    intro: "Équations différentielles du premier et du second ordre.",
    match: /differentielle/,
  },
  {
    slug: "geometrie-dans-l-espace",
    label: "Géométrie dans l'espace",
    intro: "Droites, plans, produit scalaire et produit vectoriel dans l'espace.",
    match: /espace|vectoriel/,
  },
];

function plain(s: string): string {
  return s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
}

/** Les chapitres publics que couvre l'intitulé du catalogue (souvent un seul). */
export function chapitresDe(intitule: string | null | undefined): ChapitrePublic[] {
  if (!intitule) return [];
  const p = plain(intitule);
  return CHAPITRES.filter((c) => c.match.test(p));
}

export function chapitreParSlug(slug: string): ChapitrePublic | undefined {
  return CHAPITRES.find((c) => c.slug === slug);
}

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
