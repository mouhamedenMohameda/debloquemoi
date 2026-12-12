"use client";

/**
 * Recherche par question écrite dans les annales (V1).
 * « exercice nombres complexes bac C 2019 » → exercices cités avec leur source.
 * Seuls les exercices vérifiés sont cités ; les autres sont seulement comptés.
 */
import { useState } from "react";

import { MathText } from "@/components/MathText";
import { useTranslation } from "@/components/LanguageProvider";

type Hit = {
  id: string;
  filiere_id: string;
  matiere_id: string;
  annee: number;
  session: string;
  exercice_numero: string | number;
  chapitre: string;
  enonce: string;
  correction: string | null;
};

type Result = {
  chapters_detected: string[];
  results: Hit[];
  pending: { chapitre: string | null; count: number }[];
  pending_total: number;
};

function source(h: Hit, ar: boolean): string {
  const compl = /compl/i.test(h.session);
  return ar
    ? `باك ${h.filiere_id} ${h.annee} · ${compl ? "الدورة التكميلية" : "الدورة العادية"} · التمرين ${h.exercice_numero}`
    : `Bac ${h.filiere_id} ${h.annee} · session ${compl ? "complémentaire" : "normale"} · Exercice ${h.exercice_numero}`;
}

export function BacSearch() {
  const { locale } = useTranslation();
  const ar = locale === "ar";
  const [q, setQ] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [res, setRes] = useState<Result | null>(null);
  const [open, setOpen] = useState<Record<string, "enonce" | "correction" | undefined>>({});

  async function run() {
    if (q.trim().length < 2) return;
    setBusy(true);
    setError(null);
    try {
      const r = await fetch("/api/bac/search", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query: q }),
      });
      const d = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(d.error || (ar ? "حدث خطأ، أعد المحاولة." : "Erreur, réessaie."));
      setRes(d as Result);
      setOpen({});
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setBusy(false);
    }
  }

  const toggle = (id: string, what: "enonce" | "correction") =>
    setOpen((o) => ({ ...o, [id]: o[id] === what ? undefined : what }));

  return (
    <section className="mt-5 rounded-2xl bg-white p-4 ring-1 ring-slate-200">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          run();
        }}
        className="flex gap-2"
      >
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          dir="auto"
          placeholder={ar ? "مثال: الأعداد العقدية 2019" : "Ex. : exercice nombres complexes 2019"}
          className="min-w-0 flex-1 rounded-lg border border-slate-200 px-3 py-2 text-sm"
        />
        <button
          disabled={busy || q.trim().length < 2}
          className="rounded-full bg-slate-900 px-4 py-2 text-sm font-semibold text-white disabled:opacity-40"
        >
          {busy ? (ar ? "…" : "…") : ar ? "🔎 ابحث" : "🔎 Chercher"}
        </button>
      </form>
      {error && <p className="mt-3 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}

      {res && (
        <div className="mt-4 space-y-3">
          {res.results.length === 0 && (
            <p className="rounded-xl bg-slate-50 p-3 text-sm text-slate-700">
              {ar ? "لا يوجد تمرين مُراجَع يطابق بحثك حالياً." : "Aucun exercice vérifié ne correspond à ta recherche pour l'instant."}
            </p>
          )}
          {res.results.map((h) => (
            <div key={h.id} className="rounded-xl p-3 ring-1 ring-slate-200">
              <div className="text-sm font-bold text-slate-900">📄 {source(h, ar)}</div>
              <div className="text-xs text-slate-500">{h.chapitre}</div>
              <div className="mt-2 flex flex-wrap gap-2">
                <button onClick={() => toggle(h.id, "enonce")} className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-800">
                  {ar ? "نص التمرين" : "Énoncé"}
                </button>
                {h.correction && (
                  <button onClick={() => toggle(h.id, "correction")} className="rounded-full bg-emerald-600 px-3 py-1 text-xs font-semibold text-white">
                    {ar ? "التصحيح المُراجَع" : "Correction vérifiée"}
                  </button>
                )}
              </div>
              {open[h.id] && (
                <div className="mt-3 rounded-lg bg-slate-50 p-3">
                  <MathText text={open[h.id] === "correction" ? h.correction ?? "" : h.enonce} />
                </div>
              )}
            </div>
          ))}
          {res.pending_total > 0 && (
            <p className="text-xs text-amber-800">
              {ar
                ? `${res.pending_total} تمارين أخرى تطابق بحثك وهي قيد المراجعة: لن تظهر قبل أن يتحقق منها أستاذ.`
                : `${res.pending_total} autre(s) exercice(s) correspondent à ta recherche mais sont en cours de vérification : ils apparaîtront quand un professeur les aura validés.`}
            </p>
          )}
        </div>
      )}
    </section>
  );
}
