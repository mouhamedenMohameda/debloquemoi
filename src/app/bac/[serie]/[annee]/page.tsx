/**
 * /bac/serie-c/2024 — page publique : les exercices de maths d'une année,
 * par session, avec un lien vers l'énoncé et le corrigé de chacun.
 */
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { FileText, Hourglass } from "@phosphor-icons/react/dist/ssr";

import { PublicPage } from "@/components/PublicPage";
import { anneeSerie, indexSerie } from "@/lib/annales-public";
import { anneeUrl, chapitresDe, exerciceUrl, pageMetadata, parseSerie, serieSlug, SESSION_LABEL, type Serie } from "@/lib/seo";

type Props = { params: Promise<{ serie: string; annee: string }> };

async function resolve(params: Props["params"]): Promise<{ f: Serie; annee: number } | null> {
  const p = await params;
  const f = parseSerie(p.serie);
  const annee = Number(p.annee);
  if (!f || !/^\d{4}$/.test(p.annee)) return null;
  const idx = await indexSerie(f);
  return idx.years.some((y) => y.annee === annee) ? { f, annee } : null;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const r = await resolve(params);
  if (!r) return {};
  const { f, annee } = r;
  return pageMetadata({
    title: `Bac ${f} ${annee} Mauritanie – Maths : sujet et corrigé | BacUp`,
    description: `Sujet de maths du bac ${f} ${annee} en Mauritanie, exercice par exercice, avec le corrigé détaillé. Gratuit.`,
    path: anneeUrl(f, annee),
  });
}

export default async function AnneePage({ params }: Props) {
  const r = await resolve(params);
  if (!r) notFound();
  const { f, annee } = r;
  const data = await anneeSerie(f, annee);

  return (
    <PublicPage
      crumbs={[
        { name: "Accueil", path: "/" },
        { name: "Annales", path: "/bac" },
        { name: `Bac ${f}`, path: `/bac/${serieSlug(f)}` },
        { name: String(annee), path: anneeUrl(f, annee) },
      ]}
    >
      <h1 className="font-display text-3xl font-extrabold md:text-4xl">
        Bac {f} {annee} Mauritanie – Maths
      </h1>
      <p className="mt-2 text-muted">
        Le sujet de maths du bac {f} {annee}, exercice par exercice. Chaque exercice vérifié a son énoncé et son corrigé.
      </p>

      {data.sessions.map((s) => (
        <section key={s.session} className="mt-8">
          <h2 className="font-display text-xl font-extrabold">{SESSION_LABEL[s.session]}</h2>
          <ul className="mt-3 space-y-2">
            {s.exercises.map((e) => {
              const chap = chapitresDe(e.chapitre).map((c) => c.label).join(", ") || e.chapitre || "";
              const inner = (
                <>
                  <span className={`icon-tile h-10 w-10 ${e.available ? "bg-brand/10 text-brand" : "bg-ink/5 text-muted"}`}>
                    {e.available ? <FileText size={20} weight="duotone" /> : <Hourglass size={20} weight="duotone" />}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block font-display font-bold">
                      Exercice {e.exercice_numero}
                      {e.available && e.correction ? " – corrigé" : ""}
                    </span>
                    <span className="block truncate text-xs text-muted">
                      {e.available ? chap : "En cours de vérification par un professeur"}
                    </span>
                  </span>
                </>
              );
              return (
                <li key={e.id}>
                  {e.available ? (
                    <Link
                      href={exerciceUrl(f, annee, e.exercice_numero, s.session)}
                      className="surface surface-hover press flex items-center gap-3 p-3"
                    >
                      {inner}
                    </Link>
                  ) : (
                    <div className="surface flex items-center gap-3 p-3 opacity-70">{inner}</div>
                  )}
                </li>
              );
            })}
          </ul>
        </section>
      ))}

      <p className="mt-8 text-sm">
        <Link href={`/bac/${serieSlug(f)}`} className="font-semibold text-brand hover:underline">
          Toutes les annales du bac {f}
        </Link>
      </p>
    </PublicPage>
  );
}
