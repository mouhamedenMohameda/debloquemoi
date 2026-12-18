/**
 * /bac/serie-c, /bac/serie-d — page publique : les années d'annales de maths
 * de la série, avec un lien par année (lu par Google).
 */
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { CalendarBlank } from "@phosphor-icons/react/dist/ssr";

import { PublicPage } from "@/components/PublicPage";
import { indexSerie } from "@/lib/annales-public";
import { anneeUrl, CHAPITRES, pageMetadata, parseSerie, serieSlug, SESSION_LABEL } from "@/lib/seo";

type Props = { params: Promise<{ serie: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const f = parseSerie((await params).serie);
  if (!f) return {};
  return pageMetadata({
    title: `Annales bac ${f} Mauritanie – Maths corrigées | BacUp`,
    description: `Tous les sujets de maths du bac ${f} en Mauritanie, année par année : énoncés et corrigés détaillés, gratuits.`,
    path: `/bac/${serieSlug(f)}`,
  });
}

export default async function SeriePage({ params }: Props) {
  const f = parseSerie((await params).serie);
  if (!f) notFound();
  const idx = await indexSerie(f);
  const years = [...idx.years].sort((a, b) => b.annee - a.annee);

  return (
    <PublicPage
      crumbs={[
        { name: "Accueil", path: "/" },
        { name: "Annales", path: "/bac" },
        { name: `Bac ${f}`, path: `/bac/${serieSlug(f)}` },
      ]}
    >
      <h1 className="font-display text-3xl font-extrabold md:text-4xl">Annales du bac {f} Mauritanie – Maths</h1>
      <p className="mt-2 text-muted">
        Les sujets de maths du bac {f}, session normale et session complémentaire, avec les corrigés vérifiés par un
        professeur.
      </p>

      <ul className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3">
        {years.map((y) => {
          const dispo = y.sessions.reduce((n, s) => n + s.available, 0);
          return (
            <li key={y.annee}>
              <Link href={anneeUrl(f, y.annee)} className="surface surface-hover press flex h-full flex-col gap-1 p-4">
                <span className="flex items-center gap-2 font-display text-lg font-bold">
                  <CalendarBlank size={18} weight="duotone" className="text-brand" />
                  Bac {f} {y.annee}
                </span>
                <span className="text-xs text-muted">
                  {y.sessions.map((s) => SESSION_LABEL[s.session].replace("Session ", "")).join(" · ")}
                  {" — "}
                  {dispo > 0 ? `${dispo} exercice${dispo > 1 ? "s" : ""} corrigé${dispo > 1 ? "s" : ""}` : "en vérification"}
                </span>
              </Link>
            </li>
          );
        })}
      </ul>

      <h2 className="font-display mt-10 text-xl font-extrabold">Réviser par chapitre</h2>
      <ul className="mt-3 flex flex-wrap gap-2">
        {CHAPITRES.map((c) => (
          <li key={c.slug}>
            <Link href={`/chapitres/${c.slug}`} className="pill press bg-brand/10 text-brand">
              {c.label}
            </Link>
          </li>
        ))}
      </ul>
    </PublicPage>
  );
}
