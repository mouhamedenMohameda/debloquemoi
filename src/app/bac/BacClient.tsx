"use client";

/**
 * « Mes annales » : photo (ou texte) d'un exercice → ce qui a déjà été donné au
 * bac sur les mêmes notions.
 *
 *   1. Série (C / D) — demandée une seule fois, enregistrée dans le profil.
 *   1b. Recherche écrite.
 *   1c. Annales en PDF de maths, physique-chimie et SVT : sujets et corrigés
 *       par année et session (BacBrowsePdf), à la place des exercices retapés.
 *   2. Photo → texte (via /api/ocr, image compressée avant l'envoi), modifiable.
 *   3. Résultat (/api/bac/analyze, gratuit) :
 *        - sujet de bac reconnu → sa correction validée ;
 *        - sinon chapitre + notions, avec les années, les exercices et les cours ;
 *        - chapitre non publié → « Pas encore disponible ».
 *   4. « Indices pas à pas » → page d'accueil avec l'énoncé déjà rempli.
 */

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { CHAPITRE_CHIMIE } from "@/lib/pc-matiere";

import { ChapterView, type ChapterViewData } from "@/components/ChapterView";
import { MathTextLazy as MathText } from "@/components/MathTextLazy";
import { BacBrowsePdf } from "./BacBrowsePdf";
import { AnnalePdfLinks } from "@/components/AnnalePdfLinks";
import type { PdfLink } from "@/lib/annales-pdf";
import { BacSearch } from "./BacSearch";
import {
  ArrowRight,
  ArrowsClockwise,
  BookOpenText,
  Camera,
  ChartBar,
  Eye,
  EyeSlash,
  GraduationCap,
  Hourglass,
  Leaf,
  Lightbulb,
  MagnifyingGlass,
  MathOperations,
  Question,
  SealCheck,
  Tag,
  UserPlus,
  WarningCircle,
} from "@phosphor-icons/react";
import { useTranslation } from "@/components/LanguageProvider";

type Filiere = "C" | "D";

type AnalyzeResult = {
  status: "matched" | "detected" | "not_published" | "unknown";
  matiere_id?: string;
  chapitre?: string | null;
  message?: string;
  exercise?: {
    id: string;
    annee: number;
    session: string;
    exercice_numero: string | number;
    correction: string | null;
    sujets_pdf?: PdfLink[];
    corriges_pdf?: PdfLink[];
  } | null;
  notions?: ChapterViewData["notions"];
  other_notions?: { notion_id: string; label: string }[];
};

const MATIERE_LABEL: Record<"fr" | "ar", Record<string, string>> = {
  fr: { math: "Mathématiques", pc: "Sciences Physiques", svt: "Sciences Naturelles" },
  ar: { math: "الرياضيات", pc: "العلوم الفيزيائية", svt: "العلوم الطبيعية" },
};

export function sessionLabel(s: string, ar = false): string {
  const compl = /compl/i.test(s);
  if (ar) return compl ? "الدورة التكميلية" : "الدورة العادية";
  return compl ? "session complémentaire" : "session normale";
}

/** Réduit la photo (côté long ≤ 1600 px, JPEG) : lecture plus rapide et moins chère. */
async function compressImage(file: File): Promise<string> {
  const url = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const i = new Image();
      i.onload = () => resolve(i);
      i.onerror = reject;
      i.src = url;
    });
    const max = 1600;
    const scale = Math.min(1, max / Math.max(img.width, img.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(img.width * scale);
    canvas.height = Math.round(img.height * scale);
    canvas.getContext("2d")!.drawImage(img, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL("image/jpeg", 0.85);
  } finally {
    URL.revokeObjectURL(url);
  }
}

const GUEST_FILIERE_KEY = "debloquemoi:filiere";

export function BacClient({
  initialFiliere,
  guest = false,
}: {
  initialFiliere: Filiere | null;
  /** Visiteur sans compte : annales et corrigés vérifiés seulement (pas d'IA). */
  guest?: boolean;
}) {
  const router = useRouter();
  const { locale } = useTranslation();
  const ar = locale === "ar";
  const [filiere, setFiliere] = useState<Filiere | null>(initialFiliere);
  const [changingFiliere, setChangingFiliere] = useState(false);
  const [text, setText] = useState("");
  const [busy, setBusy] = useState<null | "ocr" | "analyze" | "filiere">(null);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<AnalyzeResult | null>(null);
  const [showCorrection, setShowCorrection] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const [guestCta, setGuestCta] = useState<null | "photo" | "hints">(null);

  // Visiteur : la série est gardée dans le navigateur.
  useEffect(() => {
    if (!guest) return;
    try {
      const f = window.localStorage.getItem(GUEST_FILIERE_KEY);
      if (f === "C" || f === "D") setFiliere(f);
    } catch {
      /* stockage indisponible */
    }
  }, [guest]);

  async function saveFiliere(f: Filiere) {
    if (guest) {
      try {
        window.localStorage.setItem(GUEST_FILIERE_KEY, f);
      } catch {
        /* stockage indisponible */
      }
      setFiliere(f);
      setChangingFiliere(false);
      setResult(null);
      return;
    }
    setBusy("filiere");
    setError(null);
    try {
      const r = await fetch("/api/profile/filiere", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ bac_filiere: f }),
      });
      if (!r.ok) throw new Error((await r.json().catch(() => ({}))).error || "Erreur");
      setFiliere(f);
      setChangingFiliere(false);
      setResult(null);
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setBusy(null);
    }
  }

  async function onPhoto(file: File | undefined) {
    if (!file) return;
    setBusy("ocr");
    setError(null);
    setResult(null);
    try {
      const imageDataUrl = await compressImage(file);
      const r = await fetch("/api/ocr", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ imageDataUrl }),
      });
      const d = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(d.error || (ar ? "تعذّرت قراءة الصورة." : "Lecture de la photo impossible."));
      setText(d.text || "");
      await analyze(d.text || "");
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setBusy((b) => (b === "ocr" ? null : b));
      if (fileRef.current) fileRef.current.value = "";
    }
  }

  async function analyze(t: string = text) {
    if (t.trim().length < 10) {
      setError(ar ? "اكتب أو صوّر نص التمرين كاملاً." : "Écris ou photographie l'énoncé complet de l'exercice.");
      return;
    }
    setBusy("analyze");
    setError(null);
    setShowCorrection(false);
    try {
      const r = await fetch("/api/bac/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: t, filiere }),
      });
      const d = await r.json().catch(() => ({}));
      if (r.status === 409 && d.need_filiere) {
        setFiliere(null);
        return;
      }
      if (!r.ok) throw new Error(d.error || (ar ? "حدث خطأ، أعد المحاولة." : "Erreur, réessaie."));
      setResult(d as AnalyzeResult);
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setBusy(null);
    }
  }

  function goToHints() {
    if (guest) {
      setGuestCta("hints");
      return;
    }
    try {
      window.sessionStorage.setItem(
        "debloquemoi:prefill",
        JSON.stringify({ exercise: text, subjectId: subjectForHints(result?.matiere_id, result?.chapitre) }),
      );
    } catch {
      /* stockage indisponible : l'élève recollera l'énoncé */
    }
    router.push("/");
  }

  // ── Étape 0 : la série ─────────────────────────────────────────────────────
  if (!filiere || changingFiliere) {
    return (
      <main className="mx-auto max-w-md px-4 py-14 text-center">
        <span className="float-y bg-brand-grad mx-auto flex h-16 w-16 items-center justify-center rounded-[1.4rem] text-white shadow-[0_16px_32px_-12px_rgba(194, 65, 12,0.75)]">
          <GraduationCap size={32} weight="fill" />
        </span>
        {guest && !changingFiliere ? (
          <>
            {/* Visiteur (et Google) : un titre qui dit ce que contient la page. */}
            <h1 className="font-display mt-5 text-[1.7rem] font-extrabold leading-tight text-ink">
              {ar ? "حوليات الباكالوريا C و D – الرياضيات مع التصحيح" : "Annales bac C et D Mauritanie – Maths corrigées"}
            </h1>
            <p className="mt-2 text-lg font-semibold text-ink">{ar ? "في أي شعبة أنت؟" : "Tu es en quelle série ?"}</p>
          </>
        ) : (
          <h1 className="font-display mt-5 text-[1.7rem] font-extrabold text-ink">
            {ar ? "في أي شعبة أنت؟" : "Tu es en quelle série ?"}
          </h1>
        )}
        <div className="mt-7 grid grid-cols-2 gap-3">
          {(["C", "D"] as const).map((f) => {
            const Ico = f === "C" ? MathOperations : Leaf;
            const selected = filiere === f;
            return (
              <button
                key={f}
                disabled={busy === "filiere"}
                onClick={() => saveFiliere(f)}
                className={[
                  "surface surface-hover press flex cursor-pointer flex-col items-center gap-3 px-4 py-7 disabled:opacity-50",
                  selected ? "!border-brand/50 ring-4 ring-brand/10" : "",
                ].join(" ")}
              >
                <span
                  className={`icon-tile h-14 w-14 ${f === "C" ? "bg-brand/10 text-brand" : "bg-brand-2/15 text-green-700"}`}
                >
                  <Ico size={28} weight="duotone" />
                </span>
                <span className="font-display text-2xl font-extrabold text-ink">
                  {ar ? `شعبة ${f}` : `Série ${f}`}
                </span>
                <span className="text-xs text-muted">
                  {f === "C" ? (ar ? "الرياضيات" : "Maths") : ar ? "العلوم الطبيعية" : "Sciences nat."}
                </span>
              </button>
            );
          })}
        </div>
        {changingFiliere && (
          <button onClick={() => setChangingFiliere(false)} className="press mt-5 cursor-pointer text-sm font-semibold text-muted hover:text-ink">
            {ar ? "إلغاء" : "Annuler"}
          </button>
        )}
        {error && <div className="mt-4"><ErrorNote message={error} /></div>}
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-3xl px-4 py-7">
      {/* En-tête */}
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="icon-tile h-12 w-12 bg-brand/10 text-brand">
            <BookOpenText size={26} weight="duotone" />
          </span>
          <h1 className="font-display text-2xl font-extrabold text-ink">{ar ? "حولياتي" : "Mes annales"}</h1>
        </div>
        <button
          onClick={() => setChangingFiliere(true)}
          className="pill press cursor-pointer bg-white/90 text-ink shadow-[var(--shadow-soft)]"
          title={ar ? "تغيير الشعبة" : "Changer de série"}
        >
          {ar ? `شعبة ${filiere}` : `Série ${filiere}`}
          <ArrowsClockwise size={14} weight="bold" className="text-brand" />
        </button>
      </div>

      {/* Recherche */}
      <BacSearch filiere={filiere} />

      {/* Parcourir : année → session → sujet et corrigé en PDF, pour chaque matière */}
      <BacBrowsePdf matiere="maths" filiere={filiere} />

      {/* Physique-chimie et SVT : les PDF des épreuves (sujets et corrigés) */}
      <BacBrowsePdf matiere="pc" filiere={filiere} />
      <BacBrowsePdf matiere="svt" filiere={filiere} />

      {/* Photo / énoncé */}
      <section className="surface mt-4 p-4 sm:p-5">
        <input
          ref={fileRef}
          type="file"
          accept="image/*"
          capture="environment"
          className="hidden"
          onChange={(e) => onPhoto(e.target.files?.[0])}
        />
        <button
          disabled={busy !== null}
          onClick={() => (guest ? setGuestCta("photo") : fileRef.current?.click())}
          className="press group relative flex w-full cursor-pointer flex-col items-center gap-3 overflow-hidden rounded-[1.4rem] border-2 border-dashed border-brand/25 bg-brand/[0.04] px-4 py-8 hover:border-brand/45 hover:bg-brand/[0.07] disabled:cursor-wait"
        >
          <span className="bg-brand-grad flex h-16 w-16 items-center justify-center rounded-full text-white shadow-[0_14px_30px_-12px_rgba(194, 65, 12,0.85)] transition-transform duration-300 group-hover:scale-105">
            {busy === "ocr" ? (
              <span className="spinner h-7 w-7 rounded-full border-[3px] border-white/40 border-t-white" />
            ) : (
              <Camera size={30} weight="fill" />
            )}
          </span>
          <span className="font-display text-base font-bold text-ink">
            {busy === "ocr"
              ? ar ? "جارٍ قراءة الصورة…" : "Lecture de la photo…"
              : ar ? "صوّر تمرينك" : "Photographie ton exercice"}
          </span>
        </button>

        <div className="my-4 flex items-center gap-3 text-xs font-semibold text-muted">
          <span className="h-px flex-1 bg-[var(--line)]" />
          {ar ? "أو" : "ou"}
          <span className="h-px flex-1 bg-[var(--line)]" />
        </div>

        <div className="relative">
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            rows={text ? 7 : 3}
            dir="auto"
            placeholder={ar ? "الصق نص التمرين هنا…" : "Colle l'énoncé ici…"}
            className="w-full resize-none rounded-[1.1rem] border-[1.5px] border-transparent bg-[#f6eee3] p-4 pb-16 text-[15px] text-ink outline-none transition focus:border-brand/50 focus:bg-white focus:shadow-[0_0_0_5px_rgba(194, 65, 12,0.1)]"
          />
          <button
            disabled={busy !== null || text.trim().length < 10}
            onClick={() => analyze()}
            className="btn-brand absolute bottom-3 end-3 !rounded-full !px-4 !py-2.5 !text-sm"
          >
            {busy === "analyze" ? (
              <span className="spinner h-4 w-4 rounded-full border-2 border-white/40 border-t-white" />
            ) : (
              <MagnifyingGlass size={17} weight="bold" />
            )}
            {ar ? "ابحث" : "Trouver"}
          </button>
        </div>
        {error && <div className="mt-3"><ErrorNote message={error} /></div>}
        {guest && guestCta === "photo" && <GuestCta ar={ar} />}
      </section>

      {/* Résultat */}
      {result && (
        <section className="animate-in mt-6 space-y-4">
          {result.status === "not_published" && (
            <StatusCard
              icon={<Hourglass size={28} weight="duotone" />}
              tint="bg-sun/20 text-amber-600"
              title={ar ? "الحوليات غير متوفرة بعد" : "Annales pas encore disponibles"}
            >
              {ar ? (
                <>يتعلق هذا التمرين بـ <b>{result.chapitre ?? "فصل"}</b> — قيد الإعداد للشعبة {filiere}.</>
              ) : (
                <>Chapitre <b>{result.chapitre ?? "—"}</b> : en préparation pour la série {filiere}.</>
              )}
            </StatusCard>
          )}

          {result.status === "unknown" && (
            <StatusCard
              icon={<Question size={28} weight="duotone" />}
              tint="bg-ink/5 text-muted"
              title={ar ? "لم نتعرف على هذا التمرين" : "Exercice non reconnu"}
            >
              {ar ? "تأكد من النص المقروء، أو اطلب مساعدة الذكاء الاصطناعي." : "Vérifie le texte lu, ou demande l'aide de l'IA."}
            </StatusCard>
          )}

          {(result.status === "matched" || result.status === "detected") && (
            <>
              <div className="surface p-5">
                <p className="flex items-center gap-1.5 text-xs font-semibold text-muted">
                  <span className="pill !px-2 !py-1 bg-brand/10 text-brand">{ar ? `شعبة ${filiere}` : `Série ${filiere}`}</span>
                  {MATIERE_LABEL[ar ? "ar" : "fr"][result.matiere_id ?? ""] ?? result.matiere_id}
                </p>
                <h2 className="font-display mt-2 text-xl font-extrabold text-ink">{result.chapitre}</h2>
                {(result.notions?.length ?? 0) > 0 && (
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {result.notions!.map((n) => (
                      <span key={n.notion_id} className="pill bg-[#f6eee3] !font-semibold text-ink">
                        <Tag size={13} weight="fill" className="text-brand" />
                        {n.label}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              {result.exercise && (
                <div className="surface overflow-hidden !border-brand-2/30 p-5">
                  <div className="flex items-start gap-3">
                    <span className="icon-tile h-11 w-11 bg-brand-2/15 text-green-700">
                      <SealCheck size={24} weight="fill" />
                    </span>
                    <div className="min-w-0">
                      <p className="font-display font-bold text-ink">
                        {ar ? `باك ${filiere} ${result.exercise.annee}` : `Bac ${filiere} ${result.exercise.annee}`}
                      </p>
                      <p className="text-sm text-muted">
                        {sessionLabel(result.exercise.session, ar)} · {ar ? "التمرين" : "Exercice"} {result.exercise.exercice_numero}
                      </p>
                    </div>
                  </div>
                  {((result.exercise.sujets_pdf?.length ?? 0) > 0 || (result.exercise.corriges_pdf?.length ?? 0) > 0) && (
                    <div className="mt-4 flex flex-wrap gap-2">
                      <AnnalePdfLinks sujets={result.exercise.sujets_pdf} corriges={result.exercise.corriges_pdf} />
                    </div>
                  )}
                  {result.exercise.correction ? (
                    <>
                      <button
                        onClick={() => setShowCorrection((v) => !v)}
                        className="press mt-4 inline-flex cursor-pointer items-center gap-2 rounded-full bg-brand-2 px-4 py-2.5 text-sm font-bold text-white shadow-[0_10px_22px_-10px_rgba(21, 127, 59,0.9)]"
                      >
                        {showCorrection ? <EyeSlash size={17} weight="bold" /> : <Eye size={17} weight="bold" />}
                        {showCorrection
                          ? ar ? "إخفاء التصحيح" : "Masquer"
                          : ar ? "عرض التصحيح" : "Voir la correction"}
                      </button>
                      {showCorrection && (
                        <div className="animate-in mt-4 rounded-2xl bg-[#fff8ef] p-4">
                          <MathText copie text={result.exercise.correction} />
                        </div>
                      )}
                    </>
                  ) : (result.exercise.corriges_pdf?.length ?? 0) > 0 ? null : (
                    <p className="mt-3 flex items-center gap-1.5 text-sm text-muted">
                      <Hourglass size={16} /> {ar ? "التصحيح قادم قريباً." : "Correction bientôt."}
                    </p>
                  )}
                </div>
              )}

              {(result.notions?.length ?? 0) > 0 && (
                <div>
                  <h3 className="font-display mb-3 flex items-center gap-2 px-1 text-lg font-bold text-ink">
                    <ChartBar size={20} weight="duotone" className="text-brand" />
                    {ar ? "في الباكالوريا" : "Au bac"}
                  </h3>
                  <ChapterView
                    compact
                    view={{
                      filiere_id: filiere,
                      matiere_id: result.matiere_id ?? "",
                      chapitre: result.chapitre ?? "",
                      notions: result.notions!,
                    }}
                  />
                </div>
              )}

              {(result.other_notions?.length ?? 0) > 0 && (
                <p className="px-1 text-xs text-muted">
                  {ar ? "مفاهيم أخرى: " : "Autres notions : "}{result.other_notions!.map((n) => n.label).join(" · ")}
                </p>
              )}
            </>
          )}

          {/* Passer aux indices */}
          <button
            onClick={goToHints}
            className="press group flex w-full cursor-pointer items-center gap-4 rounded-[1.75rem] bg-ink p-4 text-start text-white shadow-[0_20px_40px_-20px_rgba(27, 27, 31,0.7)]"
          >
            <span className="icon-tile h-12 w-12 bg-sun text-ink">
              <Lightbulb size={26} weight="fill" />
            </span>
            <span className="min-w-0 flex-1">
              <span className="font-display block font-bold">{ar ? "تلميحات خطوة بخطوة" : "Indices pas à pas"}</span>
              <span className="block text-xs text-white/60">
                {result.status === "matched" && result.exercise?.correction
                  ? ar ? "مبنية على التصحيح المُراجَع" : "Basés sur la correction vérifiée"
                  : ar ? "بالذكاء الاصطناعي · غير مُراجَعة" : "Par l'IA · non vérifiés"}
              </span>
            </span>
            <ArrowRight size={20} weight="bold" className="transition-transform duration-300 group-hover:translate-x-1 rtl:rotate-180 rtl:group-hover:-translate-x-1" />
          </button>
          {guest && guestCta === "hints" && <GuestCta ar={ar} />}
        </section>
      )}
    </main>
  );
}

function StatusCard({
  icon,
  tint,
  title,
  children,
}: {
  icon: React.ReactNode;
  tint: string;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="surface flex flex-col items-center p-6 text-center">
      <span className={`icon-tile h-14 w-14 ${tint}`}>{icon}</span>
      <p className="font-display mt-3 text-lg font-bold text-ink">{title}</p>
      <p className="mt-1 max-w-sm text-sm text-muted">{children}</p>
    </div>
  );
}

/** Fonctions IA (photo, indices) réservées aux comptes : invitation à en demander un. */
function GuestCta({ ar }: { ar: boolean }) {
  return (
    <div className="animate-in mt-4 rounded-[1.4rem] bg-ink p-5 text-white shadow-[0_20px_40px_-20px_rgba(27, 27, 31,0.7)]">
      <p className="font-display text-lg font-bold">
        {ar ? "قراءة الصور والتصحيح بالذكاء الاصطناعي" : "Photo et correction par l'IA"}
      </p>
      <p className="mt-1 text-sm text-white/70">
        {ar ? "متاحة مع حساب. الحوليات والتصحيحات المُراجَعة تبقى مجانية." : "Avec un compte. Les annales et corrigés vérifiés restent gratuits."}
      </p>
      <div className="mt-4 flex flex-wrap gap-2">
        <Link href="/register" className="btn-brand !rounded-full !px-5 !py-2.5 !text-sm">
          <UserPlus size={17} weight="bold" />
          {ar ? "اطلب حسابا" : "Demander un compte"}
        </Link>
        <Link href="/login" className="press rounded-full px-5 py-2.5 text-sm font-semibold text-white/85 hover:bg-white/10">
          {ar ? "لدي حساب" : "J'ai un compte"}
        </Link>
      </div>
    </div>
  );
}

export function ErrorNote({ message }: { message: string }) {
  return (
    <p className="animate-in flex items-center gap-2 rounded-2xl bg-rose/10 px-4 py-3 text-sm font-medium text-rose-700">
      <WarningCircle size={18} weight="fill" className="shrink-0 text-rose" />
      {message}
    </p>
  );
}

/** Matière de la page de correction pour un exercice reconnu (« pc » → physique ou chimie). */
function subjectForHints(matiere?: string, chapitre?: string | null): string | undefined {
  if (matiere === "math") return "math";
  if (matiere === "pc") return chapitre && CHAPITRE_CHIMIE.test(chapitre) ? "chimie" : "physique";
  return undefined;
}
