/** /chapitres — les chapitres de maths du bac C et D, un lien par chapitre. */
import Link from "next/link";
import type { Metadata } from "next";

import { PublicPage } from "@/components/PublicPage";
import { CHAPITRES, pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Chapitres de maths du bac C et D Mauritanie – Exercices corrigés | BacUp",
  description:
    "Les 12 chapitres de maths du bac C et D en Mauritanie, avec pour chacun les exercices d'annales corrigés : suites, complexes, intégrales, probabilités…",
  path: "/chapitres",
});

export default function ChapitresPage() {
  return (
    <PublicPage
      crumbs={[
        { name: "Accueil", path: "/" },
        { name: "Chapitres", path: "/chapitres" },
      ]}
    >
      <h1 className="font-display text-3xl font-extrabold md:text-4xl">Les maths du bac C et D, par chapitre</h1>
      <p className="mt-2 text-muted">Choisis un chapitre pour voir les exercices du bac qui en parlent, avec leur corrigé.</p>
      <ul className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
        {CHAPITRES.map((c) => (
          <li key={c.slug}>
            <Link href={`/chapitres/${c.slug}`} className="surface surface-hover press block h-full p-4">
              <span className="block font-display text-lg font-bold">{c.label}</span>
              <span className="mt-1 block text-sm text-muted">{c.intro}</span>
            </Link>
          </li>
        ))}
      </ul>
    </PublicPage>
  );
}
