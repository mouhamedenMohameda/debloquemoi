"use client";

/**
 * Recherche par question écrite dans les annales (V1).
 * « exercice nombres complexes bac C 2019 » → exercices cités avec leur source.
 * Seuls les exercices vérifiés sont cités ; les autres sont seulement comptés.
 */
import { useState } from "react";

import {
  ArrowRight,
  FileText,
  Hourglass,
  MagnifyingGlass,
  SealCheck,
  TextAa,
} from "@phosphor-icons/react";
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

export function BacSearch({ filiere = null }: { filiere?: string | null }) {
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
        body: JSON.stringify({ query: q, filiere }),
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
    <section className="mt-5">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          run();
        }}
        className="field-wrap relative"
      >
        <MagnifyingGlass size={20} weight="bold" className="field-icon" />
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          dir="auto"
          aria-label={ar ? "ابحث في الحوليات" : "Chercher dans les annales"}
          placeholder={ar ? "الأعداد العقدية 2019…" : "Nombres complexes 2019…"}
          className="field !bg-white/90 !py-4 !pe-16 shadow-[var(--shadow-soft)]"
        />
        <button
          disabled={busy || q.trim().length < 2}
          className="btn-brand absolute inset-y-0 end-2 my-auto h-11 !rounded-[0.9rem] !px-4 !py-0 !text-sm"
        >
          {busy ? (
            <span className="spinner h-4 w-4 rounded-full border-2 border-white/40 border-t-white" />
          ) : (
            <ArrowRight size={18} weight="bold" className="rtl:rotate-180" />
          )}
        </button>
      </form>
      {error && (
        <p className="animate-in mt-3 rounded-2xl bg-rose/10 px-4 py-3 text-sm font-medium text-rose-700">{error}</p>
      )}

      {res && (
        <div className="animate-in mt-3 space-y-2.5">
          {res.results.length === 0 && (
            <div className="surface flex items-center gap-3 p-4 text-sm text-muted">
              <MagnifyingGlass size={22} weight="duotone" className="shrink-0 text-muted" />
              {ar ? "لا نتيجة مُراجَعة حالياً." : "Aucun exercice vérifié pour l'instant."}
            </div>
          )}
          {res.results.map((h) => (
            <div key={h.id} className="surface p-4">
              <div className="flex items-start gap-3">
                <span className="icon-tile h-10 w-10 bg-brand/10 text-brand">
                  <FileText size={21} weight="duotone" />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="font-display text-[15px] font-bold text-ink">{source(h, ar)}</div>
                  <div className="truncate text-xs text-muted">{h.chapitre}</div>
                </div>
              </div>
              <div className="mt-3 flex flex-wrap gap-2">
                <button
                  onClick={() => toggle(h.id, "enonce")}
                  className={`pill press cursor-pointer ${open[h.id] === "enonce" ? "bg-ink text-white" : "bg-[#f6eee3] text-ink"}`}
                >
                  <TextAa size={15} weight="bold" />
                  {ar ? "النص" : "Énoncé"}
                </button>
                {h.correction && (
                  <button
                    onClick={() => toggle(h.id, "correction")}
                    className={`pill press cursor-pointer ${open[h.id] === "correction" ? "bg-teal-600 text-white" : "bg-brand-2/15 text-green-800"}`}
                  >
                    <SealCheck size={15} weight="fill" />
                    {ar ? "التصحيح" : "Correction"}
                  </button>
                )}
              </div>
              {open[h.id] && (
                <div className="animate-in mt-3 rounded-2xl bg-[#fff8ef] p-4">
                  <MathText copie text={open[h.id] === "correction" ? h.correction ?? "" : h.enonce} />
                </div>
              )}
            </div>
          ))}
          {res.pending_total > 0 && (
            <p className="flex items-center gap-1.5 px-1 text-xs text-amber-700">
              <Hourglass size={14} weight="fill" />
              {ar
                ? `${res.pending_total} تمارين أخرى قيد المراجعة.`
                : `${res.pending_total} autre(s) en cours de vérification par un professeur.`}
            </p>
          )}
        </div>
      )}
    </section>
  );
}
