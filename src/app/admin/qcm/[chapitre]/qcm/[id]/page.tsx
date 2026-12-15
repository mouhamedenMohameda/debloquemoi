/** /admin/qcm/<chapitre>/qcm/<id> — écrire ou modifier un QCM (« nouveau » pour en créer un). */
import Link from "next/link";
import { notFound } from "next/navigation";

import { AdminOnly } from "../../../../chapitres/AdminOnly";
import type { Niveau } from "@/lib/bac-blanc";
import { banqueComplete } from "@/lib/bac-blanc-acces";
import { QcmForm } from "../../../formulaires";

export const metadata = {
  title: "Admin · question du bac blanc",
};

export default async function AdminQcmEditionPage({
  params,
  searchParams,
}: {
  params: Promise<{ chapitre: string; id: string }>;
  searchParams: Promise<{ niveau?: string }>;
}) {
  const { chapitre, id } = await params;
  const { niveau } = await searchParams;
  const ch = (await banqueComplete()).chapitres.find((c) => c.id === chapitre);
  const qcm = id === "nouveau" ? undefined : ch?.qcm.find((q) => q.id === id);
  const n = Math.min(5, Math.max(1, Number(niveau) || 1)) as Niveau;
  return (
    <AdminOnly next={`/admin/qcm/${chapitre}/qcm/${id}`}>
      {!ch || (id !== "nouveau" && !qcm) ? (
        notFound()
      ) : (
        <main className="mx-auto max-w-2xl px-4 py-8">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h1 className="text-xl font-extrabold text-slate-900">
              {qcm ? `Modifier ${qcm.id}` : "Nouvelle question"} · {ch.nom}
            </h1>
            <Link href={`/admin/qcm/${ch.id}`} className="text-sm font-semibold text-indigo-600 hover:underline">
              ← Retour au chapitre
            </Link>
          </div>
          <div className="mt-4">
            <QcmForm chapitre={ch.id} erreurs={ch.erreurs} qcm={qcm} niveau={n} />
          </div>
        </main>
      )}
    </AdminOnly>
  );
}
