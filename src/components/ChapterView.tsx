"use client";

/**
 * Vue élève d'un chapitre : pour chaque notion, les années où elle est tombée
 * au bac, le cours (validé par l'admin) et les exercices, en PDF.
 *
 * Utilisée par l'aperçu admin (/admin/chapitres/apercu) et, plus tard, par
 * l'écran résultat élève. Avec `adminInfo`, affiche ce qui est caché aux élèves,
 * dont le texte des énoncés et des corrections (relecture).
 */

import { useState } from "react";

import { BookOpen, CalendarBlank, CaretDown, Eye, EyeSlash, FileText, ListBullets } from "@phosphor-icons/react";
import { AnnalePdfLinks } from "@/components/AnnalePdfLinks";
import { MathTextLazy as MathText } from "@/components/MathTextLazy";
import type { PdfLink } from "@/lib/annales-pdf";
import { useTranslation } from "@/components/LanguageProvider";

export type ChapterViewData = {
  filiere_id: string;
  matiere_id: string;
  chapitre: string;
  status?: "draft" | "published";
  notions: {
    notion_id: string;
    label: string;
    lesson: string | null;
    years: number[];
    occurrences: {
      id: string;
      annee: number;
      session: string;
      exercice_numero: string | number;
      chapitre: string;
      /** Aperçu admin seulement : l'élève n'a que les PDF (sujets_pdf, corriges_pdf). */
      enonce?: string;
      correction?: string | null;
      sujets_pdf?: PdfLink[];
      corriges_pdf?: PdfLink[];
    }[];
    admin?: {
      hidden_unvalidated_exercises: number;
      lesson_exists: boolean;
      lesson_hidden_unvalidated: boolean;
    };
  }[];
};

function sessionLong(s: string, ar: boolean): string {
  const compl = /compl/i.test(s);
  if (ar) return compl ? "الدورة التكميلية" : "الدورة العادية";
  return compl ? "session complémentaire" : "session normale";
}

function Occurrence({ o, adminInfo }: { o: ChapterViewData["notions"][number]["occurrences"][number]; adminInfo: boolean }) {
  const { locale } = useTranslation();
  const ar = locale === "ar";
  const [open, setOpen] = useState(false);
  const [showCorrection, setShowCorrection] = useState(false);
  return (
    <div className="overflow-hidden rounded-2xl bg-[#fff8ef]">
      <button
        onClick={() => setOpen((v) => !v)}
        className="press flex w-full cursor-pointer items-center gap-3 px-3 py-2.5 text-start text-sm"
      >
        <FileText size={18} weight="duotone" className="shrink-0 text-brand" />
        <span className="min-w-0 flex-1 font-semibold text-ink">
          {ar
            ? `باك ${o.annee} · ${sessionLong(o.session, true)} · التمرين ${o.exercice_numero}`
            : `Bac ${o.annee} · ${sessionLong(o.session, false)} · Exercice ${o.exercice_numero}`}
        </span>
        <CaretDown size={16} weight="bold" className={`shrink-0 text-muted transition-transform duration-300 ${open ? "rotate-180" : ""}`} aria-label={open ? (ar ? "إخفاء" : "Masquer") : ar ? "عرض" : "Voir"} />
      </button>
      {open && (
        <div className="animate-in border-t border-[var(--line)] bg-white px-4 py-4">
          {adminInfo && o.enonce ? (
            <MathText copie text={o.enonce} />
          ) : (o.sujets_pdf?.length ?? 0) + (o.corriges_pdf?.length ?? 0) > 0 ? (
            <div className="flex flex-wrap gap-2">
              <AnnalePdfLinks sujets={o.sujets_pdf} corriges={o.corriges_pdf} />
            </div>
          ) : (
            <p className="text-xs text-muted">{ar ? "الموضوع بصيغة PDF غير متوفر بعد." : "Sujet en PDF pas encore disponible."}</p>
          )}
          {adminInfo && o.correction ? (
            <div className="mt-3">
              <button
                onClick={() => setShowCorrection((v) => !v)}
                className="pill press cursor-pointer bg-brand-2/15 text-green-800"
              >
                {showCorrection ? <EyeSlash size={14} weight="bold" /> : <Eye size={14} weight="bold" />}
                {showCorrection
                  ? ar ? "إخفاء التصحيح" : "Masquer la correction"
                  : ar ? "عرض التصحيح" : "Voir la correction"}
              </button>
              {showCorrection && (
                <div className="animate-in mt-3 rounded-2xl bg-[#fff8ef] p-4">
                  <MathText copie text={o.correction} />
                </div>
              )}
            </div>
          ) : (o.corriges_pdf?.length ?? 0) > 0 ? null : (
            <p className="mt-3 text-xs text-muted">{ar ? "التصحيح غير متوفر بعد." : "Correction pas encore disponible."}</p>
          )}
        </div>
      )}
    </div>
  );
}

export function ChapterView({
  view,
  adminInfo = false,
  compact = false,
}: {
  view: ChapterViewData;
  adminInfo?: boolean;
  /** Replie la liste des exercices de chaque notion derrière un bouton (écran élève mobile). */
  compact?: boolean;
}) {
  const { locale } = useTranslation();
  const ar = locale === "ar";
  const [openLesson, setOpenLesson] = useState<string | null>(null);
  const [openList, setOpenList] = useState<Set<string>>(new Set());
  const toggleList = (id: string) =>
    setOpenList((cur) => {
      const next = new Set(cur);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  return (
    <div className="space-y-4">
      {view.notions.map((n) => (
        <section key={n.notion_id} className="surface p-5">
          <h3 className="font-display text-base font-bold text-ink">{n.label}</h3>

          {n.years.length > 0 ? (
            <div className="mt-2 flex flex-wrap items-center gap-1.5">
              <CalendarBlank size={16} weight="duotone" className="text-muted" aria-label={ar ? "جاء في الباكالوريا سنة" : "Tombé au bac en"} />
              {n.years.map((y) => (
                <span key={y} className="rounded-full bg-brand/10 px-2.5 py-1 text-xs font-bold tabular-nums text-brand">
                  {y}
                </span>
              ))}
            </div>
          ) : (
            <p className="mt-2 text-xs text-muted">{ar ? "لا يوجد تمرين باكالوريا متاح لهذا المفهوم." : "Aucun exercice de bac disponible pour cette notion."}</p>
          )}

          {adminInfo && n.admin && (
            <div className="mt-2 space-y-1 text-xs">
              {n.admin.hidden_unvalidated_exercises > 0 && (
                <p className="rounded bg-amber-50 px-2 py-1 text-amber-800">
                  Admin : {n.admin.hidden_unvalidated_exercises} exercice(s) lié(s) caché(s) car non validé(s).
                </p>
              )}
              {!n.admin.lesson_exists && (
                <p className="rounded bg-amber-50 px-2 py-1 text-amber-800">Admin : pas encore de cours pour cette notion.</p>
              )}
              {n.admin.lesson_hidden_unvalidated && (
                <p className="rounded bg-amber-50 px-2 py-1 text-amber-800">
                  Admin : le cours existe mais est caché tant qu&apos;il n&apos;est pas validé.
                </p>
              )}
            </div>
          )}

          <div className="mt-4 flex flex-wrap gap-2">
          {n.lesson && (
              <button
                onClick={() => setOpenLesson(openLesson === n.notion_id ? null : n.notion_id)}
                className={`pill press cursor-pointer ${openLesson === n.notion_id ? "bg-ink text-white" : "bg-sun/20 text-amber-700"}`}
              >
                <BookOpen size={15} weight="fill" />
                {openLesson === n.notion_id ? (ar ? "إغلاق الدرس" : "Fermer") : ar ? "الدرس" : "Cours"}
              </button>
          )}

          {n.occurrences.length > 0 && compact && (
            <button
              onClick={() => toggleList(n.notion_id)}
              className={`pill press cursor-pointer ${openList.has(n.notion_id) ? "bg-ink text-white" : "bg-brand/10 text-brand"}`}
            >
              <ListBullets size={15} weight="bold" />
              {ar ? "تمارين" : "Exercices"}
              <span className="rounded-full bg-white/25 px-1.5 tabular-nums">{n.occurrences.length}</span>
            </button>
          )}
          </div>
          {n.lesson && openLesson === n.notion_id && (
            <div className="animate-in mt-3 rounded-2xl bg-[#fff8ef] p-4">
              <MathText text={n.lesson} />
            </div>
          )}
          {n.occurrences.length > 0 && (!compact || openList.has(n.notion_id)) && (
            <div className="mt-3 space-y-2">
              {n.occurrences.map((o) => (
                <Occurrence key={o.id} o={o} adminInfo={adminInfo} />
              ))}
            </div>
          )}
        </section>
      ))}
      {view.notions.length === 0 && (
        <p className="text-sm text-muted">{ar ? "لا توجد مفاهيم محددة لهذا الفصل." : "Aucune notion retenue pour ce chapitre."}</p>
      )}
    </div>
  );
}
