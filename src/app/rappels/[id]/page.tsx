/**
 * /rappels/<id> — une fiche de rappel de 5e ou 6e (ex. /rappels/N33).
 * Ouverte depuis la ligne « Ça vient de la 6e : … → voir le rappel » d'une
 * correction. Page publique, contenu statique (lib/rappels.ts).
 */
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { MathTextStatic } from "@/components/MathTextStatic";
import { RAPPELS, rappelParId } from "@/lib/rappels";

type Props = { params: Promise<{ id: string }> };

export function generateStaticParams() {
  return RAPPELS.map((r) => ({ id: r.id }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const r = rappelParId((await params).id);
  return { title: r ? `BacUp · ${r.titre}` : "BacUp · Rappel" };
}

export default async function RappelPage({ params }: Props) {
  const r = rappelParId((await params).id);
  if (!r) notFound();
  return (
    <main className="app-bg min-h-[100dvh] px-5 py-10 text-ink">
      <article lang="fr" dir="ltr" className="mx-auto max-w-2xl">
        <Link href="/rappels" className="text-sm font-semibold text-indigo-700 hover:underline">
          ← Tous les rappels
        </Link>
        <h1 className="mt-3 text-2xl font-extrabold">{r.titre}</h1>
        <p className="mt-1 text-sm italic text-muted">{r.manuel}</p>
        <div className="mt-5 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <MathTextStatic text={r.contenu} />
        </div>
      </article>
    </main>
  );
}
