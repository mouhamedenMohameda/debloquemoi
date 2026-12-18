/**
 * Cadre des pages publiques indexées (annales, chapitres) : barre visiteur si
 * pas de compte, fil d'Ariane visible + BreadcrumbList pour Google, et un
 * appel à l'action en bas.
 */
import Link from "next/link";
import { ArrowRight, CaretRight } from "@phosphor-icons/react/dist/ssr";

import { GuestBar } from "@/components/GuestBar";
import { JsonLd } from "@/components/JsonLd";
import { getSession } from "@/lib/session";
import { breadcrumbLd } from "@/lib/seo";

export type Crumb = { name: string; path: string };

export async function PublicPage({
  crumbs,
  children,
}: {
  crumbs: Crumb[];
  children: React.ReactNode;
}) {
  const session = await getSession();
  return (
    <>
      {!session && <GuestBar />}
      <JsonLd data={breadcrumbLd(crumbs)} />
      <main className="mx-auto w-full max-w-3xl px-4 py-6 md:py-10">
        <nav aria-label="Fil d'Ariane" className="mb-5 text-xs text-muted">
          <ol className="flex flex-wrap items-center gap-1">
            {crumbs.map((c, i) => (
              <li key={c.path} className="flex items-center gap-1">
                {i > 0 && <CaretRight size={11} weight="bold" aria-hidden />}
                {i === crumbs.length - 1 ? (
                  <span aria-current="page" className="font-semibold text-ink">
                    {c.name}
                  </span>
                ) : (
                  <Link href={c.path} className="hover:text-ink">
                    {c.name}
                  </Link>
                )}
              </li>
            ))}
          </ol>
        </nav>
        {children}
        <section className="surface mt-10 p-6 text-center">
          <h2 className="font-display text-xl font-extrabold">Bloqué sur un exercice ?</h2>
          <p className="mx-auto mt-1 max-w-[46ch] text-sm text-muted">
            Photographie-le dans BacUp : tu reçois d&apos;abord un indice, puis la correction étape par étape si tu veux.
          </p>
          <Link
            href={session ? "/" : "/register"}
            className="btn-brand group mt-4 inline-flex !rounded-full !px-6 !py-3"
          >
            {session ? "Corriger mon exercice" : "Demander un compte · 10 crédits offerts"}
            <ArrowRight size={16} weight="bold" />
          </Link>
        </section>
      </main>
    </>
  );
}
