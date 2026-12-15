/**
 * /admin/qcm/<chapitre> — un chapitre du « bac blanc du jour » : réglages,
 * publication, erreurs fréquentes, QCM par niveau et exercices sur papier.
 */
import Link from "next/link";
import { notFound } from "next/navigation";

import { AdminOnly } from "../../chapitres/AdminOnly";
import { MathText } from "@/components/MathText";
import { NIVEAUX, seulementRelus, totalBareme } from "@/lib/bac-blanc";
import { banqueComplete } from "@/lib/bac-blanc-acces";
import { manquesPourJouer } from "@/lib/bac-blanc-validation";
import {
  basculerReluAction,
  publierChapitreAction,
  relireNiveauAction,
  supprimerExerciceAction,
  supprimerQcmAction,
} from "../actions";
import { ChapitreForm, ErreurForm, SupprimerChapitreForm } from "../formulaires";

export const metadata = {
  title: "Admin · chapitre du bac blanc",
};

function Badge({ ok }: { ok: boolean }) {
  return ok ? (
    <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[11px] font-bold text-emerald-800">relu</span>
  ) : (
    <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[11px] font-bold text-amber-800">à relire</span>
  );
}

function Relu({ chapitre, id, relu }: { chapitre: string; id: string; relu: boolean }) {
  return (
    <form action={basculerReluAction} className="inline">
      <input type="hidden" name="chapitre" value={chapitre} />
      <input type="hidden" name="id" value={id} />
      <input type="hidden" name="relu" value={relu ? "0" : "1"} />
      <button className="text-xs font-semibold text-indigo-600 hover:underline">
        {relu ? "Remettre à relire" : "Marquer relue"}
      </button>
    </form>
  );
}

function Supprimer({ chapitre, id, action }: { chapitre: string; id: string; action: (fd: FormData) => Promise<void> }) {
  return (
    <form action={action} className="inline">
      <input type="hidden" name="chapitre" value={chapitre} />
      <input type="hidden" name="id" value={id} />
      <button className="text-xs font-semibold text-rose-600 hover:underline">Supprimer</button>
    </form>
  );
}

const carte = "mt-6 rounded-xl border border-slate-200 bg-white p-4";

export default async function AdminChapitrePage({ params }: { params: Promise<{ chapitre: string }> }) {
  const { chapitre: id } = await params;
  const ch = (await banqueComplete()).chapitres.find((c) => c.id === id);
  return (
    <AdminOnly next={`/admin/qcm/${id}`}>
      {!ch ? (
        notFound()
      ) : (
        <main className="mx-auto max-w-3xl px-4 py-8">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h1 className="text-2xl font-extrabold text-slate-900">{ch.nom}</h1>
            <Link href="/admin/qcm" className="text-sm font-semibold text-indigo-600 hover:underline">
              ← Tous les chapitres
            </Link>
          </div>

          <section className={carte}>
            {(() => {
              const manque = manquesPourJouer(ch, seulementRelus());
              return (
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="text-sm">
                    {ch.publie ? (
                      <p className="font-bold text-emerald-700">Publié : visible par les élèves du bac {ch.series}.</p>
                    ) : (
                      <p className="font-bold text-slate-600">Brouillon : invisible pour les élèves.</p>
                    )}
                    {manque.length > 0 && (
                      <p className="text-xs text-amber-800">
                        Pas encore jouable, il faut au moins 3 questions{seulementRelus() ? " relues" : ""} par niveau ({manque.join(", ")}).
                      </p>
                    )}
                  </div>
                  <form action={publierChapitreAction}>
                    <input type="hidden" name="chapitre" value={ch.id} />
                    <input type="hidden" name="publie" value={ch.publie ? "0" : "1"} />
                    <button
                      className={`rounded-lg px-4 py-2 text-sm font-bold ${
                        ch.publie ? "border border-slate-300 text-slate-700" : "bg-emerald-600 text-white"
                      }`}
                    >
                      {ch.publie ? "Repasser en brouillon" : "Publier"}
                    </button>
                  </form>
                </div>
              );
            })()}
          </section>

          <details className={carte}>
            <summary className="cursor-pointer text-sm font-bold text-slate-800">Nom, séries et titres des niveaux</summary>
            <div className="mt-3">
              <ChapitreForm chapitre={ch} />
            </div>
          </details>

          <details className={carte}>
            <summary className="cursor-pointer text-sm font-bold text-slate-800">
              Erreurs fréquentes · {ch.erreurs.length}
              <span className="block text-xs font-normal text-slate-500">
                Chaque mauvaise réponse d&apos;un QCM nomme l&apos;erreur qu&apos;elle piège ; l&apos;élève voit le conseil.
              </span>
            </summary>
            <div className="mt-3 space-y-4">
              {ch.erreurs.map((e) => (
                <ErreurForm key={e.id} chapitre={ch.id} erreur={e} />
              ))}
              <div className="border-t border-slate-100 pt-3">
                <ErreurForm chapitre={ch.id} />
              </div>
            </div>
          </details>

          {NIVEAUX.map((n) => {
            const qs = ch.qcm.filter((q) => q.niveau === n);
            const nomErreur = new Map(ch.erreurs.map((e) => [e.id, e.nom]));
            const aRelire = qs.filter((q) => !q.relu).length;
            return (
              <details key={n} className={carte}>
                <summary className="cursor-pointer text-sm font-bold text-slate-800">
                  Niveau {n} : {ch.niveaux[n].titre} · {qs.length} QCM, {qs.length - aRelire} relus
                  <span className="block text-xs font-normal text-slate-500">{ch.niveaux[n].description}</span>
                </summary>
                <div className="mt-3 flex flex-wrap gap-3">
                  <Link
                    href={`/admin/qcm/${ch.id}/qcm/nouveau?niveau=${n}`}
                    className="rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-bold text-white"
                  >
                    + Ajouter une question au niveau {n}
                  </Link>
                  {aRelire > 0 && (
                    <form action={relireNiveauAction}>
                      <input type="hidden" name="chapitre" value={ch.id} />
                      <input type="hidden" name="niveau" value={n} />
                      <button className="rounded-lg border border-emerald-300 px-3 py-1.5 text-xs font-bold text-emerald-800">
                        Marquer les {aRelire} relues
                      </button>
                    </form>
                  )}
                </div>
                <ol className="mt-2 divide-y divide-slate-100">
                  {qs.map((q) => (
                    <li key={q.id} id={q.id} className="py-4">
                      <div className="mb-2 flex flex-wrap items-center gap-3 text-xs text-slate-500">
                        <code className="font-mono font-semibold text-slate-700">{q.id}</code>
                        <Badge ok={q.relu} />
                        {q.source && <span>source : {q.source}</span>}
                        <Link href={`/admin/qcm/${ch.id}/qcm/${q.id}`} className="font-semibold text-indigo-600 hover:underline">
                          Modifier
                        </Link>
                        <Relu chapitre={ch.id} id={q.id} relu={q.relu} />
                        <Supprimer chapitre={ch.id} id={q.id} action={supprimerQcmAction} />
                      </div>
                      <MathText text={q.enonce} />
                      <ul className="mt-2 space-y-1">
                        {q.choix.map((c, i) => (
                          <li
                            key={i}
                            className={`rounded-lg border px-3 py-1.5 text-sm ${
                              c.juste ? "border-emerald-300 bg-emerald-50" : "border-slate-200 bg-slate-50"
                            }`}
                          >
                            <MathText text={c.texte} />
                            <p className="text-xs font-semibold text-slate-600">
                              {c.juste ? "✓ Bonne réponse" : `✗ Piège : ${nomErreur.get(c.erreur ?? "") ?? c.erreur}`}
                            </p>
                          </li>
                        ))}
                      </ul>
                      <div className="mt-2 rounded-lg bg-indigo-50 px-3 py-2 text-sm">
                        <p className="text-xs font-bold text-indigo-800">Explication montrée à l&apos;élève</p>
                        <MathText text={q.explication} />
                      </div>
                    </li>
                  ))}
                </ol>
              </details>
            );
          })}

          <details className={carte}>
            <summary className="cursor-pointer text-sm font-bold text-slate-800">
              Exercices sur papier · {ch.exercices.length}, {ch.exercices.filter((e) => e.relu).length} relus
            </summary>
            <Link
              href={`/admin/qcm/${ch.id}/exercice/nouveau`}
              className="mt-3 inline-block rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-bold text-white"
            >
              + Ajouter un exercice
            </Link>
            <ol className="mt-2 divide-y divide-slate-100">
              {ch.exercices.map((e) => (
                <li key={e.id} id={e.id} className="py-4">
                  <div className="mb-2 flex flex-wrap items-center gap-3 text-xs text-slate-500">
                    <code className="font-mono font-semibold text-slate-700">{e.id}</code>
                    <Badge ok={e.relu} />
                    <span>difficulté {e.difficulte}/3</span>
                    {e.source && <span>source : {e.source}</span>}
                    <Link href={`/admin/qcm/${ch.id}/exercice/${e.id}`} className="font-semibold text-indigo-600 hover:underline">
                      Modifier
                    </Link>
                    <Relu chapitre={ch.id} id={e.id} relu={e.relu} />
                    <Supprimer chapitre={ch.id} id={e.id} action={supprimerExerciceAction} />
                  </div>
                  <h3 className="font-bold text-slate-900">{e.titre}</h3>
                  <MathText text={e.enonce} />
                  <div className="mt-2 rounded-lg bg-slate-50 px-3 py-2">
                    <p className="text-xs font-bold text-slate-700">Corrigé</p>
                    <MathText text={e.corrige} />
                  </div>
                  <table className="mt-2 w-full text-left text-xs">
                    <tbody>
                      {e.bareme.map((c, i) => (
                        <tr key={i} className="border-t border-slate-100">
                          <td className="py-1 pr-2">{c.question}</td>
                          <td className="py-1 pr-2">{c.critere}</td>
                          <td className="py-1">{c.points}</td>
                        </tr>
                      ))}
                      <tr className="border-t border-slate-200 font-bold">
                        <td className="py-1 pr-2" colSpan={2}>
                          Total
                        </td>
                        <td className="py-1">{totalBareme(e)}</td>
                      </tr>
                    </tbody>
                  </table>
                </li>
              ))}
            </ol>
          </details>

          <details className={`${carte} border-rose-200`}>
            <summary className="cursor-pointer text-sm font-bold text-rose-700">Supprimer le chapitre</summary>
            <div className="mt-3">
              <SupprimerChapitreForm id={ch.id} />
            </div>
          </details>
        </main>
      )}
    </AdminOnly>
  );
}
