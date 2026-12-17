/**
 * /admin/qcm — banque du « bac blanc du jour » : la liste des chapitres,
 * leur état (brouillon ou publié, questions relues par niveau) et l'ajout
 * d'un chapitre. Chaque chapitre se modifie sur /admin/qcm/<chapitre>.
 */
import Link from "next/link";

import { AdminOnly } from "../chapitres/AdminOnly";
import { NIVEAUX, NOMS_MATIERES, betaMode, matiereDe, seulementRelus } from "@/lib/bac-blanc";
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
      <main className="mx-auto max-w-3xl px-3 pb-28 pt-6 sm:px-4">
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

        <ul className="mt-6 space-y-3">
          {banque.chapitres.map((ch) => {
            const manque = manquesPourJouer(ch, relus);
            const relues = ch.qcm.filter((q) => q.relu).length;
            const aRelire = ch.qcm.length - relues + ch.exercices.filter((e) => !e.relu).length;
            return (
              <li key={ch.id}>
                <Link
                  href={`/admin/qcm/${ch.id}`}
                  className="block rounded-2xl border border-slate-200 bg-white p-4 shadow-sm hover:border-indigo-300"
                >
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-base font-bold text-slate-900">{ch.nom}</span>
                    <span className="text-xs text-slate-500">
                      {NOMS_MATIERES[matiereDe(ch)]} · bac {ch.series}
                    </span>
                    {ch.publie ? (
                      <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[11px] font-bold text-emerald-800">Publié</span>
                    ) : (
                      <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-bold text-slate-600">Brouillon</span>
                    )}
                    {manque.length > 0 && (
                      <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[11px] font-bold text-amber-800">
                        Pas encore jouable
                      </span>
                    )}
                  </div>
                  <p className="mt-1 text-sm text-slate-600">
                    {relues}/{ch.qcm.length} questions relues
                    {aRelire > 0 ? ` · ${aRelire} élément${aRelire > 1 ? "s" : ""} à relire` : " · tout est relu"}
                  </p>
                  <div className="mt-2 grid grid-cols-3 gap-1 sm:grid-cols-6 text-center text-[11px] text-slate-500">
                    {NIVEAUX.map((n) => {
                      const qs = ch.qcm.filter((q) => q.niveau === n);
                      const ok = qs.filter((q) => q.relu).length;
                      return (
                        <span key={n} className={`rounded-md py-1 ${ok === qs.length && qs.length ? "bg-emerald-50 text-emerald-800" : "bg-amber-50 text-amber-800"}`}>
                          N{n} {ok}/{qs.length}
                        </span>
                      );
                    })}
                    <span className="rounded-md bg-slate-50 py-1">
                      Papier {ch.exercices.filter((e) => e.relu).length}/{ch.exercices.length}
                    </span>
                  </div>
                </Link>
              </li>
            );
          })}
        </ul>
        <p className="mt-1 text-xs text-slate-500">N1 à N5 : questions relues sur le total, à chaque niveau.</p>

        <div className="mt-8">
          <NouveauChapitreForm />
        </div>
      </main>
    </AdminOnly>
  );
}
