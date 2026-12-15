/**
 * /rappels — les 30 fiches de rappel de 5e et 6e (prérequis du bac C et D).
 * Page publique : la correction de l'appli y renvoie (« voir le rappel »).
 */
import type { Metadata } from "next";
import Link from "next/link";

import { RAPPELS } from "@/lib/rappels";

export const metadata: Metadata = {
  title: "BacUp · Rappels de 5e et 6e",
  description: "30 fiches courtes sur les notions de 5e et 6e qui servent le plus au bac.",
};

export default function RappelsPage() {
  return (
    <main className="app-bg min-h-[100dvh] px-5 py-10 text-ink">
      <article lang="fr" dir="ltr" className="mx-auto max-w-2xl">
        <h1 className="text-2xl font-extrabold">Rappels de 5e et 6e</h1>
        <p className="mt-2 text-sm leading-6 text-muted">
          Les notions de 5e et 6e qui reviennent le plus dans les sujets du bac, en une demi-page chacune, avec la page
          du manuel.
        </p>
        <ul className="mt-6 divide-y divide-slate-200 rounded-2xl border border-slate-200 bg-white">
          {RAPPELS.map((r) => (
            <li key={r.id}>
              <Link href={`/rappels/${r.id}`} className="flex items-baseline gap-3 px-4 py-3 hover:bg-slate-50">
                <span className="shrink-0 rounded-full bg-indigo-50 px-2 py-0.5 text-xs font-bold text-indigo-700">
                  {r.niveau}
                </span>
                <span className="text-sm font-semibold text-slate-900">{r.titre}</span>
              </Link>
            </li>
          ))}
        </ul>
      </article>
    </main>
  );
}
