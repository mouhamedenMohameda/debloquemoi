"use client";

/**
 * Parcourir les annales de maths : année → session → sujet en PDF, puis
 * chaque exercice avec sa correction. Gratuit, sans IA (GET /api/bac/annales).
 * L'énoncé retapé en KaTeX n'est plus montré : le sujet s'ouvre en PDF
 * (maurimath.net) quand il est répertorié.
 * Les exercices pas encore vérifiés sont listés, sans texte.
 */
import { useEffect, useState } from "react";

import { CalendarBlank, CaretUp, FileText, Hourglass, SealCheck } from "@phosphor-icons/react";
import { AnnalePdfLinks } from "@/components/AnnalePdfLinks";
import { MathText } from "@/components/MathText";
import type { PdfLink } from "@/lib/annales-pdf";
import { useTranslation } from "@/components/LanguageProvider";

type Session = "normale" | "complementaire";

type IndexRes = {
  years: { annee: number; sessions: { session: Session; total: number; available: number }[] }[];
};

type Row = {
  id: string;
  exercice_numero: string | number;
  chapitre: string | null;
  available: boolean;
  correction?: string | null;
};

type YearRes = { annee: number; sessions: { session: Session; exercises: Row[]; sujets_pdf?: PdfLink[] }[] };

const SESSION_LABEL: Record<"fr" | "ar", Record<Session, string>> = {
  fr: { normale: "Session normale", complementaire: "Session complémentaire" },
  ar: { normale: "الدورة العادية", complementaire: "الدورة التكميلية" },
};

async function getJson<T>(url: string, ar: boolean): Promise<T> {
  const r = await fetch(url);
  const d = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(d.error || (ar ? "حدث خطأ، أعد المحاولة." : "Erreur, réessaie."));
  return d as T;
}

export function BacBrowse({ filiere }: { filiere: string }) {
  const { locale } = useTranslation();
  const ar = locale === "ar";
  const lang = ar ? "ar" : "fr";
  const [index, setIndex] = useState<IndexRes | null>(null);
  const [annee, setAnnee] = useState<number | null>(null);
  const [years, setYears] = useState<Record<string, YearRes>>({});
  const [session, setSession] = useState<Session>("normale");
  const [open, setOpen] = useState<Record<string, boolean>>({});
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let alive = true;
    setIndex(null);
    setAnnee(null);
    setError(null);
    getJson<IndexRes>(`/api/bac/annales?filiere=${filiere}`, ar)
      .then((d) => alive && setIndex(d))
      .catch((e) => alive && setError(e instanceof Error ? e.message : String(e)));
    return () => {
      alive = false;
    };
    // la langue ne change que le message d'erreur
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filiere]);

  async function pickYear(y: number) {
    if (annee === y) {
      setAnnee(null);
      return;
    }
    setAnnee(y);
    setOpen({});
    const info = index?.years.find((x) => x.annee === y);
    setSession(info?.sessions.some((s) => s.session === "normale") ? "normale" : "complementaire");
    const key = `${filiere}-${y}`;
    if (years[key]) return;
    setBusy(true);
    setError(null);
    try {
      const d = await getJson<YearRes>(`/api/bac/annales?filiere=${filiere}&annee=${y}`, ar);
      setYears((m) => ({ ...m, [key]: d }));
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setBusy(false);
    }
  }

  const toggle = (id: string) => setOpen((o) => ({ ...o, [id]: !o[id] }));

  const yearInfo = index?.years.find((x) => x.annee === annee);
  const yearData = annee !== null ? years[`${filiere}-${annee}`] : undefined;
  const sessionData = yearData?.sessions.find((s) => s.session === session);
  const rows = sessionData?.exercises ?? [];
  const sujets = sessionData?.sujets_pdf ?? [];

  return (
    <section className="surface mt-4 p-4 sm:p-5">
      <div className="flex items-center gap-3">
        <span className="icon-tile h-10 w-10 bg-brand/10 text-brand">
          <CalendarBlank size={21} weight="duotone" />
        </span>
        <div className="min-w-0">
          <h2 className="font-display text-[17px] font-bold text-ink">
            {ar ? "تصفّح الحوليات" : "Parcourir les annales"}
          </h2>
          <p className="text-xs text-muted">
            {ar ? `رياضيات · شعبة ${filiere} · اختر سنة` : `Maths · série ${filiere} · choisis une année`}
          </p>
        </div>
      </div>

      {!index && !error && (
        <div className="mt-4 flex justify-center">
          <span className="spinner h-5 w-5 rounded-full border-2 border-brand/30 border-t-brand" />
        </div>
      )}

      {index && index.years.length === 0 && (
        <p className="mt-4 text-sm text-muted">{ar ? "لا توجد حوليات بعد." : "Aucune annale pour l'instant."}</p>
      )}

      {index && index.years.length > 0 && (
        <div className="mt-4 flex flex-wrap gap-2">
          {index.years.map((y) => {
            const on = y.annee === annee;
            return (
              <button
                key={y.annee}
                onClick={() => void pickYear(y.annee)}
                aria-pressed={on}
                className={`pill press cursor-pointer tabular-nums ${on ? "bg-ink text-white" : "bg-[#f6eee3] text-ink"}`}
              >
                {y.annee}
              </button>
            );
          })}
        </div>
      )}

      {error && (
        <p className="animate-in mt-3 rounded-2xl bg-rose/10 px-4 py-3 text-sm font-medium text-rose-700">{error}</p>
      )}

      {annee !== null && yearInfo && (
        <div className="animate-in mt-4">
          {yearInfo.sessions.length > 1 && (
            <div className="mb-3 flex gap-2">
              {yearInfo.sessions.map((s) => (
                <button
                  key={s.session}
                  onClick={() => {
                    setSession(s.session);
                    setOpen({});
                  }}
                  aria-pressed={session === s.session}
                  className={`pill press cursor-pointer ${session === s.session ? "bg-brand text-white" : "bg-brand/10 text-brand"}`}
                >
                  {SESSION_LABEL[lang][s.session]}
                </button>
              ))}
            </div>
          )}
          {yearInfo.sessions.length === 1 && (
            <p className="mb-3 px-1 text-sm font-semibold text-ink">
              {SESSION_LABEL[lang][yearInfo.sessions[0].session]}
            </p>
          )}

          {busy && !yearData && (
            <div className="flex justify-center py-3">
              <span className="spinner h-5 w-5 rounded-full border-2 border-brand/30 border-t-brand" />
            </div>
          )}

          {yearData && (
            <div className="mb-3 flex flex-wrap items-center gap-2">
              {sujets.length > 0 ? (
                <AnnalePdfLinks sujets={sujets} />
              ) : (
                <span className="pill bg-ink/5 text-muted">
                  <Hourglass size={14} weight="fill" />
                  {ar ? "الموضوع بصيغة PDF غير متوفر بعد" : "Sujet en PDF pas encore disponible"}
                </span>
              )}
            </div>
          )}

          <div className="space-y-2.5">
            {rows.map((h) => (
              <div key={h.id} className={`rounded-2xl bg-white/70 p-4 ${h.available ? "" : "opacity-70"}`}>
                <div className="flex items-start gap-3">
                  <span className={`icon-tile h-10 w-10 ${h.available ? "bg-brand/10 text-brand" : "bg-ink/5 text-muted"}`}>
                    {h.available ? <FileText size={21} weight="duotone" /> : <Hourglass size={21} weight="duotone" />}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="font-display text-[15px] font-bold text-ink">
                      {ar ? `التمرين ${h.exercice_numero}` : `Exercice ${h.exercice_numero}`}
                    </div>
                    <div className="truncate text-xs text-muted">
                      {h.available
                        ? h.chapitre ?? ""
                        : ar
                          ? "قيد المراجعة من طرف أستاذ"
                          : "En cours de vérification par un professeur"}
                    </div>
                  </div>
                </div>
                {h.available && (
                  <div className="mt-3 flex flex-wrap gap-2">
                    {h.correction ? (
                      <button
                        onClick={() => toggle(h.id)}
                        className={`pill press cursor-pointer ${open[h.id] ? "bg-teal-600 text-white" : "bg-brand-2/15 text-green-800"}`}
                      >
                        <SealCheck size={15} weight="fill" />
                        {ar ? "التصحيح" : "Correction"}
                      </button>
                    ) : (
                      <span className="pill bg-ink/5 text-muted">
                        <Hourglass size={14} weight="fill" />
                        {ar ? "التصحيح قادم قريباً" : "Correction bientôt"}
                      </span>
                    )}
                  </div>
                )}
                {open[h.id] && h.correction && (
                  <div className="animate-in mt-3 rounded-2xl bg-[#fff8ef] p-4">
                    <MathText copie text={h.correction} />
                  </div>
                )}
              </div>
            ))}
          </div>

          <button
            onClick={() => setAnnee(null)}
            className="press mt-3 flex cursor-pointer items-center gap-1 px-1 text-xs font-semibold text-muted hover:text-ink"
          >
            <CaretUp size={13} weight="bold" />
            {ar ? "إغلاق السنة" : "Fermer l'année"}
          </button>
        </div>
      )}
    </section>
  );
}
