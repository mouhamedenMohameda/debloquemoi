"use client";

/**
 * Annales en PDF d'une matière (maths, physique-chimie, SVT) : année → session →
 * sujet et corrigé, puis recueils. Gratuit, sans IA (GET /api/bac/annales-pc,
 * /api/bac/annales-svt). On ouvre le PDF de l'épreuve tel quel ; la mention
 * « non officiel » ou « ressaisi » suit le nom du fichier.
 *
 * Maths : un bouton « Corrigé BacUp » ouvre, sous les PDF, toutes les
 * corrections rédigées de la session sur une seule page, sans aucun énoncé
 * (GET /api/bac/annales?filiere=C&annee=2019, exercices vérifiés seulement).
 */
import { useEffect, useState } from "react";

import { Atom, Books, CalendarBlank, CaretUp, FilePdf, Hourglass, Leaf, SealCheck, Student } from "@phosphor-icons/react";
import { MathTextLazy as MathText } from "@/components/MathTextLazy";
import { useTranslation } from "@/components/LanguageProvider";
import {
  annalePdfPath,
  correctionsMarkdown,
  noteLabel,
  noteOf,
  sessionCorrections,
  type PdfMatiere,
  type PdfNote,
  type SessionRow,
} from "@/lib/annales-pdf";

type Session = "normale" | "complementaire";
/** `url` : lien d'un autre site (maurimath.net) quand l'archive BacUp n'a pas le sujet. */
type PcFile = { file: string; bytes: number; note?: PdfNote; url?: string; source?: string; v?: string };
type Index = {
  years: { annee: number; sessions: { session: Session; sujets: PcFile[]; corriges: PcFile[] }[] }[];
  recueils: { file: string; annees: string | null; kind: "sujet" | "corrige" | null; note?: PdfNote; bytes: number; v?: string }[];
};

const MATIERE: Record<PdfMatiere, { fr: string; ar: string; epreuveFr: string; epreuveAr: string }> = {
  maths: {
    fr: "Annales de maths",
    ar: "حوليات الرياضيات",
    epreuveFr: "Épreuve de mathématiques",
    epreuveAr: "امتحان الرياضيات",
  },
  pc: {
    fr: "Annales de physique-chimie",
    ar: "حوليات الفيزياء والكيمياء",
    epreuveFr: "Épreuve de physique-chimie",
    epreuveAr: "امتحان الفيزياء والكيمياء",
  },
  svt: {
    fr: "Annales de SVT",
    ar: "حوليات العلوم الطبيعية",
    epreuveFr: "Épreuve de sciences naturelles",
    epreuveAr: "امتحان العلوم الطبيعية",
  },
};

const SESSION_LABEL: Record<"fr" | "ar", Record<Session, string>> = {
  fr: { normale: "Session normale", complementaire: "Session complémentaire" },
  ar: { normale: "الدورة العادية", complementaire: "الدورة التكميلية" },
};


function mo(bytes: number) {
  return bytes >= 1_000_000 ? `${(bytes / 1_000_000).toFixed(1).replace(".", ",")} Mo` : `${Math.max(1, Math.round(bytes / 1000))} Ko`;
}

const MAURIMATH = /^https:\/\/maurimath\.net\/documents\/sbac\/[^/?#]+\.pdf$/;

function PdfLink({ matiere, f, label, tone }: { matiere: PdfMatiere; f: PcFile; label: string; tone: "sujet" | "corrige" }) {
  const { locale } = useTranslation();
  const outside = !!f.url && MAURIMATH.test(f.url);
  const note = outside ? null : noteLabel(f.note ?? noteOf(f.file), locale === "ar");
  return (
    <a
      href={outside ? f.url : annalePdfPath(matiere, f.file, f.v)}
      target="_blank"
      rel={outside ? "noopener noreferrer" : "noopener"}
      className={`pill press cursor-pointer ${tone === "sujet" ? "bg-[#f6eee3] text-ink" : "bg-brand-2/15 text-green-800"}`}
    >
      {tone === "sujet" ? <FilePdf size={15} weight="bold" /> : <SealCheck size={15} weight="fill" />}
      {label}
      {note && <span className="text-[11px] font-normal opacity-70">· {note}</span>}
      {outside ? (
        <span className="text-[11px] font-normal opacity-60">· maurimath.net</span>
      ) : (
        <span className="text-[11px] font-normal opacity-60">{mo(f.bytes)}</span>
      )}
    </a>
  );
}

export function BacBrowsePdf({ matiere, filiere }: { matiere: PdfMatiere; filiere: string }) {
  const labels = MATIERE[matiere];
  const Icon = matiere === "svt" ? Leaf : matiere === "maths" ? CalendarBlank : Atom;
  const { locale } = useTranslation();
  const ar = locale === "ar";
  const lang = ar ? "ar" : "fr";
  const [index, setIndex] = useState<Index | null>(null);
  const [annee, setAnnee] = useState<number | null>(null);
  const [session, setSession] = useState<Session>("normale");
  const [error, setError] = useState<string | null>(null);
  // Maths : corrections rédigées par année (clé « C-2019 »), et le panneau ouvert.
  const [written, setWritten] = useState<Record<string, { session: Session; exercises: SessionRow[] }[]>>({});
  const [showWritten, setShowWritten] = useState(false);

  useEffect(() => {
    let alive = true;
    setIndex(null);
    setAnnee(null);
    setError(null);
    fetch(`/api/bac/annales-${matiere}?filiere=${filiere}`)
      .then(async (r) => {
        const d = await r.json().catch(() => ({}));
        if (!r.ok) throw new Error(d.error || (ar ? "حدث خطأ، أعد المحاولة." : "Erreur, réessaie."));
        if (alive) setIndex(d as Index);
      })
      .catch((e) => alive && setError(e instanceof Error ? e.message : String(e)));
    return () => {
      alive = false;
    };
    // la langue ne change que le message d'erreur
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [matiere, filiere]);

  // Rien à montrer tant qu'aucun PDF n'est rangé côté serveur.
  if (index && index.years.length === 0 && index.recueils.length === 0) return null;

  const yearInfo = index?.years.find((y) => y.annee === annee);
  const sessionInfo = yearInfo?.sessions.find((s) => s.session === session) ?? yearInfo?.sessions[0];

  // Comme les maths : la session normale d'abord quand l'année en a une.
  function pickYear(y: number) {
    if (y === annee) {
      setAnnee(null);
      return;
    }
    setAnnee(y);
    setShowWritten(false);
    const info = index?.years.find((x) => x.annee === y);
    setSession(info?.sessions.some((s) => s.session === "normale") ? "normale" : "complementaire");
    const key = `${filiere}-${y}`;
    if (matiere === "maths" && !written[key]) {
      fetch(`/api/bac/annales?filiere=${filiere}&annee=${y}`)
        .then((r) => (r.ok ? r.json() : null))
        .then((d) => {
          const sessions = (d?.sessions ?? []) as { session: Session; exercises: SessionRow[] }[];
          setWritten((w) => ({ ...w, [key]: sessions }));
        })
        .catch(() => undefined); // sans corrections rédigées, le bouton ne s'affiche pas
    }
  }
  const corrections =
    matiere === "maths" && annee !== null && sessionInfo
      ? sessionCorrections(written[`${filiere}-${annee}`]?.find((s) => s.session === sessionInfo.session)?.exercises)
      : [];
  const several = (n: number, i: number) => (n > 1 ? ` ${i + 1}` : "");

  return (
    <section className="surface mt-4 p-4 sm:p-5">
      <div className="flex items-center gap-3">
        <span className="icon-tile h-10 w-10 bg-brand/10 text-brand">
          <Icon size={21} weight="duotone" />
        </span>
        <div className="min-w-0">
          <h2 className="font-display text-[17px] font-bold text-ink">{ar ? labels.ar : labels.fr}</h2>
          <p className="text-xs text-muted">
            {ar ? `شعبة ${filiere} · المواضيع والتصحيحات بصيغة PDF` : `Série ${filiere} · sujets et corrigés en PDF`}
          </p>
        </div>
      </div>

      {!index && !error && (
        <div className="mt-4 flex justify-center">
          <span className="spinner h-5 w-5 rounded-full border-2 border-brand/30 border-t-brand" />
        </div>
      )}

      {error && (
        <p className="animate-in mt-3 rounded-2xl bg-rose/10 px-4 py-3 text-sm font-medium text-rose-700">{error}</p>
      )}

      {index && index.years.length > 0 && (
        <div className="mt-4 flex flex-wrap gap-2">
          {index.years.map((y) => {
            const on = y.annee === annee;
            return (
              <button
                key={y.annee}
                onClick={() => pickYear(y.annee)}
                aria-pressed={on}
                className={`pill press cursor-pointer tabular-nums ${on ? "bg-ink text-white" : "bg-[#f6eee3] text-ink"}`}
              >
                {y.annee}
              </button>
            );
          })}
        </div>
      )}

      {yearInfo && sessionInfo && (
        <div className="animate-in mt-4">
          {/* Sessions : mêmes pastilles que les annales de maths (BacBrowse). */}
          {yearInfo.sessions.length > 1 && (
            <div className="mb-3 flex gap-2">
              {yearInfo.sessions.map((s) => (
                <button
                  key={s.session}
                  onClick={() => {
                    setSession(s.session);
                    setShowWritten(false);
                  }}
                  aria-pressed={sessionInfo.session === s.session}
                  className={`pill press cursor-pointer ${sessionInfo.session === s.session ? "bg-brand text-white" : "bg-brand/10 text-brand"}`}
                >
                  {SESSION_LABEL[lang][s.session]}
                </button>
              ))}
            </div>
          )}
          {yearInfo.sessions.length === 1 && (
            <p className="mb-3 px-1 text-sm font-semibold text-ink">{SESSION_LABEL[lang][yearInfo.sessions[0].session]}</p>
          )}

          <div className="rounded-2xl bg-white/70 p-4">
            <div className="flex items-start gap-3">
              <span className="icon-tile h-10 w-10 bg-brand/10 text-brand">
                <FilePdf size={21} weight="duotone" />
              </span>
              <div className="min-w-0 flex-1">
                <div className="font-display text-[15px] font-bold text-ink">
                  {ar ? labels.epreuveAr : labels.epreuveFr}
                </div>
                <div className="truncate text-xs text-muted">{ar ? "الموضوع والتصحيح بصيغة PDF" : "Sujet et corrigé en PDF"}</div>
              </div>
            </div>
            <div className="mt-3 flex flex-wrap gap-2">
              {sessionInfo.sujets.map((f, i) => (
                <PdfLink key={f.file} matiere={matiere} f={f} tone="sujet" label={(ar ? "الموضوع" : "Sujet") + several(sessionInfo.sujets.length, i)} />
              ))}
              {sessionInfo.sujets.length === 0 && (
                <span className="pill bg-ink/5 text-muted">
                  <Hourglass size={14} weight="fill" />
                  {ar ? "الموضوع قادم قريباً" : "Sujet bientôt"}
                </span>
              )}
              {sessionInfo.corriges.map((f, i) => (
                <PdfLink key={f.file} matiere={matiere} f={f} tone="corrige" label={(ar ? "التصحيح" : "Corrigé") + several(sessionInfo.corriges.length, i)} />
              ))}
              {corrections.length > 0 && (
                <button
                  onClick={() => setShowWritten((v) => !v)}
                  aria-expanded={showWritten}
                  className={`pill press cursor-pointer ${showWritten ? "bg-teal-600 text-white" : "bg-brand-2/15 text-green-800"}`}
                >
                  <Student size={15} weight="fill" />
                  {ar ? "تصحيح BacUp" : "Corrigé BacUp"}
                </button>
              )}
              {sessionInfo.corriges.length === 0 && corrections.length === 0 && (
                <span className="pill bg-ink/5 text-muted">
                  <Hourglass size={14} weight="fill" />
                  {ar ? "التصحيح قادم قريباً" : "Corrigé bientôt"}
                </span>
              )}
            </div>
            {showWritten && corrections.length > 0 && (
              <div className="animate-in mt-3 rounded-2xl bg-[#fff8ef] p-4">
                <MathText copie text={correctionsMarkdown(corrections, ar)} />
              </div>
            )}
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

      {index && index.recueils.length > 0 && (
        <div className="mt-4 border-t border-ink/5 pt-3">
          <div className="mb-2 flex items-center gap-1.5 px-1 text-xs font-semibold text-muted">
            <Books size={14} weight="bold" />
            {ar ? "مجموعات" : "Recueils"}
          </div>
          <div className="flex flex-wrap gap-2">
            {index.recueils.map((r) => (
              <a
                key={r.file}
                href={annalePdfPath(matiere, r.file, r.v)}
                target="_blank"
                rel="noopener"
                className="pill press cursor-pointer bg-[#f6eee3] text-ink"
              >
                <FilePdf size={15} weight="bold" />
                {r.annees
                  ? `${r.kind === "corrige" ? (ar ? "تصحيحات" : "Corrigés") : ar ? "حوليات" : "Annales"} ${r.annees.replace("-", "–")}`
                  : ar
                    ? "كل الحوليات"
                    : "Toutes les annales"}
                {noteLabel(r.note ?? noteOf(r.file), ar) && (
                  <span className="text-[11px] font-normal opacity-70">· {noteLabel(r.note ?? noteOf(r.file), ar)}</span>
                )}
                <span className="text-[11px] font-normal opacity-60">{mo(r.bytes)}</span>
              </a>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
