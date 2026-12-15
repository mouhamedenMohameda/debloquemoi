/** /admin/qcm/<chapitre>/exercice/<id> — écrire ou modifier un exercice sur papier (« nouveau » pour en créer un). */
import Link from "next/link";
import { notFound } from "next/navigation";

import { AdminOnly } from "../../../../chapitres/AdminOnly";
import { banqueComplete } from "@/lib/bac-blanc-acces";
import { ExerciceForm } from "../../../formulaires";

export const metadata = {
  title: "Admin · exercice du bac blanc",
};

export default async function AdminExerciceEditionPage({ params }: { params: Promise<{ chapitre: string; id: string }> }) {
  const { chapitre, id } = await params;
  const ch = (await banqueComplete()).chapitres.find((c) => c.id === chapitre);
  const exercice = id === "nouveau" ? undefined : ch?.exercices.find((e) => e.id === id);
  return (
    <AdminOnly next={`/admin/qcm/${chapitre}/exercice/${id}`}>
      {!ch || (id !== "nouveau" && !exercice) ? (
        notFound()
      ) : (
        <main className="mx-auto max-w-2xl px-4 py-8">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h1 className="text-xl font-extrabold text-slate-900">
              {exercice ? `Modifier ${exercice.id}` : "Nouvel exercice sur papier"} · {ch.nom}
            </h1>
            <Link href={`/admin/qcm/${ch.id}`} className="text-sm font-semibold text-indigo-600 hover:underline">
              ← Retour au chapitre
            </Link>
          </div>
          <div className="mt-4">
            <ExerciceForm chapitre={ch.id} exercice={exercice} />
          </div>
        </main>
      )}
    </AdminOnly>
  );
}
