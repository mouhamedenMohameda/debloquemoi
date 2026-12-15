/**
 * /admin/qcm — relecture de la banque du « bac blanc quotidien ».
 *
 * Affiche chaque QCM avec sa bonne réponse, l'erreur piégée par chaque
 * mauvais choix et l'explication, puis les exercices sur papier avec leur
 * barème. Pour valider une question : passer `relu: true` dans
 * src/data/bac-blanc/<chapitre>.ts. Quand BAC_BLANC_BETA=on, seules les
 * questions relues sont tirées pour les élèves.
 */
import Link from "next/link";

import { AdminOnly } from "../chapitres/AdminOnly";
import { MathText } from "@/components/MathText";
import { NIVEAUX, betaMode, totalBareme, type ChapitreBanque } from "@/lib/bac-blanc";
import { CHAPITRES } from "@/data/bac-blanc";

export const metadata = {
  title: "Admin · QCM bac blanc",
};

function Badge({ ok }: { ok: boolean }) {
  return ok ? (
    <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[11px] font-bold text-emerald-800">relu</span>
  ) : (
    <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[11px] font-bold text-amber-800">à relire</span>
  );
}

function Chapitre({ ch }: { ch: ChapitreBanque }) {
  const nomErreur = new Map(ch.erreurs.map((e) => [e.id, e.nom]));
  return (
    <section id={ch.id} className="mt-10">
      <h2 className="text-xl font-extrabold text-slate-900">
        {ch.nom} <span className="text-sm font-semibold text-slate-500">(série {ch.series})</span>
      </h2>
      {NIVEAUX.map((n) => {
        const qs = ch.qcm.filter((q) => q.niveau === n);
        return (
          <details key={n} className="mt-4 rounded-xl border border-slate-200 bg-white" open={n === 1}>
            <summary className="cursor-pointer px-4 py-3 text-sm font-bold text-slate-800">
              Niveau {n} : {ch.niveaux[n].titre} · {qs.length} QCM, {qs.filter((q) => q.relu).length} relus
              <span className="block text-xs font-normal text-slate-500">{ch.niveaux[n].description}</span>
            </summary>
            <ol className="divide-y divide-slate-100">
              {qs.map((q) => (
                <li key={q.id} className="px-4 py-4">
                  <div className="mb-2 flex flex-wrap items-center gap-2 text-xs text-slate-500">
                    <code className="font-mono font-semibold text-slate-700">{q.id}</code>
                    <Badge ok={q.relu} />
                    {q.source && <span>source : {q.source}</span>}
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

      <details className="mt-4 rounded-xl border border-slate-200 bg-white">
        <summary className="cursor-pointer px-4 py-3 text-sm font-bold text-slate-800">
          Exercices sur papier · {ch.exercices.length}, {ch.exercices.filter((e) => e.relu).length} relus
        </summary>
        <ol className="divide-y divide-slate-100">
          {ch.exercices.map((e) => (
            <li key={e.id} className="px-4 py-4">
              <div className="mb-2 flex flex-wrap items-center gap-2 text-xs text-slate-500">
                <code className="font-mono font-semibold text-slate-700">{e.id}</code>
                <Badge ok={e.relu} />
                <span>difficulté {e.difficulte}/3</span>
                {e.source && <span>source : {e.source}</span>}
              </div>
              <h3 className="font-bold text-slate-900">{e.titre}</h3>
              <MathText text={e.enonce} />
              <div className="mt-2 rounded-lg bg-slate-50 px-3 py-2">
                <p className="text-xs font-bold text-slate-700">Corrigé</p>
                <MathText text={e.corrige} />
              </div>
              <table className="mt-2 w-full text-left text-xs">
                <thead>
                  <tr className="text-slate-500">
                    <th className="py-1 pr-2">Question</th>
                    <th className="py-1 pr-2">Critère</th>
                    <th className="py-1">Points</th>
                  </tr>
                </thead>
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
    </section>
  );
}

export default async function AdminQcmPage() {
  const mode = betaMode();
  return (
    <AdminOnly next="/admin/qcm">
      <main className="mx-auto max-w-3xl px-4 py-8">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h1 className="text-2xl font-extrabold text-slate-900">QCM du bac blanc quotidien</h1>
          <Link href="/admin" className="text-xs font-semibold text-indigo-600 underline-offset-2 hover:underline">
            ← Admin
          </Link>
        </div>
        <p className="mt-2 text-sm text-slate-600">
          Bêta : <strong>{mode === "off" ? "coupée" : mode === "admin" ? "admins seulement" : "ouverte à tous"}</strong>{" "}
          (variable BAC_BLANC_BETA). Pour valider une question, passer <code>relu: true</code> dans{" "}
          <code>src/data/bac-blanc/&lt;chapitre&gt;.ts</code>. Quand la bêta est ouverte à tous, seules les questions
          relues sont tirées, sauf si BAC_BLANC_RELUS_SEULEMENT=non. Les bonnes réponses calculables se revérifient avec{" "}
          <code>python3 scripts/verifier-qcm.py</code>.
        </p>

        <table className="mt-6 w-full rounded-xl bg-white text-left text-sm shadow-sm">
          <thead>
            <tr className="text-xs text-slate-500">
              <th className="px-3 py-2">Chapitre</th>
              {NIVEAUX.map((n) => (
                <th key={n} className="px-2 py-2 text-center">
                  N{n}
                </th>
              ))}
              <th className="px-2 py-2 text-center">Papier</th>
            </tr>
          </thead>
          <tbody>
            {CHAPITRES.map((ch) => (
              <tr key={ch.id} className="border-t border-slate-100">
                <td className="px-3 py-2 font-semibold">
                  <a href={`#${ch.id}`} className="text-indigo-700 hover:underline">
                    {ch.nom}
                  </a>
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
            ))}
          </tbody>
        </table>
        <p className="mt-1 text-xs text-slate-500">Relus / total, par niveau.</p>

        {CHAPITRES.map((ch) => (
          <Chapitre key={ch.id} ch={ch} />
        ))}
      </main>
    </AdminOnly>
  );
}
