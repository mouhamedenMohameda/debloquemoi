/**
 * /bac — « Mes annales » : l'élève photographie un exercice et voit le
 * chapitre, les notions, les années où elles sont tombées au bac, les
 * corrections et les cours (chapitres publiés par l'admin uniquement).
 */
import Link from "next/link";
import { redirect } from "next/navigation";
import type { Metadata } from "next";

import { AuthApiError, me } from "@/lib/auth-api";
import { getJwt, getSession } from "@/lib/session";

import { GuestBar } from "@/components/GuestBar";
import { indexSerie } from "@/lib/annales-public";
import { anneeUrl, CHAPITRES, pageMetadata, serieSlug, type Serie } from "@/lib/seo";
import { BacClient } from "./BacClient";

export const metadata: Metadata = pageMetadata({
  title: "Annales bac C et D Mauritanie – Maths corrigées | BacUp",
  description:
    "Annales de maths du bac C et D en Mauritanie : sujets année par année, corrigés détaillés et recherche par chapitre. Gratuit, sans compte.",
  path: "/bac",
});

/** Liens rendus côté serveur vers chaque année et chaque chapitre : Google
 *  suit des liens, pas les boutons de BacClient. */
async function AnnalesLinks() {
  const series: Serie[] = ["C", "D"];
  const idx = await Promise.all(series.map((f) => indexSerie(f).catch(() => null)));
  return (
    <nav aria-labelledby="annales-liens" className="mx-auto w-full max-w-3xl px-4 pb-10 text-sm">
      <h2 id="annales-liens" className="font-display text-lg font-extrabold">
        Annales bac C et D Mauritanie – Maths corrigées
      </h2>
      {series.map((f, i) => (
        <div key={f} className="mt-3">
          <Link href={`/bac/${serieSlug(f)}`} className="font-semibold text-brand hover:underline">
            Bac {f}
          </Link>
          {idx[i] && (
            <ul className="mt-1 flex flex-wrap gap-x-3 gap-y-1 text-muted">
              {[...idx[i].years]
                .sort((a, b) => b.annee - a.annee)
                .map((y) => (
                  <li key={y.annee}>
                    <Link href={anneeUrl(f, y.annee)} className="hover:text-ink">
                      {y.annee}
                    </Link>
                  </li>
                ))}
            </ul>
          )}
        </div>
      ))}
      <div className="mt-3">
        <Link href="/chapitres" className="font-semibold text-brand hover:underline">
          Par chapitre
        </Link>
        <ul className="mt-1 flex flex-wrap gap-x-3 gap-y-1 text-muted">
          {CHAPITRES.map((c) => (
            <li key={c.slug}>
              <Link href={`/chapitres/${c.slug}`} className="hover:text-ink">
                {c.label}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </nav>
  );
}

export default async function BacPage() {
  const session = await getSession();
  // Sans compte : aperçu gratuit des annales et corrigés vérifiés (aucune IA).
  if (!session) {
    return (
      <>
        <GuestBar />
        <BacClient initialFiliere={null} guest />
        <AnnalesLinks />
      </>
    );
  }
  const jwt = await getJwt();
  let filiere: string | null = null;
  if (jwt) {
    try {
      filiere = (await me(jwt)).user.bac_filiere ?? null;
    } catch (e) {
      if (e instanceof AuthApiError && e.status === 401) redirect("/login?next=/bac");
    }
  }
  return (
    <>
      <BacClient initialFiliere={filiere === "C" || filiere === "D" ? filiere : null} />
      <AnnalesLinks />
    </>
  );
}
