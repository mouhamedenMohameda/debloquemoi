/**
 * /admin/qcm/<chapitre> — un chapitre du « bac blanc du jour ».
 *
 * En haut, l'essentiel : publié ou brouillon, et la relecture niveau par
 * niveau (combien de questions relues). Dessous, des sections fermées par
 * défaut : chaque niveau de QCM, les exercices sur papier, les erreurs
 * fréquentes, les réglages. Chaque question a un seul bouton bien visible
 * pour la marquer relue. Pensé pour être utilisable sur un téléphone.
 */
import Link from "next/link";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";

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
import { ActionBouton, ChapitreForm, ErreurForm, SupprimerChapitreForm } from "../formulaires";
import { ZoneToast } from "../Toast";

export const metadata = {
  title: "Admin · chapitre du bac blanc",
};

const carte = "rounded-2xl border border-slate-200 bg-white p-4 shadow-sm";

function Badge({ ok }: { ok: boolean }) {
  return ok ? (
    <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[11px] font-bold text-emerald-800">Relue ✓</span>
  ) : (
    <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[11px] font-bold text-amber-800">À relire</span>
  );
}

/** Le bouton de relecture : vert et bien visible tant que c'est à faire, discret ensuite. */
function BoutonRelu({ chapitre, id, relu, feminin = true }: { chapitre: string; id: string; relu: boolean; feminin?: boolean }) {
  return relu ? (
    <ActionBouton
      action={basculerReluAction}
      champs={{ chapitre, id, relu: "0" }}
      label="Remettre à relire"
      className="text-sm font-semibold text-slate-500 hover:underline"
    />
  ) : (
    <ActionBouton
      action={basculerReluAction}
      champs={{ chapitre, id, relu: "1" }}
      label={feminin ? "✓ Marquer relue" : "✓ Marquer relu"}
      className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-bold text-white hover:bg-emerald-700"
    />
  );
}

/** Barre « x/y relues ». */
function Jauge({ relus, total }: { relus: number; total: number }) {
  const pc = total ? Math.round((relus / total) * 100) : 0;
  return (
    <span className="flex shrink-0 items-center gap-2">
      <span className="hidden h-2 w-20 overflow-hidden rounded-full bg-slate-200 min-[400px]:block sm:w-28">
        <span
          className={`block h-full rounded-full ${relus === total && total > 0 ? "bg-emerald-500" : "bg-amber-400"}`}
          style={{ width: `${pc}%` }}
        />
      </span>
      <span className="whitespace-nowrap text-xs font-semibold text-slate-600">
        {relus}/{total} relues
      </span>
    </span>
  );
}

/** Section repliable, fermée par défaut (sauf celle où l'on revient après un enregistrement). */
function Section({
  id,
  titre,
  sous,
  droite,
  ouvert,
  children,
  danger,
}: {
  id: string;
  titre: string;
  sous?: string;
  droite?: ReactNode;
  ouvert: boolean;
  children: ReactNode;
  danger?: boolean;
}) {
  return (
    <details id={id} open={ouvert} className={`group ${carte} ${danger ? "border-rose-200" : ""} scroll-mt-24`}>
      <summary className="flex cursor-pointer list-none items-center gap-3 [&::-webkit-details-marker]:hidden">
        <span className="text-xs text-slate-400 transition-transform group-open:rotate-90" aria-hidden>
          ▶
        </span>
        <span className="min-w-0 flex-1">
          <span className={`block text-base font-bold ${danger ? "text-rose-700" : "text-slate-900"}`}>{titre}</span>
          {sous && <span className="block text-xs text-slate-500">{sous}</span>}
        </span>
        {droite}
      </summary>
      <div className="mt-4">{children}</div>
    </details>
  );
}

export default async function AdminChapitrePage({
  params,
  searchParams,
}: {
  params: Promise<{ chapitre: string }>;
  searchParams: Promise<{ ouvert?: string }>;
}) {
  const { chapitre: id } = await params;
  const { ouvert } = await searchParams;
  const ch = (await banqueComplete()).chapitres.find((c) => c.id === id);
  if (!ch) return <AdminOnly next={`/admin/qcm/${id}`}>{notFound()}</AdminOnly>;

  const relus = seulementRelus();
  const manque = manquesPourJouer(ch, relus);
  const nomErreur = new Map(ch.erreurs.map((e) => [e.id, e.nom]));
  const parNiveau = NIVEAUX.map((n) => {
    const qs = ch.qcm.filter((q) => q.niveau === n);
    return { n, qs, relues: qs.filter((q) => q.relu).length };
  });
  const papierRelus = ch.exercices.filter((e) => e.relu).length;
  const totalRelues = ch.qcm.filter((q) => q.relu).length;

  return (
    <AdminOnly next={`/admin/qcm/${id}`}>
      <main className="mx-auto max-w-3xl space-y-4 px-3 pb-28 pt-6 sm:px-4">
        <Link href="/admin/qcm" className="text-sm font-semibold text-indigo-600 hover:underline">
          ← Tous les chapitres
        </Link>
        <h1 className="text-2xl font-extrabold text-slate-900">{ch.nom}</h1>

        {/* 1. Publié ou brouillon */}
        <section className={`${carte} flex flex-wrap items-center justify-between gap-3`}>
          <div className="min-w-0 flex-1 text-sm">
            {ch.publie ? (
              <p className="font-bold text-emerald-700">Publié : les élèves du bac {ch.series} le voient.</p>
            ) : (
              <p className="font-bold text-slate-700">Brouillon : les élèves ne le voient pas.</p>
            )}
            {manque.length > 0 && (
              <p className="mt-1 text-xs text-amber-800">
                Pas encore jouable : il faut au moins 3 questions{relus ? " relues" : ""} à chaque niveau ({manque.join(", ")}).
              </p>
            )}
          </div>
          <ActionBouton
            action={publierChapitreAction}
            champs={{ chapitre: ch.id, publie: ch.publie ? "0" : "1" }}
            label={ch.publie ? "Repasser en brouillon" : "Publier"}
            confirmer={ch.publie ? "Les élèves ne verront plus ce chapitre. Continuer ?" : undefined}
            className={`rounded-lg px-4 py-2 text-sm font-bold ${
              ch.publie ? "border border-slate-300 text-slate-700" : "bg-emerald-600 text-white"
            }`}
          />
        </section>

        {/* 2. Relecture : où en est chaque niveau */}
        <section className={carte}>
          <h2 className="text-base font-bold text-slate-900">
            Relecture · {totalRelues}/{ch.qcm.length} questions relues
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Ouvre un niveau, lis chaque question avec ses réponses et son explication, puis touche{" "}
            <strong>« Marquer relue »</strong>.{" "}
            {relus
              ? "Les élèves ne voient que les questions relues."
              : "Quand la bêta sera ouverte à tous, les élèves ne verront que les questions relues."}
          </p>
          <ul className="mt-3 divide-y divide-slate-100">
            {parNiveau.map(({ n, qs, relues }) => (
              <li key={n}>
                <Link
                  href={`/admin/qcm/${ch.id}?ouvert=n${n}#niveau-${n}`}
                  className="flex items-center justify-between gap-3 rounded-lg px-1 py-2.5 hover:bg-slate-50"
                >
                  <span className="min-w-0 text-sm">
                    <span className="font-bold text-slate-900">Niveau {n}</span>{" "}
                    <span className="text-slate-600">· {ch.niveaux[n].titre}</span>
                  </span>
                  <Jauge relus={relues} total={qs.length} />
                </Link>
              </li>
            ))}
            <li>
              <Link
                href={`/admin/qcm/${ch.id}?ouvert=papier#papier`}
                className="flex items-center justify-between gap-3 rounded-lg px-1 py-2.5 hover:bg-slate-50"
              >
                <span className="text-sm font-bold text-slate-900">Exercices sur papier</span>
                <Jauge relus={papierRelus} total={ch.exercices.length} />
              </Link>
            </li>
          </ul>
        </section>

        {/* 3. Les questions, niveau par niveau */}
        {parNiveau.map(({ n, qs, relues }) => {
          const aRelire = qs.length - relues;
          return (
            <Section
              key={n}
              id={`niveau-${n}`}
              ouvert={ouvert === `n${n}`}
              titre={`Niveau ${n} · ${ch.niveaux[n].titre}`}
              sous={ch.niveaux[n].description}
              droite={<Jauge relus={relues} total={qs.length} />}
            >
              <div className="flex flex-wrap gap-2">
                <Link
                  href={`/admin/qcm/${ch.id}/qcm/nouveau?niveau=${n}`}
                  className="rounded-lg bg-indigo-600 px-3 py-2 text-sm font-bold text-white"
                >
                  + Ajouter une question
                </Link>
                {aRelire > 1 && (
                  <ActionBouton
                    action={relireNiveauAction}
                    champs={{ chapitre: ch.id, niveau: n }}
                    label={`Tout marquer relu (${aRelire})`}
                    confirmer={`As-tu bien relu les ${aRelire} questions du niveau ${n} ?`}
                    className="rounded-lg border border-emerald-300 px-3 py-2 text-sm font-bold text-emerald-800"
                  />
                )}
              </div>
              <ol className="mt-4 space-y-4">
                {qs.map((q, i) => (
                  <li
                    key={q.id}
                    id={q.id}
                    className={`scroll-mt-24 rounded-xl border p-3 ${q.relu ? "border-slate-200" : "border-amber-300 bg-amber-50/40"}`}
                  >
                    <div className="mb-2 flex flex-wrap items-center gap-2">
                      <span className="text-sm font-bold text-slate-900">Question {i + 1}</span>
                      <Badge ok={q.relu} />
                      {q.source && <span className="text-xs text-slate-500">annale : {q.source}</span>}
                    </div>
                    <MathText text={q.enonce} />
                    <ul className="mt-2 space-y-1.5">
                      {q.choix.map((c, k) => (
                        <li
                          key={k}
                          className={`rounded-lg border px-3 py-1.5 text-sm ${
                            c.juste ? "border-emerald-300 bg-emerald-50" : "border-slate-200 bg-white"
                          }`}
                        >
                          <MathText text={c.texte} />
                          <p className="text-xs font-semibold text-slate-600">
                            {c.juste ? "✓ Bonne réponse" : `Piège : ${nomErreur.get(c.erreur ?? "") ?? "erreur non précisée"}`}
                          </p>
                        </li>
                      ))}
                    </ul>
                    <div className="mt-2 rounded-lg bg-indigo-50 px-3 py-2 text-sm">
                      <p className="text-xs font-bold text-indigo-800">Explication montrée à l&apos;élève</p>
                      <MathText text={q.explication} />
                    </div>
                    <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-slate-100 pt-3">
                      <BoutonRelu chapitre={ch.id} id={q.id} relu={q.relu} />
                      <Link href={`/admin/qcm/${ch.id}/qcm/${q.id}`} className="text-sm font-semibold text-indigo-600 hover:underline">
                        Modifier
                      </Link>
                      <ActionBouton
                        action={supprimerQcmAction}
                        champs={{ chapitre: ch.id, id: q.id }}
                        label="Supprimer"
                        confirmer="Supprimer cette question ?"
                        className="text-sm font-semibold text-rose-600 hover:underline"
                      />
                    </div>
                  </li>
                ))}
              </ol>
              {qs.length === 0 && <p className="mt-3 text-sm text-slate-500">Aucune question à ce niveau pour l&apos;instant.</p>}
            </Section>
          );
        })}

        {/* 4. Exercices sur papier */}
        <Section
          id="papier"
          ouvert={ouvert === "papier"}
          titre="Exercices sur papier"
          sous="Tous les 2 jours, 3 exercices que l'élève fait sur une feuille puis corrige avec le barème."
          droite={<Jauge relus={papierRelus} total={ch.exercices.length} />}
        >
          <Link
            href={`/admin/qcm/${ch.id}/exercice/nouveau`}
            className="inline-block rounded-lg bg-indigo-600 px-3 py-2 text-sm font-bold text-white"
          >
            + Ajouter un exercice
          </Link>
          <ol className="mt-4 space-y-4">
            {ch.exercices.map((e) => (
              <li
                key={e.id}
                id={e.id}
                className={`scroll-mt-24 rounded-xl border p-3 ${e.relu ? "border-slate-200" : "border-amber-300 bg-amber-50/40"}`}
              >
                <div className="mb-2 flex flex-wrap items-center gap-2">
                  <span className="text-sm font-bold text-slate-900">{e.titre}</span>
                  <Badge ok={e.relu} />
                  <span className="text-xs text-slate-500">difficulté {e.difficulte}/3</span>
                  {e.source && <span className="text-xs text-slate-500">annale : {e.source}</span>}
                </div>
                <MathText text={e.enonce} />
                <details className="mt-2 rounded-lg bg-slate-50 px-3 py-2">
                  <summary className="cursor-pointer text-xs font-bold text-slate-700">
                    Corrigé et barème ({totalBareme(e)} points)
                  </summary>
                  <div className="mt-2">
                    <MathText text={e.corrige} />
                  </div>
                  <ul className="mt-2 space-y-1 text-xs">
                    {e.bareme.map((c, i) => (
                      <li key={i} className="flex justify-between gap-3 border-t border-slate-200 pt-1">
                        <span>
                          <strong>{c.question}</strong> · {c.critere}
                        </span>
                        <span className="whitespace-nowrap font-semibold">{c.points} pt</span>
                      </li>
                    ))}
                  </ul>
                </details>
                <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-slate-100 pt-3">
                  <BoutonRelu chapitre={ch.id} id={e.id} relu={e.relu} feminin={false} />
                  <Link href={`/admin/qcm/${ch.id}/exercice/${e.id}`} className="text-sm font-semibold text-indigo-600 hover:underline">
                    Modifier
                  </Link>
                  <ActionBouton
                    action={supprimerExerciceAction}
                    champs={{ chapitre: ch.id, id: e.id }}
                    label="Supprimer"
                    confirmer="Supprimer cet exercice ?"
                    className="text-sm font-semibold text-rose-600 hover:underline"
                  />
                </div>
              </li>
            ))}
          </ol>
        </Section>

        {/* 5. Erreurs fréquentes */}
        <Section
          id="erreurs"
          ouvert={ouvert === "erreurs"}
          titre={`Erreurs fréquentes · ${ch.erreurs.length}`}
          sous="Chaque mauvaise réponse d'une question correspond à une erreur ; l'élève qui la choisit voit le conseil."
        >
          <div className="space-y-3">
            <p className="text-xs font-bold uppercase tracking-wide text-slate-500">Ajouter une erreur</p>
            <ErreurForm chapitre={ch.id} />
            <p className="pt-2 text-xs font-bold uppercase tracking-wide text-slate-500">Erreurs déjà écrites</p>
            {ch.erreurs.map((e) => (
              <ErreurForm key={e.id} chapitre={ch.id} erreur={e} />
            ))}
          </div>
        </Section>

        {/* 6. Réglages */}
        <Section id="reglages" ouvert={ouvert === "reglages"} titre="Réglages du chapitre" sous="Nom, séries et titres des 5 niveaux.">
          <ChapitreForm chapitre={ch} />
        </Section>

        <Section id="supprimer" ouvert={false} titre="Supprimer le chapitre" danger>
          <SupprimerChapitreForm id={ch.id} />
        </Section>

        <ZoneToast />
      </main>
    </AdminOnly>
  );
}
