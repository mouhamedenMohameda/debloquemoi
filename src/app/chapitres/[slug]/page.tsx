/**
 * /chapitres/suites… — page publique d'un chapitre : les exercices d'annales
 * du bac C et D qui en parlent, avec un lien vers leur énoncé et corrigé.
 */
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { FileText } from "@phosphor-icons/react/dist/ssr";

import { PublicPage } from "@/components/PublicPage";
import { exercicesDuChapitre } from "@/lib/annales-public";
import { chapitreParSlug, CHAPITRES, exerciceUrl, pageMetadata, SESSION_LABEL } from "@/lib/seo";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const c = chapitreParSlug((await params).slug);
  if (!c) return {};
  return pageMetadata({
    title: `${c.label} – Exercices du bac C et D Mauritanie corrigés | BacUp`,
    description: `${c.intro} Tous les exercices de ce chapitre tombés au bac C et D en Mauritanie, avec leur corrigé.`,
    path: `/chapitres/${c.slug}`,
  });
}

export default async function ChapitrePage({ params }: Props) {
  const c = chapitreParSlug((await params).slug);
  if (!c) notFound();
  const exos = await exercicesDuChapitre(c.slug);

  return (
    <PublicPage
      crumbs={[
        { name: "Accueil", path: "/" },
        { name: "Chapitres", path: "/chapitres" },
        { name: c.label, path: `/chapitres/${c.slug}` },
      ]}
    >
      <h1 className="font-display text-3xl font-extrabold md:text-4xl">{c.label} – Exercices du bac C et D corrigés</h1>
      <p className="mt-2 text-muted">{c.intro}</p>

      {exos.length > 0 ? (
        <ul className="mt-6 space-y-2">
          {exos.map((e) => (
            <li key={`${e.filiere}-${e.id}`}>
              <Link
                href={exerciceUrl(e.filiere, e.annee, e.exercice_numero, e.session)}
                className="surface surface-hover press flex items-center gap-3 p-3"
              >
                <span className="icon-tile h-10 w-10 bg-brand/10 text-brand">
                  <FileText size={20} weight="duotone" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block font-display font-bold">
                    Bac {e.filiere} {e.annee} – Exercice {e.exercice_numero}
                    {e.correction ? " corrigé" : ""}
                  </span>
                  <span className="block truncate text-xs text-muted">
                    {SESSION_LABEL[e.session]}
                    {e.chapitre ? ` · ${e.chapitre}` : ""}
                  </span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <p className="surface mt-6 p-4 text-sm text-muted">
          Les exercices de ce chapitre sont en cours de vérification par un professeur.{" "}
          <Link href="/bac" className="font-semibold text-brand hover:underline">
            Voir toutes les annales
          </Link>
        </p>
      )}

      <h2 className="font-display mt-10 text-lg font-extrabold">Les autres chapitres</h2>
      <ul className="mt-3 flex flex-wrap gap-2">
        {CHAPITRES.filter((x) => x.slug !== c.slug).map((x) => (
          <li key={x.slug}>
            <Link href={`/chapitres/${x.slug}`} className="pill press bg-brand/10 text-brand">
              {x.label}
            </Link>
          </li>
        ))}
      </ul>
    </PublicPage>
  );
}
