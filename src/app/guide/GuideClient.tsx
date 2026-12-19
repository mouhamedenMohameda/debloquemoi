"use client";

/**
 * Écran « Réponse guidée » (bêta).
 *
 * 1. Photo (lue par /api/ocr) ou énoncé collé / transmis par l'accueil.
 * 2. Première réponse guidée + mention d'un vrai sujet de bac + deux boutons :
 *    « M'entraîner sur l'exercice du bac » et « Plan détaillé ».
 * 3. Quelques messages ; le plafond est géré par le serveur et n'est pas affiché.
 */
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";

import { AnnalePdfLinks } from "@/components/AnnalePdfLinks";
import { MathText } from "@/components/MathText";
import { useTranslation } from "@/components/LanguageProvider";
import type { PdfLink } from "@/lib/annales-pdf";

type Msg = { role: "user" | "assistant"; content: string };
type Annale = {
  id: string;
  annee: number;
  session: "normale" | "complementaire";
  exercice_numero: string;
  filiere: string | null;
  notion: string;
  /** Le sujet en PDF : l'énoncé retapé n'est plus envoyé. */
  sujets_pdf?: PdfLink[];
  corriges_pdf?: PdfLink[];
  correction: string | null;
  verified: boolean;
};

/** Même clé que dans HomeClient (bouton « Réponse guidée (bêta) »). */
const GUIDE_PREFILL_KEY = "bacup:guide-prefill";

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

export default function GuideClient({ credits: initialCredits }: { credits: number }) {
  const router = useRouter();
  const { locale } = useTranslation();
  const ar = locale === "ar";
  const L = (fr: string, arText: string) => (ar ? arText : fr);

  const [credits, setCredits] = useState(initialCredits);
  const [exercise, setExercise] = useState("");
  const [subjectId, setSubjectId] = useState("math");
  const [ocrLoading, setOcrLoading] = useState(false);
  const [started, setStarted] = useState(false);
  const [messages, setMessages] = useState<Msg[]>([]);
  const [mention, setMention] = useState<string | null>(null);
  const [annale, setAnnale] = useState<Annale | null>(null);
  const [showAnnale, setShowAnnale] = useState(false);
  const [showAnnaleCorrection, setShowAnnaleCorrection] = useState(false);
  const [token, setToken] = useState<string | null>(null);
  const [closed, setClosed] = useState(false);
  const [closing, setClosing] = useState<string | null>(null);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const endRef = useRef<HTMLDivElement>(null);

  // Énoncé transmis par l'accueil (« Réponse guidée (bêta) »).
  useEffect(() => {
    try {
      const raw = window.sessionStorage.getItem(GUIDE_PREFILL_KEY);
      if (!raw) return;
      window.sessionStorage.removeItem(GUIDE_PREFILL_KEY);
      const p = JSON.parse(raw) as { exercise?: string; subjectId?: string };
      if (p.exercise) setExercise(p.exercise);
      if (p.subjectId) setSubjectId(p.subjectId);
    } catch {
      /* stockage indisponible */
    }
  }, []);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages, busy, closed]);

  const headers = { "Content-Type": "application/json", "x-locale": locale };

  async function onPhoto(file: File) {
    setError(null);
    setOcrLoading(true);
    try {
      const imageDataUrl = await compressImage(file);
      const res = await fetch("/api/ocr", { method: "POST", headers, body: JSON.stringify({ imageDataUrl }) });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Erreur OCR");
      setExercise((prev) => (prev.trim() ? `${prev}\n\n${data.text}` : data.text));
      if (typeof data.credits === "number") setCredits(data.credits);
      router.refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Erreur OCR");
    } finally {
      setOcrLoading(false);
    }
  }

  async function start() {
    setError(null);
    setBusy(true);
    try {
      const res = await fetch("/api/guide", {
        method: "POST",
        headers,
        body: JSON.stringify({ action: "start", exercise, subjectId }),
      });
      const data = await res.json();
      if (typeof data.credits === "number") setCredits(data.credits);
      if (!res.ok) throw new Error(data.error ?? "Erreur");
      setStarted(true);
      setMessages([{ role: "assistant", content: data.reply }]);
      setMention(data.mention ?? null);
      setAnnale(data.annale ?? null);
      setToken(data.token ?? null);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Erreur");
    } finally {
      setBusy(false);
    }
  }

  async function send(kind: "message" | "plan") {
    if (busy || closed) return;
    const text = kind === "plan" ? L("Donne-moi un plan détaillé.", "أعطني خطة مفصلة.") : input.trim();
    if (!text) return;
    setError(null);
    setBusy(true);
    const history = messages;
    setMessages((m) => [...m, { role: "user", content: text }]);
    if (kind === "message") setInput("");
    try {
      const res = await fetch("/api/guide", {
        method: "POST",
        headers,
        body: JSON.stringify({ action: "reply", exercise, subjectId, token, history, message: text, kind }),
      });
      const data = await res.json();
      if (!res.ok) {
        if (data.closed) {
          setClosed(true);
          setClosing(data.error);
          return;
        }
        throw new Error(data.error ?? "Erreur");
      }
      setMessages((m) => [...m, { role: "assistant", content: data.reply }]);
      setToken(data.token ?? null);
      if (data.closed) {
        setClosed(true);
        setClosing(data.closing ?? null);
      }
    } catch (e) {
      // Échec : on retire le message pour que l'élève puisse le renvoyer.
      setMessages(history);
      if (kind === "message") setInput(text);
      setError(e instanceof Error ? e.message : "Erreur");
    } finally {
      setBusy(false);
    }
  }

  function restart() {
    setStarted(false);
    setMessages([]);
    setMention(null);
    setAnnale(null);
    setShowAnnale(false);
    setShowAnnaleCorrection(false);
    setToken(null);
    setClosed(false);
    setClosing(null);
    setExercise("");
    setError(null);
  }

  const annaleLabel = annale
    ? ar
      ? `باك ${annale.annee} – ${annale.session === "complementaire" ? "الدورة التكميلية" : "الدورة العادية"} – التمرين ${annale.exercice_numero}`
      : `Bac ${annale.annee} – session ${annale.session === "complementaire" ? "complémentaire" : "normale"} – exercice ${annale.exercice_numero}`
    : "";

  return (
    <main dir={ar ? "rtl" : "ltr"} className="mx-auto max-w-3xl px-4 py-6 sm:py-8">
      <div className="mb-4 flex items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-extrabold text-ink">
            {L("Réponse guidée", "الإجابة الموجهة")}{" "}
            <span className="ms-1 rounded-full bg-amber-100 px-2 py-0.5 align-middle text-[11px] font-bold text-amber-700">
              {L("bêta", "تجريبي")}
            </span>
          </h1>
          <p className="text-sm text-muted">
            {L(
              "Envoie la photo d'un exercice : je te montre la méthode, puis on avance ensemble.",
              "أرسل صورة تمرين: أبين لك الطريقة ثم نتقدم معاً.",
            )}
          </p>
        </div>
        <Link href="/topup" className="pill shrink-0 bg-brand/10 font-bold text-brand">
          <span className="tabular-nums">{credits}</span>&nbsp;{L("crédits", "رصيد")}
        </Link>
      </div>

      {!started && (
        <section className="surface space-y-3 p-4 sm:p-5">
          <input
            ref={fileRef}
            type="file"
            accept="image/*"
            capture="environment"
            className="hidden"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) void onPhoto(f);
              e.target.value = "";
            }}
          />
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            disabled={ocrLoading || busy}
            className="press w-full cursor-pointer rounded-2xl border-2 border-dashed border-brand/30 bg-brand/5 px-4 py-5 text-sm font-bold text-brand disabled:opacity-50"
          >
            {ocrLoading ? L("Lecture de la photo…", "جارٍ قراءة الصورة…") : L("📷 Photo de l'exercice (1 crédit)", "📷 صورة التمرين (رصيد واحد)")}
          </button>
          <textarea
            value={exercise}
            onChange={(e) => setExercise(e.target.value)}
            rows={8}
            placeholder={L("…ou colle l'énoncé ici. Vérifie que la lecture de la photo est juste.", "…أو الصق نص التمرين هنا.")}
            className="w-full rounded-2xl border border-ink/10 bg-white p-3 text-sm"
          />
          <button
            type="button"
            onClick={() => void start()}
            disabled={busy || ocrLoading || exercise.trim().length < 15}
            className="press bg-brand-grad w-full cursor-pointer rounded-2xl px-4 py-3 font-bold text-white disabled:opacity-50"
          >
            {busy ? L("Je regarde l'exercice…", "أنظر في التمرين…") : L("Commencer la réponse guidée (3 crédits)", "ابدأ الإجابة الموجهة (3 أرصدة)")}
          </button>
        </section>
      )}

      {started && (
        <section className="space-y-3">
          <details className="surface p-3 text-sm">
            <summary className="cursor-pointer font-bold text-ink">{L("Énoncé", "نص التمرين")}</summary>
            <div className="mt-2">
              <MathText text={exercise} copie />
            </div>
          </details>

          {messages.map((m, i) => (
            <div key={i} className={m.role === "user" ? "flex justify-end" : ""}>
              <div
                className={
                  m.role === "user"
                    ? "max-w-[85%] rounded-2xl bg-brand px-3 py-2 text-sm text-white"
                    : "surface p-4 text-sm"
                }
              >
                {m.role === "user" ? m.content : <MathText text={m.content} />}
                {i === 0 && mention && (
                  <div className="mt-3 rounded-xl bg-amber-50 p-3 text-[13px] text-amber-900">
                    <MathText text={mention} />
                  </div>
                )}
                {i === 0 && (
                  <div className="mt-3 flex flex-wrap gap-2">
                    {annale && (
                      <button
                        type="button"
                        onClick={() => setShowAnnale((v) => !v)}
                        className="press cursor-pointer rounded-full bg-brand/10 px-3 py-1.5 text-[13px] font-bold text-brand"
                      >
                        {L("M'entraîner sur l'exercice du bac", "تدرب على تمرين البكالوريا")}
                      </button>
                    )}
                    {!closed && (
                      <button
                        type="button"
                        onClick={() => void send("plan")}
                        disabled={busy}
                        className="press cursor-pointer rounded-full bg-ink/5 px-3 py-1.5 text-[13px] font-bold text-ink disabled:opacity-50"
                      >
                        {L("Plan détaillé", "خطة مفصلة")}
                      </button>
                    )}
                  </div>
                )}
                {i === 0 && showAnnale && annale && (
                  <div className="mt-3 rounded-xl border border-ink/10 bg-white p-3">
                    <p className="mb-2 text-[13px] font-bold text-ink">
                      {annaleLabel}
                      {annale.notion ? ` · ${annale.notion}` : ""}
                    </p>
                    {(annale.sujets_pdf?.length ?? 0) + (annale.corriges_pdf?.length ?? 0) > 0 ? (
                      <div className="flex flex-wrap gap-2">
                        <AnnalePdfLinks sujets={annale.sujets_pdf} corriges={annale.corriges_pdf} />
                      </div>
                    ) : (
                      <p className="text-[13px] text-muted">
                        {L(
                          `Cherche l'exercice ${annale.exercice_numero} du bac ${annale.annee} dans tes annales.`,
                          `ابحث عن التمرين ${annale.exercice_numero} من باك ${annale.annee} في حولياتك.`,
                        )}
                      </p>
                    )}
                    <p className="mt-2 text-[12px] text-muted">
                      {L("Résous-le sur ton cahier avant de regarder la correction.", "حلّه في دفترك قبل أن تنظر إلى التصحيح.")}
                    </p>
                    {annale.correction && (
                      <>
                        <button
                          type="button"
                          onClick={() => setShowAnnaleCorrection((v) => !v)}
                          className="press mt-2 cursor-pointer rounded-full bg-ink/5 px-3 py-1.5 text-[13px] font-bold text-ink"
                        >
                          {showAnnaleCorrection ? L("Cacher la correction", "إخفاء التصحيح") : L("Voir la correction", "عرض التصحيح")}
                        </button>
                        {showAnnaleCorrection && (
                          <div className="mt-2">
                            <p className="mb-1 text-[12px] font-bold">
                              {annale.verified ? L("✅ Corrigé vérifié", "✅ تصحيح موثق") : L("⚠️ Corrigé non vérifié", "⚠️ تصحيح غير موثق")}
                            </p>
                            <MathText text={annale.correction} copie />
                          </div>
                        )}
                      </>
                    )}
                  </div>
                )}
              </div>
            </div>
          ))}

          {busy && <p className="text-sm text-muted">{L("J'écris…", "أكتب…")}</p>}

          {closed ? (
            <div className="surface space-y-3 p-4 text-sm">
              <p className="font-bold text-ink">{closing ?? L("Cette discussion est terminée.", "انتهت هذه المحادثة.")}</p>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={restart}
                  className="press bg-brand-grad cursor-pointer rounded-full px-4 py-2 text-[13px] font-bold text-white"
                >
                  {L("Nouvelle photo", "صورة جديدة")}
                </button>
                {annale && (
                  <button
                    type="button"
                    onClick={() => {
                      setShowAnnale(true);
                      window.scrollTo({ top: 0, behavior: "smooth" });
                    }}
                    className="press cursor-pointer rounded-full bg-brand/10 px-4 py-2 text-[13px] font-bold text-brand"
                  >
                    {L("Exercice du bac", "تمرين البكالوريا")}
                  </button>
                )}
              </div>
            </div>
          ) : (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                void send("message");
              }}
              className="flex gap-2"
            >
              <input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                maxLength={600}
                placeholder={L("Écris ce que tu as trouvé ou ta question…", "اكتب ما وجدته أو سؤالك…")}
                className="flex-1 rounded-2xl border border-ink/10 bg-white px-3 py-2.5 text-sm"
              />
              <button
                type="submit"
                disabled={busy || !input.trim()}
                className="press bg-brand-grad cursor-pointer rounded-2xl px-4 font-bold text-white disabled:opacity-50"
              >
                {L("Envoyer", "إرسال")}
              </button>
            </form>
          )}
          {error && <p className="text-sm text-rose">{error}</p>}
          <div ref={endRef} />
        </section>
      )}
      {!started && error && <p className="mt-3 text-sm text-rose">{error}</p>}
    </main>
  );
}
