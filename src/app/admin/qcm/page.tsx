/**
 * /admin/qcm — banque du « bac blanc du jour » : la liste des chapitres,
 * leur état (brouillon ou publié, questions relues par niveau) et l'ajout
 * d'un chapitre. Chaque chapitre se modifie sur /admin/qcm/<chapitre>.
 */
import Link from "next/link";

import { AdminOnly } from "../chapitres/AdminOnly";
import { NIVEAUX, betaMode, seulementRelus } from "@/lib/bac-blanc";
import { banqueComplete } from "@/lib/bac-blanc-acces";
import { manquesPourJouer } from "@/lib/bac-blanc-validation";
import { NouveauChapitreForm } from "./formulaires";

export const metadata = {
  title: "Admin · QCM bac blanc",
};

export default async function AdminQcmPage() {
  const mode = betaMode();
  const relus = seulementRelus();
  const banque = await banqueComplete();
  return (
    <AdminOnly next="/admin/qcm">
      <main className="mx-auto max-w-3xl px-4 py-8">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h1 className="text-2xl font-extrabold text-slate-900">Bac blanc du jour · chapitres et questions</h1>
          <Link href="/admin" className="text-sm font-semibold text-indigo-600 hover:underline">
            ← Admin
          </Link>
        </div>
        <p className="mt-2 text-sm text-slate-600">
          Bêta : <strong>{mode === "off" ? "coupée" : mode === "admin" ? "admins seulement" : "ouverte à tous"}</strong>{" "}
          (variable BAC_BLANC_BETA).{" "}
          {relus
            ? "Les élèves ne voient que les questions relues."
            : mode === "on"
              ? "Les élèves voient aussi les questions pas encore relues (BAC_BLANC_RELUS_SEULEMENT=non)."
              : "En mode admin, toutes les questions sont tirées pour pouvoir essayer."}{" "}
          Un chapitre est visible quand il est publié, au programme de la série de l&apos;élève et qu&apos;il a au
          moins 3 questions à chaque niveau.
        </p>
        {banque.source === "depart" && (
          <p className="mt-2 rounded-lg bg-amber-50 px-3 py-2 text-xs text-amber-900">
            Ce sont les chapitres livrés avec l&apos;app. Au premier enregistrement, ils seront recopiés dans{" "}
            <code>{banque.dossier}</code> et c&apos;est ce dossier qui comptera ensuite.
          </p>
        )}

        <table className="mt-6 w-full rounded-xl bg-white text-left text-sm shadow-sm">
          <thead>
            <tr className="text-xs text-slate-500">
              <th className="px-3 py-2">Chapitre</th>
              <th className="px-2 py-2">État</th>
              {NIVEAUX.map((n) => (
                <th key={n} className="px-2 py-2 text-center">
                  N{n}
                </th>
              ))}
              <th className="px-2 py-2 text-center">Papier</th>
            </tr>
          </thead>
          <tbody>
            {banque.chapitres.map((ch) => {
              const manque = manquesPourJouer(ch, relus);
              return (
                <tr key={ch.id} className="border-t border-slate-100 align-top">
                  <td className="px-3 py-2 font-semibold">
                    <Link href={`/admin/qcm/${ch.id}`} className="text-indigo-700 hover:underline">
                      {ch.nom}
                    </Link>
                    <span className="block text-xs font-normal text-slate-500">bac {ch.series}</span>
                  </td>
                  <td className="px-2 py-2 text-xs">
                    {ch.publie ? (
                      <span className="font-bold text-emerald-700">Publié</span>
                    ) : (
                      <span className="font-bold text-slate-500">Brouillon</span>
                    )}
                    {manque.length > 0 && <span className="block text-amber-700">Pas encore jouable</span>}
                  </td>
                  {NIVEAUX.map((n) => {
                    const qs = ch.qcm.filter((q) => q.niveau === n);
                    return (
                      <td key={n} className="px-2 py-2 text-center">
                        {qs.filter((q) => q.relu).length}/{qs.length}
                      </td>
                    );
                  })}
                  <td className="px-2 py-2 text-center">
                    {ch.exercices.filter((e) => e.relu).length}/{ch.exercices.length}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
        <p className="mt-1 text-xs text-slate-500">Questions relues / total, par niveau.</p>

        <div className="mt-8">
          <NouveauChapitreForm />
        </div>
      </main>
    </AdminOnly>
  );
}
