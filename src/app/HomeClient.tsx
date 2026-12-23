"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { APP_SUBJECTS, SUBJECTS, copieAllowed } from "@/lib/subjects";
import { MathSkeleton, MathTextLazy, preloadMathText } from "@/components/MathTextLazy";
import { detectSubQuestions, splitExercises, type StatementExercise } from "@/lib/sub-questions";
import { EXERCISE_PRICE_CREDITS, EXERCISE_REUSED_PRICE_CREDITS, allExercisesPrice } from "@/lib/exercise-price";
import { loadExercisePass, saveExercisePass } from "@/lib/exercise-pass-client";
import { createWebHistorySync } from "@/lib/history-client";
import { archivePreview, questionsLabel } from "@/lib/archive-preview";
import { useTranslation } from "@/components/LanguageProvider";
import { BacBlancCarte } from "@/components/BacBlancCarte";
import type { ChapitreResume } from "@/lib/bac-blanc-acces";
import {
  ArrowCounterClockwise,
  BookBookmark,
  BookOpen,
  Camera,
  CheckCircle,
  Checks,
  ClockCounterClockwise,
  Coins,
  Images,
  Info,
  Lightbulb,
  MagnifyingGlass,
  PencilSimple,
  Plus,
  Recycle,
  Sparkle,
  Target,
  TextT,
  Trash,
  WarningCircle,
  X,
  type Icon,
} from "@phosphor-icons/react";

/** Retire l'emoji de tête des libellés traduits (l'icône est dessinée à part). */
function noEmoji(s: string): string {
  return s.replace(/^[^\p{L}\p{N}«"(]+/u, "").trim();
}

const LEVEL_ICON: Record<HintLevel, { Icon: Icon; tint: string }> = {
  1: { Icon: Lightbulb, tint: "bg-sun/20 text-amber-600" },
  2: { Icon: MagnifyingGlass, tint: "bg-sky-500/10 text-sky-600" },
  3: { Icon: PencilSimple, tint: "bg-brand/10 text-brand" },
  4: { Icon: BookOpen, tint: "bg-brand-2/15 text-green-700" },
};

// KaTeX + Markdown ne se chargent qu'au moment d'afficher un indice : l'accueil
// (saisie de l'exercice) s'ouvre plus vite, surtout sur téléphone.
const MathText = MathTextLazy;

type Usage = { prompt: number; completion: number; total: number; model: string };
/** 1 idée, 2 étape, 3 calcul amorcé (IA) ; 4 corrigé vérifié (jamais généré par l'IA). */
type HintLevel = 1 | 2 | 3 | 4;
type AppMode = "correct" | "explain";
type Hint = {
  level: HintLevel;
  text: string;
  usage?: Usage;
  mode?: AppMode;
  similarExam?: string | null;
  /** Réponse servie depuis le cache : aucun appel IA, rien n'a été débité. */
  cached?: boolean;
  /** Crédits réellement débités pour cette réponse (exercice entier : tout sur la première). */
  debitedCredits?: number;
};

// Un "groupe" = toutes les aides demandées pour UNE question (focus) donnée.
// Permet de basculer entre questions sans perdre les corrections déjà obtenues.
type CorrectionGroup = {
  focusKey: string;
  focusLabel: string;
  hints: Hint[];
};

// Une « session » de l'historique = un exercice traité dans une matière donnée.
// Gardée dans localStorage (affichage immédiat) et synchronisée avec le compte
// (auth-api), pour être la même sur le PC et sur le téléphone.
type SavedSession = {
  id: string;
  createdAt: number;
  updatedAt: number;
  mode: AppMode;
  subjectId: string;
  chapterId: string;
  exercise: string;
  correction?: string;
  focusQuestion: string;
  treatAll: boolean;
  groups: CorrectionGroup[];
};

const LEVEL_LABEL: Record<HintLevel, { title: string; icon: string; color: string }> = {
  1: { title: "Idée générale", icon: "💡", color: "from-amber-400 to-yellow-500" },
  2: { title: "Étape suivante", icon: "🔍", color: "from-sky-400 to-indigo-500" },
  3: { title: "Calcul amorcé", icon: "✏️", color: "from-violet-400 to-indigo-500" },
  4: { title: "Corrigé vérifié", icon: "✅", color: "from-emerald-400 to-teal-500" },
};

const LEVEL_BUTTON: Record<HintLevel, string> = {
  1: "Je suis bloqué — l'idée",
  2: "Toujours bloqué — l'étape",
  3: "Encore bloqué — amorcer le calcul",
  4: "Corrigé vérifié",
};

const FOCUS_KEY_ALL = "__all__";
const SUBJECT_NAME_FR: Record<string, string> = { math: "Maths", physique: "Physique", chimie: "Chimie", svt: "SVT" };
const SUBJECT_NAME_AR: Record<string, string> = { math: "الرياضيات", physique: "الفيزياء", chimie: "الكيمياء", svt: "العلوم الطبيعية" };
const HISTORY_KEY_PREFIX = "debloquemoi_sessions_v1:";
const MAX_SESSIONS = 50;

function historyKeyFor(userId: number): string {
  return `${HISTORY_KEY_PREFIX}${userId}`;
}

function asSavedSession(s: unknown): SavedSession | null {
  if (!s || typeof s !== "object") return null;
  const o = s as SavedSession;
  if (typeof o.id !== "string" || typeof o.exercise !== "string" || !Array.isArray(o.groups)) return null;
  const now = Date.now();
  return {
    ...o,
    createdAt: typeof o.createdAt === "number" ? o.createdAt : now,
    updatedAt: typeof o.updatedAt === "number" ? o.updatedAt : now,
  };
}

function makeSessionId(): string {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

// Aperçu de l'énoncé dans l'archive : formules en texte lisible, coupé sur un mot.
function sessionTitle(s: SavedSession, emptyText: string): string {
  return archivePreview(s.exercise || s.correction || "") || emptyText;
}

function relativeTime(t: number, tHome: any, locale: string): string {
  const d = (Date.now() - t) / 1000;
  if (d < 60) return tHome.timeJustNow;
  if (d < 3600) return tHome.timeMinutesAgo.replace("{count}", String(Math.floor(d / 60)));
  if (d < 86400) return tHome.timeHoursAgo.replace("{count}", String(Math.floor(d / 3600)));
  if (d < 604800) return tHome.timeDaysAgo.replace("{count}", String(Math.floor(d / 86400)));
  return new Date(t).toLocaleDateString(locale === "ar" ? "ar-MR" : "fr-FR");
}

type HomeClientProps = {
  userId: number;
  /** Crédits BacUp (1 crédit = 1 correction ou 1 photo). */
  credits: number;
  /** Bêta « Réponse guidée » ouverte pour ce compte (GUIDED_CHAT_BETA). */
  guidedBeta?: boolean;
  /** « Bac blanc du jour » ouvert pour ce compte (BAC_BLANC_BETA) : chapitres et série. */
  bacBlanc?: { chapitres: ChapitreResume[]; filiere: string | null } | null;
};

/** Une réponse IA réellement générée coûte 1 crédit (cache et corrigé vérifié : 0). */
/** Crédits réellement débités pour une réponse (le serveur le dit ; sinon l'ancienne règle). */
function hintCredits(h: { usage?: Usage; debitedCredits?: number }): number {
  return typeof h.debitedCredits === "number" ? h.debitedCredits : creditsFor(h.usage);
}

function creditsFor(usage: Usage | null | undefined): number {
  return usage && usage.total > 0 ? 1 : 0;
}

function creditLabel(n: number, locale: string): string {
  if (locale === "ar") return `${n} رصيد`;
  return `${n} crédit${n > 1 ? "s" : ""}`;
}

export default function HomeClient({
  userId,
  credits,
  guidedBeta = false,
  bacBlanc = null,
}: HomeClientProps) {
  const router = useRouter();
  const { t, locale } = useTranslation();

  const levelLabels = useMemo(() => ({
    1: { title: locale === "ar" ? "الفكرة العامة" : "Idée générale", icon: "💡", color: "from-amber-400 to-yellow-500" },
    2: { title: locale === "ar" ? "الخطوة التالية" : "Étape suivante", icon: "🔍", color: "from-sky-400 to-indigo-500" },
    3: { title: locale === "ar" ? "بداية الحساب" : "Calcul amorcé", icon: "✏️", color: "from-violet-400 to-indigo-500" },
    4: { title: locale === "ar" ? "التصحيح الكامل" : "Correction complète", icon: "📘", color: "from-emerald-400 to-teal-500" },
  }), [locale]);

  const levelButtons = useMemo(() => ({
    1: locale === "ar" ? "أنا عالق — الفكرة" : "Je suis bloqué — l'idée",
    2: locale === "ar" ? "ما زلت عالقاً — الخطوة" : "Toujours bloqué — l'étape",
    3: locale === "ar" ? "ما زلت عالقاً — ابدأ الحساب" : "Encore bloqué — amorcer le calcul",
    4: locale === "ar" ? "عرض التصحيح" : "Voir la correction",
  }), [locale]);

  const HISTORY_KEY = historyKeyFor(userId);
  const historySync = useMemo(() => createWebHistorySync(HISTORY_KEY, asSavedSession), [HISTORY_KEY]);
  // Nombre maximum d'OCR qu'on peut lancer avec le solde courant :
  // chaque photo = 1 free hint OU 1 MRU. Les photos déjà en file
  // « réservent » un crédit chacune (refus si on tente d'en queue de
  // plus). Le serveur refera la vérif à l'extraction.
  const maxOcrCalls = credits;
  const [noCredits, setNoCredits] = useState(false);
  const [subjectId, setSubjectId] = useState(APP_SUBJECTS[0].id);
  const subject = useMemo(
    () => SUBJECTS.find((s) => s.id === subjectId)!,
    [subjectId],
  );
  const [chapterId, setChapterId] = useState(subject.chapters[0].id);
  const [mode, setMode] = useState<AppMode>("correct");
  // Une seule entrée « Corriger mon exercice » : la matière est détectée par le
  // serveur (subjectId "auto"). L'élève ne la choisit que pour corriger une
  // détection fausse (« Ce n'est pas la bonne matière ? ») : elle est alors
  // verrouillée jusqu'au prochain exercice.
  const [subjectLocked, setSubjectLocked] = useState(false);
  const subjectRequest = subjectLocked
    ? { subjectId, subjectLocked: true }
    : { subjectId: "auto", subjectLocked: false };

  // Matière forcée par l'élève : la correction affichée est retirée, il la
  // relance dans la bonne matière. « Ma copie » reste réservée aux maths.
  function changeSubject(id: string) {
    const s = SUBJECTS.find((x) => x.id === id);
    if (!s) return;
    setSubjectId(id);
    setChapterId(s.chapters[0].id);
    setSubjectLocked(true);
    if (!copieAllowed(id)) setMode("correct");
    setGroups([]);
    setError(null);
    const ar = locale === "ar";
    const name = (ar ? SUBJECT_NAME_AR : SUBJECT_NAME_FR)[id] ?? s.name;
    setSubjectNote(
      ar
        ? `المادة: ${name}. أعد طلب التصحيح.`
        : `Matière choisie : ${name}. Relance la correction.`,
    );
  }

  // Le serveur a reconnu un exercice d'une autre matière (chimie envoyée sous
  // « Physique », ou l'inverse) : l'onglet suit, la correction reste affichée.
  const [subjectNote, setSubjectNote] = useState<string | null>(null);
  function adoptSubject(data: { subject_switched?: boolean; subject_auto?: boolean; subject_id?: unknown }) {
    // Matière détectée : retenue pour l'affichage et l'historique, sans avis.
    if (data.subject_auto && typeof data.subject_id === "string") {
      const d = APP_SUBJECTS.find((x) => x.id === data.subject_id);
      if (d) {
        setSubjectId(d.id);
        setChapterId(d.chapters[0].id);
        if (!copieAllowed(d.id)) setMode("correct");
        setSubjectNote(null);
      }
      return;
    }
    if (!data.subject_switched || typeof data.subject_id !== "string") return;
    const s = APP_SUBJECTS.find((x) => x.id === data.subject_id);
    if (!s || s.id === subjectId) return;
    setSubjectId(s.id);
    setChapterId(s.chapters[0].id);
    if (!copieAllowed(s.id)) setMode("correct");
    const ar = locale === "ar";
    const name = s.id === "chimie" ? (ar ? "الكيمياء" : "chimie") : ar ? "الفيزياء" : "physique";
    setSubjectNote(
      ar
        ? `هذا التمرين من مادة ${name}، فصُحِّح على هذا الأساس.`
        : `Cet exercice est un exercice de ${name} : il a été corrigé comme tel.`,
    );
  }
  const [exercise, setExercise] = useState("");
  // Énoncé effacé : le prochain exercice repart en détection automatique.
  useEffect(() => {
    if (!exercise.trim()) setSubjectLocked(false);
  }, [exercise]);
  // Mode "explain" : la correction existante fournie par l'élève
  const [correction, setCorrection] = useState("");
  const [focusQuestion, setFocusQuestion] = useState("");
  // Par défaut on traite l'exercice EN ENTIER. L'élève focalise sur une
  // question via les chips si besoin.
  const [treatAll, setTreatAll] = useState(true);
  // Images + OCR pour l'énoncé (peuvent être plusieurs)
  // pendingImages : photos uploadées en attente de transcription (gratuites
  // tant que l'utilisateur n'appuie pas sur "Extraire"). imagePreviews :
  // photos déjà transcrites (texte ajouté au textarea).
  const [pendingImages, setPendingImages] = useState<string[]>([]);
  const [imagePreviews, setImagePreviews] = useState<string[]>([]);
  const [ocrLoading, setOcrLoading] = useState(false);
  const [ocrUsage, setOcrUsage] = useState<Usage | null>(null);
  // Images + OCR pour la correction (mode explain)
  const [pendingCorrectionImages, setPendingCorrectionImages] = useState<string[]>([]);
  const [correctionImagePreviews, setCorrectionImagePreviews] = useState<string[]>([]);
  const [correctionOcrLoading, setCorrectionOcrLoading] = useState(false);
  const [correctionOcrUsage, setCorrectionOcrUsage] = useState<Usage | null>(null);
  // Historique des sessions sauvegardées
  const [savedSessions, setSavedSessions] = useState<SavedSession[]>([]);
  const [currentSessionId, setCurrentSessionId] = useState<string | null>(null);
  const [historyOpen, setHistoryOpen] = useState(false);
  // Toutes les corrections produites, organisées par question (focusKey)
  const [groups, setGroups] = useState<CorrectionGroup[]>([]);
  const [loading, setLoading] = useState(false);
  // Pendant que l'IA répond, le rendu des formules se télécharge : la réponse
  // s'affiche dès qu'elle arrive.
  useEffect(() => {
    if (loading) preloadMathText();
  }, [loading]);
  // Progression du fan-out "Tout l'exercice"
  const [fanProgress, setFanProgress] = useState<{
    current: number;
    total: number;
    label: string;
  } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [dragOver, setDragOver] = useState(false);
  const lastGroupRef = useRef<HTMLElement | null>(null);

  // Détecte si l'énoncé contient plusieurs sous-questions.
  const subQuestions = useMemo(() => detectSubQuestions(exercise), [exercise]);
  // Photo (ou texte) de plusieurs exercices : l'élève choisit celui à corriger,
  // chaque exercice est payé comme un exercice.
  const exercisesInText = useMemo(() => splitExercises(exercise), [exercise]);
  const [photoExercises, setPhotoExercises] = useState<StatementExercise[]>([]);
  function pickExercise(all: StatementExercise[], picked: StatementExercise) {
    setPhotoExercises(all);
    setExercise(picked.text);
    setFocusQuestion("");
    setTreatAll(true);
  }
  // Exercice entier déjà payé (passe gardé dans le navigateur) ?
  const [exercisePaid, setExercisePaid] = useState(false);
  useEffect(() => {
    setExercisePaid(!!loadExercisePass(exercise));
  }, [exercise]);

  // Identifie la "cible" courante : un focus explicite OU "Tout l'exercice".
  // (Plus de cas "default" séparé — on traite TOUJOURS l'exercice entier sauf
  // si l'élève focalise explicitement.)
  const { key: currentKey, label: currentLabel } = useMemo(() => {
    const fq = focusQuestion.trim();
    if (fq) return { key: fq, label: fq };
    const label =
      subQuestions.length >= 2 ? "Tout l'exercice" : "Cet exercice";
    return { key: FOCUS_KEY_ALL, label };
  }, [focusQuestion, subQuestions.length]);

  const currentGroup = useMemo(
    () => groups.find((g) => g.focusKey === currentKey),
    [groups, currentKey],
  );
  const currentHints = currentGroup?.hints ?? [];

  // Niveau "suivant" = le plus petit niveau pas encore généré pour ce groupe
  const generatedLevels = useMemo(
    () => new Set(currentHints.map((h) => h.level)),
    [currentHints],
  );
  const nextLevel = ([1, 2, 3] as HintLevel[]).find(
    (l) => !generatedLevels.has(l),
  );
  const canAskMore = nextLevel !== undefined;
  const hasSolution = generatedLevels.has(4);
  const canSubmit = exercise.trim().length >= 1 && exercisesInText.length < 2;

  function fullReset() {
    setSubjectLocked(false);
    setGroups([]);
    setError(null);
    setSubjectNote(null);
    setExercise("");
    setPhotoExercises([]);
    setCorrection("");
    setFocusQuestion("");
    setTreatAll(true); // défaut = traiter tout l'exercice
    setPendingImages([]);
    setImagePreviews([]);
    setOcrUsage(null);
    setPendingCorrectionImages([]);
    setCorrectionImagePreviews([]);
    setCorrectionOcrUsage(null);
    setCurrentSessionId(null);
  }


  // Crédits utilisés sur cet exercice : photos lues + réponses IA générées.
  const allHints = useMemo(() => groups.flatMap((g) => g.hints), [groups]);
  const totalCredits =
    (ocrUsage ? imagePreviews.length : 0) +
    (correctionOcrUsage ? correctionImagePreviews.length : 0) +
    allHints.reduce((sum, h) => sum + hintCredits(h), 0);

  // Upload = preview seulement. La transcription (OCR + débit) ne se déclenche
  // que lorsque l'utilisateur appuie sur « Extraire le texte ». Ça permet de
  // changer une photo mal cadrée sans avoir été débité.
  // Nombre de photos déjà en attente (toutes cibles confondues).
  const pendingCount = pendingImages.length + pendingCorrectionImages.length;
  const remainingOcrCalls = Math.max(0, maxOcrCalls - pendingCount);

  const queueImage = useCallback(
    async (
      file: File,
      target: "exercise" | "correction",
    ): Promise<{ ok: boolean }> => {
      setError(null);
      if (!file.type.startsWith("image/")) {
        setError("Merci d'envoyer une image (JPG, PNG, HEIC...).");
        return { ok: false };
      }
      if (file.size > 6 * 1024 * 1024) {
        setError("Image trop lourde (>6 MB).");
        return { ok: false };
      }
      if (remainingOcrCalls <= 0) {
        if (maxOcrCalls === 0) {
          setNoCredits(true);
          setError(locale === "ar" ? "لم يبق لديك رصيد لقراءة الصور." : "Plus de crédits pour lire des photos.");
        } else {
          setError(
            `Tu as déjà ${pendingCount} photo${pendingCount > 1 ? "s" : ""} en attente : 1 crédit par photo, il t'en reste ${maxOcrCalls}. Extrais-les d'abord ou recharge.`,
          );
        }
        return { ok: false };
      }
      const dataUrl = await fileToDataUrl(file);
      const setQueue =
        target === "correction" ? setPendingCorrectionImages : setPendingImages;
      setQueue((p) => [...p, dataUrl]);
      return { ok: true };
    },
    [maxOcrCalls, pendingCount, remainingOcrCalls, locale],
  );

  // Transcrit toutes les photos en attente d'une cible. Chaque image
  // consomme un free hint OU débite du MRU côté serveur.
  const extractPendingOcr = useCallback(
    async (target: "exercise" | "correction") => {
      setError(null);
      const pending =
        target === "correction" ? pendingCorrectionImages : pendingImages;
      if (pending.length === 0) return;

      const setQueue =
        target === "correction" ? setPendingCorrectionImages : setPendingImages;
      const setPrevs =
        target === "correction"
          ? setCorrectionImagePreviews
          : setImagePreviews;
      const setLoad =
        target === "correction" ? setCorrectionOcrLoading : setOcrLoading;
      const setUse =
        target === "correction" ? setCorrectionOcrUsage : setOcrUsage;
      const setText = target === "correction" ? setCorrection : setExercise;

      setLoad(true);
      let extracted = false;
      try {
        for (const dataUrl of pending) {
          try {
            const res = await fetch("/api/ocr", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ imageDataUrl: dataUrl }),
            });
            const data = await res.json();
            if (!res.ok) {
              if (data.code === "no_credits") setNoCredits(true);
              setError(data.error ?? "Erreur OCR");
              // On stoppe le batch — les photos restantes restent en attente
              break;
            }
            extracted = true;
            setText((prev) =>
              prev.trim().length === 0
                ? data.text
                : `${prev}\n\n${data.text}`,
            );
            setPrevs((p) => [...p, dataUrl]);
            setQueue((p) => p.filter((u) => u !== dataUrl));
            if (data.usage) {
              setUse((prev) =>
                prev
                  ? {
                      ...data.usage,
                      prompt: prev.prompt + data.usage.prompt,
                      completion: prev.completion + data.usage.completion,
                      total: prev.total + data.usage.total,
                    }
                  : data.usage,
              );
            }
          } catch (e) {
            setError(e instanceof Error ? e.message : "Erreur OCR inconnue");
            break;
          }
        }
      } finally {
        // Une fois pour toutes les photos : le solde affiché.
        if (extracted) router.refresh();
        setLoad(false);
      }
    },
    [pendingCorrectionImages, pendingImages, router],
  );

  const handleFile = useCallback(
    async (file: File) => {
      await queueImage(file, "exercise");
    },
    [queueImage],
  );
  const handleCorrectionFile = useCallback(
    async (file: File) => {
      await queueImage(file, "correction");
    },
    [queueImage],
  );

  // Drag & drop global avec routing par zone (data-drop-target).
  useEffect(() => {
    function onDragOver(e: DragEvent) {
      e.preventDefault();
      if (e.dataTransfer?.types.includes("Files")) setDragOver(true);
    }
    function onDragLeave(e: DragEvent) {
      if (e.relatedTarget === null) setDragOver(false);
    }
    function onDrop(e: DragEvent) {
      e.preventDefault();
      setDragOver(false);
      const files = Array.from(e.dataTransfer?.files ?? []).filter((f) =>
        f.type.startsWith("image/"),
      );
      if (files.length === 0) return;
      // Détermine la cible selon le drop-zone le plus proche du point de chute.
      const target =
        (e.target as HTMLElement | null)?.closest?.("[data-drop-target]") ??
        null;
      const which = target?.getAttribute("data-drop-target") ?? "exercise";
      void (async () => {
        for (const f of files) {
          if (which === "correction") await queueImage(f, "correction");
          else await queueImage(f, "exercise");
        }
      })();
    }
    window.addEventListener("dragover", onDragOver);
    window.addEventListener("dragleave", onDragLeave);
    window.addEventListener("drop", onDrop);
    return () => {
      window.removeEventListener("dragover", onDragOver);
      window.removeEventListener("dragleave", onDragLeave);
      window.removeEventListener("drop", onDrop);
    };
  }, [queueImage]);

  // === Historique : hydratation au mount + sauvegarde auto ===
  const hydratedRef = useRef(false);

  useEffect(() => {
    let alive = true;
    hydratedRef.current = false;
    void (async () => {
      // 1) Copie locale tout de suite, 2) puis la liste du compte (partagée avec
      //    l'appli). La première fois, l'historique local est versé au compte.
      const cached = await historySync.readCache();
      if (!alive) return;
      setSavedSessions(cached);
      hydratedRef.current = true;
      const fromServer = await historySync.refresh();
      if (alive && fromServer) setSavedSessions(fromServer);
    })();
    return () => {
      alive = false;
      // Ce qui attend encore part tout de suite (sinon au prochain chargement).
      void historySync.flush();
    };
  }, [historySync]);

  // Revenir sur l'onglet (après avoir travaillé sur le téléphone) : on relit le compte.
  const refreshHistory = useCallback(async () => {
    if (!hydratedRef.current) return;
    // Aller-retour rapide entre onglets : pas deux vérifications en 20 secondes.
    const fromServer = await historySync.refresh(20_000);
    if (fromServer) setSavedSessions(fromServer);
  }, [historySync]);

  useEffect(() => {
    function onVisible() {
      if (document.visibilityState === "visible") void refreshHistory();
      else void historySync.flush();
    }
    document.addEventListener("visibilitychange", onVisible);
    return () => document.removeEventListener("visibilitychange", onVisible);
  }, [refreshHistory, historySync]);

  useEffect(() => {
    if (historyOpen) void refreshHistory();
  }, [historyOpen, refreshHistory]);

  // Énoncé transmis par la page « Mes annales » (/bac) : bouton « Indices pas à pas ».
  useEffect(() => {
    try {
      const raw = window.sessionStorage.getItem("debloquemoi:prefill");
      if (!raw) return;
      window.sessionStorage.removeItem("debloquemoi:prefill");
      const p = JSON.parse(raw) as { exercise?: string; subjectId?: string };
      if (p.subjectId && APP_SUBJECTS.some((s) => s.id === p.subjectId)) {
        const s = SUBJECTS.find((x) => x.id === p.subjectId)!;
        setSubjectId(s.id);
        setChapterId(s.chapters[0].id);
      }
      if (p.exercise) setExercise(p.exercise);
    } catch {
      /* stockage indisponible : on ignore */
    }
  }, []);

  // Auto-save de la session courante dès qu'une réponse IA existe.
  useEffect(() => {
    if (!hydratedRef.current) return;
    if (typeof window === "undefined") return;
    if (groups.length === 0) return; // pas de contenu IA → on ne persiste pas

    const now = Date.now();
    setSavedSessions((prev) => {
      const partial = {
        mode,
        subjectId,
        chapterId,
        exercise,
        correction: correction || undefined,
        focusQuestion,
        treatAll,
        groups,
        updatedAt: now,
      };
      if (currentSessionId) {
        const idx = prev.findIndex((s) => s.id === currentSessionId);
        if (idx === -1) {
          return [
            { id: currentSessionId, createdAt: now, ...partial },
            ...prev,
          ].slice(0, MAX_SESSIONS);
        }
        const copy = [...prev];
        copy[idx] = { ...copy[idx], ...partial };
        return copy;
      }
      // Pas de session active → en créer une
      const id = makeSessionId();
      // Note: on doit faire le setCurrentSessionId dans un useEffect séparé,
      // sinon ça déclenche un warning. On le fait via Promise.resolve.
      Promise.resolve().then(() => setCurrentSessionId(id));
      return [{ id, createdAt: now, ...partial }, ...prev].slice(
        0,
        MAX_SESSIONS,
      );
    });
  }, [
    groups,
    exercise,
    correction,
    focusQuestion,
    treatAll,
    mode,
    subjectId,
    chapterId,
    currentSessionId,
  ]);

  // Enregistre la liste à chaque changement (copie locale + envoi au compte).
  useEffect(() => {
    if (!hydratedRef.current) return;
    void historySync.persist(savedSessions);
  }, [savedSessions, historySync]);

  function loadSession(id: string) {
    const s = savedSessions.find((x) => x.id === id);
    if (!s) return;
    setCurrentSessionId(s.id);
    setMode(s.mode);
    setSubjectId(s.subjectId);
    setChapterId(s.chapterId);
    setSubjectLocked(false);
    setExercise(s.exercise);
    setCorrection(s.correction ?? "");
    setFocusQuestion(s.focusQuestion);
    setTreatAll(s.treatAll);
    setGroups(s.groups);
    setError(null);
    setHistoryOpen(false);
    setPendingImages([]);
    setImagePreviews([]);
    setPendingCorrectionImages([]);
    setCorrectionImagePreviews([]);
    setOcrUsage(null);
    setCorrectionOcrUsage(null);
  }

  function deleteSession(id: string) {
    setSavedSessions((prev) => prev.filter((s) => s.id !== id));
    if (currentSessionId === id) fullReset();
  }

  function newSession() {
    fullReset();
    setHistoryOpen(false);
  }

  // Coller une image : on route vers le textarea actuellement focus (correction
  // si l'élève est dans le champ correction, énoncé sinon).
  useEffect(() => {
    function onPaste(e: ClipboardEvent) {
      const item = Array.from(e.clipboardData?.items ?? []).find((i) =>
        i.type.startsWith("image/"),
      );
      if (!item) return;
      const file = item.getAsFile();
      if (!file) return;
      const active = document.activeElement as HTMLElement | null;
      const target = active?.closest?.("[data-drop-target]");
      const which = target?.getAttribute("data-drop-target") ?? "exercise";
      if (which === "correction") void queueImage(file, "correction");
      else void queueImage(file, "exercise");
    }
    window.addEventListener("paste", onPaste);
    return () => window.removeEventListener("paste", onPaste);
  }, [queueImage]);

  // Le solde affiché vient du serveur : on ne redemande la page que s'il a
  // changé (« Corriger toutes les questions » : une fois, pas à chaque question).
  function refreshIfDebited(data: { debited_credits?: unknown }) {
    if (data.debited_credits !== 0) router.refresh();
  }

  // Fan-out : un indice de niveau 1 (l'idée) pour CHAQUE sous-question détectée,
  // chacune dans son propre groupe ; l'élève monte ensuite niveau par niveau.
  async function askAllQuestions() {
    const FAN_LEVEL = 4 as const;
    if (subQuestions.length === 0) return;
    // Prix fixe de l'exercice entier : payé à la première question, puis passe.
    let pass = loadExercisePass(exercise);
    setLoading(true);
    setError(null);
    for (let i = 0; i < subQuestions.length; i++) {
      const q = subQuestions[i];
      const focusLabel = locale === "ar" ? `السؤال ${q}` : `Question ${q}`;
      setFanProgress({ current: i + 1, total: subQuestions.length, label: q });

      // Une correction complète par sous-question.
      const existing = groups.find((g) => g.focusKey === focusLabel);
      if (existing?.hints.some((h) => h.level === FAN_LEVEL)) continue;

      try {
        const res = await fetch("/api/hint", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            exercise,
            ...subjectRequest,
            level: FAN_LEVEL,
            previousHints: [],
            focusQuestion: focusLabel,
            treatAll: false,
            wholeExercise: true,
            exercisePass: pass ?? undefined,
          }),
        });
        const data = await res.json();
        if (typeof data.exercise_pass === "string" && data.exercise_pass) {
          pass = data.exercise_pass;
          saveExercisePass(exercise, data.exercise_pass);
          setExercisePaid(true);
        }
        if (!res.ok) {
          if (data.code === "no_credits") setNoCredits(true);
          setError(locale === "ar" ? `خطأ في ${focusLabel} : ${data.error ?? "غير معروف"}` : `Erreur sur ${focusLabel} : ${data.error ?? "inconnue"}`);
          break;
        }
        refreshIfDebited(data);
        adoptSubject(data);
        const newHint: Hint = {
          level: FAN_LEVEL,
          text: data.hint,
          usage: data.usage,
          similarExam: data.similar_exam ?? null,
          cached: data.cached === true,
          debitedCredits: typeof data.debited_credits === "number" ? data.debited_credits : undefined,
        };
        setGroups((prev) => {
          const idx = prev.findIndex((g) => g.focusKey === focusLabel);
          if (idx === -1) {
            return [
              ...prev,
              { focusKey: focusLabel, focusLabel, hints: [newHint] },
            ];
          }
          const newHints = [
            ...prev[idx].hints.filter((h) => h.level !== FAN_LEVEL),
            newHint,
          ].sort((a, b) => a.level - b.level);
          const copy = [...prev];
          copy[idx] = { ...copy[idx], hints: newHints };
          return copy;
        });

        // Scroll vers la dernière correction
        requestAnimationFrame(() => {
          lastGroupRef.current?.scrollIntoView({
            behavior: "smooth",
            block: "end",
          });
        });
      } catch (e) {
        setError(
          locale === "ar" ? `خطأ في ${focusLabel} : ${e instanceof Error ? e.message : "غير معروف"}` : `Erreur sur ${focusLabel} : ${e instanceof Error ? e.message : "inconnue"}`,
        );
        break;
      }
    }
    setFanProgress(null);
    setLoading(false);
  }

  // « Corriger tous les exercices » d'une photo de plusieurs exercices : chaque
  // exercice est envoyé seul et payé comme un exercice (prix fixe s'il a au
  // moins 2 questions, 1 crédit sinon ; moins s'il est déjà corrigé).
  async function askAllExercises(parts: StatementExercise[]) {
    if (parts.length < 2) return;
    setLoading(true);
    setError(null);
    for (let i = 0; i < parts.length; i++) {
      const ex = parts[i];
      const key = `exo:${i}:${ex.title}`;
      if (groups.find((g) => g.focusKey === key)?.hints.some((h) => h.level === 4)) continue;
      setFanProgress({ current: i + 1, total: parts.length, label: ex.title });
      const whole = detectSubQuestions(ex.text).length >= 2;
      try {
        const res = await fetch("/api/hint", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            exercise: ex.text,
            ...subjectRequest,
            level: 4,
            previousHints: [],
            treatAll: true,
            wholeExercise: whole,
            exercisePass: (whole ? loadExercisePass(ex.text) : null) ?? undefined,
          }),
        });
        const data = await res.json();
        if (whole && typeof data.exercise_pass === "string" && data.exercise_pass) {
          saveExercisePass(ex.text, data.exercise_pass);
        }
        if (!res.ok) {
          if (data.code === "no_credits") setNoCredits(true);
          throw new Error(data.error ?? "Erreur");
        }
        refreshIfDebited(data);
        adoptSubject(data);
        const newHint: Hint = {
          level: 4,
          text: data.hint,
          usage: data.usage,
          mode: "correct",
          similarExam: data.similar_exam ?? null,
          cached: data.cached === true,
          debitedCredits: typeof data.debited_credits === "number" ? data.debited_credits : undefined,
        };
        setGroups((prev) => [
          ...prev.filter((g) => g.focusKey !== key),
          { focusKey: key, focusLabel: ex.title, hints: [newHint] },
        ]);
        requestAnimationFrame(() => {
          lastGroupRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
        });
      } catch (e) {
        setError(
          locale === "ar"
            ? `خطأ في ${ex.title} : ${e instanceof Error ? e.message : "غير معروف"}`
            : `Erreur sur ${ex.title} : ${e instanceof Error ? e.message : "inconnue"}`,
        );
        break;
      }
    }
    setFanProgress(null);
    setLoading(false);
  }

  async function askHint(targetLevel?: HintLevel) {
    const level = targetLevel ?? nextLevel;
    if (!level) return;
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/hint", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          exercise,
          ...subjectRequest,
          level,
          previousHints: currentHints
            .filter((h) => h.level < level)
            .map((h) => h.text),
          focusQuestion: focusQuestion.trim() || undefined,
          treatAll,
          // Mode explain : si correction fournie, l'API bascule sur le prompt d'explication.
          correction: mode === "explain" ? correction : undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        if (data.code === "no_credits") setNoCredits(true);
        throw new Error(data.error ?? "Erreur");
      }
      refreshIfDebited(data);
      adoptSubject(data);

      const newHint: Hint = {
        level,
        text: data.hint,
        usage: data.usage,
        mode: mode,
        similarExam: data.similar_exam ?? null,
        cached: data.cached === true,
        debitedCredits: typeof data.debited_credits === "number" ? data.debited_credits : undefined,
      };
      setGroups((prev) => {
        const idx = prev.findIndex((g) => g.focusKey === currentKey);
        if (idx === -1) {
          return [
            ...prev,
            { focusKey: currentKey, focusLabel: currentLabel, hints: [newHint] },
          ];
        }
        // Remplace si le niveau existe déjà, sinon ajoute, puis tri par niveau
        const existing = prev[idx].hints.findIndex((h) => h.level === level);
        const newHints =
          existing === -1
            ? [...prev[idx].hints, newHint]
            : prev[idx].hints.map((h, i) => (i === existing ? newHint : h));
        newHints.sort((a, b) => a.level - b.level);
        const copy = [...prev];
        copy[idx] = { ...copy[idx], hints: newHints };
        return copy;
      });

      // Scroll vers le bas pour voir la nouvelle réponse
      requestAnimationFrame(() => {
        lastGroupRef.current?.scrollIntoView({
          behavior: "smooth",
          block: "end",
        });
      });
    } catch (e) {
      setError(e instanceof Error ? e.message : "Erreur inconnue");
    } finally {
      setLoading(false);
    }
  }

  function removeGroup(key: string) {
    setGroups((prev) => prev.filter((g) => g.focusKey !== key));
  }

  return (
    <div className="min-h-screen">
      {/* Overlay de drag global */}
      {dragOver && (
        <div className="backdrop-show pointer-events-none fixed inset-0 z-50 flex items-center justify-center bg-brand/10 backdrop-blur-md">
          <div className="modal-show flex flex-col items-center rounded-[2rem] border-2 border-dashed border-brand/50 bg-white px-12 py-10 text-center shadow-2xl">
            <span className="bg-brand-grad flex h-16 w-16 items-center justify-center rounded-full text-white">
              <Camera size={32} weight="fill" />
            </span>
            <div className="font-display mt-4 text-lg font-bold text-ink">
              {t.home.dragOverOverlay}
            </div>
          </div>
        </div>
      )}

      {/* Drawer Historique */}
      {historyOpen && (
        <div className="fixed inset-0 z-40">
          <div
            className="backdrop-show absolute inset-0 bg-ink/30 backdrop-blur-sm"
            onClick={() => setHistoryOpen(false)}
          />
          <aside className={`animate-in absolute ${locale === "ar" ? "left-0" : "right-0"} top-0 flex h-full w-full flex-col bg-[var(--background)] shadow-2xl sm:w-[400px] sm:rounded-s-[2rem]`}>
            <header className="flex items-center justify-between px-5 pt-5 pb-3">
              <h2 className="font-display flex items-center gap-2.5 text-lg font-bold text-ink">
                <span className="icon-tile h-10 w-10 bg-brand/10 text-brand">
                  <ClockCounterClockwise size={22} weight="duotone" />
                </span>
                {noEmoji(t.home.historyTitle)}
                <span className="pill !px-2 !py-1 bg-ink/5 text-muted">
                  {savedSessions.length}
                </span>
              </h2>
              <button
                type="button"
                onClick={() => setHistoryOpen(false)}
                className="press flex h-10 w-10 cursor-pointer items-center justify-center rounded-full bg-white text-muted shadow-[var(--shadow-soft)] hover:text-ink"
                aria-label={t.common.close}
              >
                <X size={18} weight="bold" />
              </button>
            </header>

            <div className="px-5 pb-3">
              <button
                type="button"
                onClick={newSession}
                className="btn-brand w-full"
              >
                <Plus size={18} weight="bold" />
                {noEmoji(t.home.btnNewSession)}
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-3 pb-6">
              {savedSessions.length === 0 ? (
                <div className="flex flex-col items-center px-5 py-14 text-center text-sm text-muted">
                  <span className="icon-tile mb-3 h-14 w-14 bg-ink/5 text-muted">
                    <ClockCounterClockwise size={28} weight="duotone" />
                  </span>
                  {noEmoji(t.home.historyEmpty)}
                </div>
              ) : (
                <ul className="space-y-2">
                  {[...savedSessions]
                    .filter((s) => APP_SUBJECTS.some((x) => x.id === s.subjectId))
                    .sort((a, b) => b.updatedAt - a.updatedAt)
                    .map((s) => {
                      const subj = SUBJECTS.find((x) => x.id === s.subjectId);
                      const subjName = subj ? (t.subjects[subj.id as keyof typeof t.subjects] || subj.name) : "•";
                      // Le chapitre dit plus que la matière (toujours la même ici).
                      const chap = s.chapterId !== "autre" ? subj?.chapters.find((c) => c.id === s.chapterId) : undefined;
                      const chapName = chap ? noEmoji(t.chapters[chap.id as keyof typeof t.chapters] || chap.name) : noEmoji(subjName);
                      const isActive = s.id === currentSessionId;
                      return (
                        <li
                          key={s.id}
                          className={`surface group flex items-stretch overflow-hidden !rounded-[1.25rem] ${
                            isActive ? "!border-brand/40 ring-4 ring-brand/10" : ""
                          }`}
                        >
                          <button
                            type="button"
                            onClick={() => loadSession(s.id)}
                            className="press flex flex-1 cursor-pointer items-start gap-3 px-3.5 py-3 text-start"
                          >
                            <span className={`icon-tile mt-0.5 h-9 w-9 ${s.mode === "explain" ? "bg-sun/20 text-amber-600" : "bg-brand/10 text-brand"}`}>
                              {s.mode === "explain" ? <Checks size={18} weight="bold" /> : <Lightbulb size={18} weight="fill" />}
                            </span>
                            <span className="min-w-0 flex-1">
                            <div className="flex items-center gap-2 text-[11px] font-semibold text-muted">
                              <span className="truncate rounded-full bg-brand/10 px-2 py-0.5 text-brand">{chapName}</span>
                              <span className="ms-auto shrink-0 text-muted/70">
                                {relativeTime(s.updatedAt, t.home, locale)}
                              </span>
                            </div>
                            <div dir="auto" className="mt-1 line-clamp-2 text-start text-[13px] font-medium leading-snug text-ink">
                              {sessionTitle(s, locale === "ar" ? "(فارغ)" : "(vide)")}
                            </div>
                            <div className="mt-1 flex items-center gap-1 text-[11px] text-muted">
                              <Sparkle size={12} weight="fill" className="text-brand" />
                              {questionsLabel(s.groups.length, locale)}
                            </div>
                            </span>
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              if (
                                confirm(
                                  t.home.confirmDeleteSession,
                                )
                              ) {
                                deleteSession(s.id);
                              }
                            }}
                            className="press cursor-pointer px-3.5 text-muted/50 hover:bg-rose/10 hover:text-rose"
                            aria-label={t.home.toastDelete}
                          >
                            <Trash size={18} weight="bold" />
                          </button>
                        </li>
                      );
                    })}
                </ul>
              )}
            </div>
          </aside>
        </div>
      )}

      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-10">
        {/* En-tête compact : titre + coût + historique */}
        <div className="mb-6 flex items-start justify-between gap-3 sm:mb-8">
          <div className="min-w-0">
            <h1 className="font-display text-balance text-[1.9rem] font-extrabold leading-[1.05] text-ink sm:text-5xl">
              {t.home.heroTitle}
            </h1>
            <p className="text-gradient mt-1.5 text-[15px] font-semibold sm:text-lg">
              {t.home.heroSubtitle}
            </p>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            {/* Sur téléphone, le solde est déjà dans l'en-tête : on laisse la place au titre. */}
            <Link
              href="/topup"
              className={`press pill hidden font-bold sm:inline-flex ${credits > 0 ? "bg-brand/10 text-brand" : "bg-rose/10 text-rose"}`}
              title={locale === "ar" ? "رصيدك" : "Tes crédits"}
            >
              <Coins size={15} weight="fill" />
              <span className="tabular-nums">{credits}</span>
            </Link>
            <button
              type="button"
              onClick={() => setHistoryOpen(true)}
              className="press relative flex h-11 w-11 cursor-pointer items-center justify-center rounded-2xl bg-white text-ink shadow-[var(--shadow-soft)]"
              title={noEmoji(t.home.historyTitle)}
              aria-label={noEmoji(t.home.historyTitle)}
            >
              <ClockCounterClockwise size={22} weight="duotone" />
              {savedSessions.length > 0 && (
                <span className="bg-brand-grad absolute -top-1.5 -end-1.5 flex h-5 min-w-5 items-center justify-center rounded-full px-1 text-[10px] font-bold text-white ring-2 ring-[var(--background)]">
                  {savedSessions.length}
                </span>
              )}
            </button>
          </div>
        </div>

        {/* Bac blanc du jour : rendez-vous quotidien, au-dessus de la photo */}
        {bacBlanc && <BacBlancCarte userId={userId} chapitres={bacBlanc.chapitres} filiere={bacBlanc.filiere} />}

        {/* 2-Column Split Workspace Grid */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3 lg:gap-8">
          
          {/* Column 1: Config, Inputs & Actions (Left Side, 1/3 width) */}
          <div className="lg:col-span-1 space-y-6">
            
            <section className="surface p-4 sm:p-5 lg:sticky lg:top-20">

              {/* Mode : segmenté (« Ma copie » en maths uniquement) */}
              {copieAllowed(subjectLocked || groups.length > 0 ? subjectId : "math") && (
              <div className="mb-4 grid grid-cols-2 gap-1 rounded-[1.2rem] bg-ink/[0.05] p-1" role="tablist">
                
                {/* Mode Indices */}
                <button
                  type="button"
                  onClick={() => {
                    if (mode !== "correct") {
                      setMode("correct");
                      setGroups([]);
                      setError(null);
                    }
                  }}
                  role="tab"
                  aria-selected={mode === "correct"}
                  className={`press flex cursor-pointer items-center justify-center gap-2 rounded-[0.95rem] px-2 py-2.5 text-[13px] font-bold ${
                    mode === "correct"
                      ? "bg-white text-brand shadow-[0_2px_10px_-4px_rgba(27, 27, 31,0.25)]"
                      : "text-muted hover:text-ink"
                  }`}
                >
                  <Lightbulb size={18} weight={mode === "correct" ? "fill" : "regular"} />
                  {locale === "ar" ? "التصحيح" : "Correction"}
                </button>

                {/* Mode Explication */}
                <button
                  type="button"
                  onClick={() => {
                    if (mode !== "explain") {
                      setMode("explain");
                      setGroups([]);
                      setError(null);
                    }
                  }}
                  role="tab"
                  aria-selected={mode === "explain"}
                  className={`press flex cursor-pointer items-center justify-center gap-2 rounded-[0.95rem] px-2 py-2.5 text-[13px] font-bold ${
                    mode === "explain"
                      ? "bg-white text-amber-600 shadow-[0_2px_10px_-4px_rgba(27, 27, 31,0.25)]"
                      : "text-muted hover:text-ink"
                  }`}
                >
                  <Checks size={18} weight="bold" />
                  {locale === "ar" ? "ورقتي" : "Ma copie"}
                </button>
              </div>
              )}

              {/* Bêta : réponse guidée (discussion courte) au lieu de la correction complète */}
              {guidedBeta && (
                <button
                  type="button"
                  onClick={() => {
                    try {
                      window.sessionStorage.setItem(
                        "bacup:guide-prefill",
                        JSON.stringify({ exercise, subjectId }),
                      );
                    } catch {
                      /* stockage indisponible : l'élève recollera l'énoncé */
                    }
                    router.push("/guide");
                  }}
                  className="press mb-4 flex w-full cursor-pointer items-center justify-center gap-2 rounded-[1.2rem] border border-amber-300 bg-amber-50 px-3 py-2.5 text-[13px] font-bold text-amber-800"
                >
                  {locale === "ar" ? "الإجابة الموجهة (تجريبي)" : "Réponse guidée (bêta)"}
                </button>
              )}

              {/* Statement Input Box */}
              <div
                className={`rounded-[1.2rem] transition ${
                  dragOver ? "ring-4 ring-brand/20 ring-offset-2" : ""
                }`}
                data-drop-target="exercise"
              >
                <div className="relative">
                  <TextT size={18} weight="bold" className="pointer-events-none absolute top-4 start-4 text-muted/70" />
                  <textarea
                    value={exercise}
                    onChange={(e) => setExercise(e.target.value)}
                    rows={4}
                    aria-label={t.home.fieldExercise}
                    placeholder={locale === "ar" ? "نص التمرين…" : "Énoncé de l'exercice…"}
                    className="w-full resize-y rounded-[1.2rem] border-[1.5px] border-transparent bg-[#f6eee3] p-4 ps-11 text-[15px] leading-relaxed text-ink outline-none transition focus:border-brand/50 focus:bg-white focus:shadow-[0_0_0_5px_rgba(194, 65, 12,0.1)]"
                  />
                </div>

                {/* Plusieurs exercices : choisir celui à corriger */}
                {exercisesInText.length >= 2 ? (
                  <div className="mt-2 rounded-[1.2rem] border border-amber-300 bg-amber-50 p-3">
                    <p className="text-[13px] font-bold text-amber-900">
                      {locale === "ar"
                        ? `هذا النص يحتوي على ${exercisesInText.length} تمارين. اختر التمرين الذي تريد تصحيحه:`
                        : `Ce texte contient ${exercisesInText.length} exercices. Choisis celui à corriger :`}
                    </p>
                    <div className="mt-2 flex flex-col gap-1.5">
                      {exercisesInText.map((ex, i) => {
                        const n = detectSubQuestions(ex.text).length;
                        return (
                          <button
                            key={i}
                            type="button"
                            onClick={() => pickExercise(exercisesInText, ex)}
                            className="press flex w-full cursor-pointer items-center justify-between gap-2 rounded-[0.9rem] bg-white px-3 py-2 text-start text-[13px] font-semibold text-ink"
                          >
                            <span className="truncate">{ex.title}</span>
                            <span className="shrink-0 text-muted">
                              {locale === "ar"
                                ? `${n} ${n === 1 ? "سؤال" : "أسئلة"}`
                                : `${n} question${n > 1 ? "s" : ""}`}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                    <p className="mt-2 text-[12px] text-amber-900/80">
                      {locale === "ar"
                        ? `كل تمرين يُصحَّح ويُدفع وحده (${EXERCISE_PRICE_CREDITS} أرصدة للتمرين كاملاً).`
                        : `Chaque exercice se corrige et se paie à part (${EXERCISE_PRICE_CREDITS} crédits pour un exercice entier).`}
                    </p>
                    {mode === "correct" && (() => {
                      const price = allExercisesPrice(exercisesInText.map((ex) => detectSubQuestions(ex.text).length));
                      return (
                        <div className="mt-2.5 space-y-1.5">
                          <button
                            type="button"
                            onClick={() => askAllExercises(exercisesInText)}
                            disabled={loading || ocrLoading}
                            className="btn-brand w-full"
                          >
                            {loading && fanProgress ? (
                              <>
                                <Spinner />
                                <span>{fanProgress.label} ({fanProgress.current}/{fanProgress.total})</span>
                              </>
                            ) : (
                              <>
                                <Sparkle size={19} weight="fill" />
                                <span>
                                  {locale === "ar"
                                    ? `صحّح التمارين ${exercisesInText.length}`
                                    : `Corriger les ${exercisesInText.length} exercices`}
                                </span>
                              </>
                            )}
                          </button>
                          <p className="text-center text-[12px] font-semibold text-amber-900">
                            {locale === "ar"
                              ? `${price} أرصدة على الأكثر (أقل إذا كان تمرين مصححاً من قبل) · يتبقى لك ${credits}`
                              : `${price} crédits au plus (moins si un exercice est déjà corrigé) · il t'en reste ${credits}`}
                          </p>
                        </div>
                      );
                    })()}
                  </div>
                ) : photoExercises.length >= 2 && photoExercises.some((p) => p.text === exercise) ? (
                  <div className="mt-2 flex flex-wrap items-center gap-1.5 text-[12px] text-muted">
                    <span>{locale === "ar" ? "تمارين أخرى في الصورة:" : "Autres exercices de la photo :"}</span>
                    {photoExercises
                      .filter((p) => p.text !== exercise)
                      .map((p, i) => (
                        <Chip key={i} active={false} onClick={() => pickExercise(photoExercises, p)}>
                          {p.title}
                        </Chip>
                      ))}
                  </div>
                ) : null}

                {/* Photo buttons (énoncé) */}
                <div className="mt-2 grid grid-cols-2 gap-2">
                  <PhotoButton
                    variant="primary"
                    multiple
                    onChange={(file) => handleFile(file)}
                  >
                    <Images size={20} weight="duotone" />
                    {noEmoji(t.home.btnChoosePhotos)}
                  </PhotoButton>
                  <PhotoButton
                    variant="secondary"
                    capture
                    onChange={(file) => handleFile(file)}
                  >
                    <Camera size={20} weight="duotone" />
                    {noEmoji(t.home.btnTakePhoto)}
                  </PhotoButton>
                </div>
                <p className="mt-2 flex items-start gap-1.5 px-1 text-[11px] text-muted" title={noEmoji(t.home.tipIphone)}>
                  <Info size={14} weight="fill" className="mt-px shrink-0 text-muted/60" />
                  <span>
                  {maxOcrCalls === 0 ? (
                    <>{locale === "ar" ? "لا يوجد رصيد: صورة واحدة = 1 رصيد." : "Plus de crédits : 1 photo = 1 crédit."}</>
                  ) : (
                    <>{t.home.msgPendingPhotos.replace("{count}", String(remainingOcrCalls)).replace("{plural}", remainingOcrCalls > 1 ? "s" : "")}</>
                  )}
                  </span>
                </p>

                {pendingImages.length > 0 && (
                  <PendingImageList
                    previews={pendingImages}
                    loading={ocrLoading}
                    onRemove={(i) =>
                      setPendingImages((p) => p.filter((_, idx) => idx !== i))
                    }
                    onClearAll={() => setPendingImages([])}
                    onExtract={() => extractPendingOcr("exercise")}
                    label="énoncé"
                    locale={locale}
                  />
                )}

                {(imagePreviews.length > 0 || ocrLoading) && (
                  <div className="mt-2">
                    <ImagePreviewList
                      previews={imagePreviews}
                      ocrLoading={ocrLoading && pendingImages.length === 0}
                      ocrUsage={ocrUsage}
                      onClear={() => {
                        setImagePreviews([]);
                        setOcrUsage(null);
                      }}
                      label="énoncé"
                      locale={locale}
                    />
                  </div>
                )}
              </div>

              {/* Explain Mode Correction input */}
              {mode === "explain" && (
                <div
                  className={`animate-in mt-4 rounded-[1.2rem] border-t border-[var(--line)] pt-4 transition ${
                    dragOver ? "ring-4 ring-sun/30 ring-offset-2" : ""
                  }`}
                  data-drop-target="correction"
                >
                  <div className="relative">
                    <PencilSimple size={18} weight="bold" className="pointer-events-none absolute top-4 start-4 text-amber-500" />
                    <textarea
                      value={correction}
                      onChange={(e) => setCorrection(e.target.value)}
                      rows={4}
                      aria-label={t.home.fieldCorrection}
                      placeholder={locale === "ar" ? "محاولتك…" : "Ta copie…"}
                      className="w-full resize-y rounded-[1.2rem] border-[1.5px] border-transparent bg-sun/10 p-4 ps-11 text-[15px] leading-relaxed text-ink outline-none transition focus:border-sun focus:bg-white focus:shadow-[0_0_0_5px_rgba(255,181,71,0.18)]"
                    />
                  </div>

                  <div className="mt-2 grid grid-cols-2 gap-2">
                    <PhotoButton
                      variant="primary"
                      multiple
                      onChange={(file) => handleCorrectionFile(file)}
                    >
                      <Images size={20} weight="duotone" />
                      {locale === "ar" ? "صور" : "Photos"}
                    </PhotoButton>
                    <PhotoButton
                      variant="secondary"
                      capture
                      onChange={(file) => handleCorrectionFile(file)}
                    >
                      <Camera size={20} weight="duotone" />
                      {locale === "ar" ? "كاميرا" : "Caméra"}
                    </PhotoButton>
                  </div>

                  {pendingCorrectionImages.length > 0 && (
                    <PendingImageList
                      previews={pendingCorrectionImages}
                      loading={correctionOcrLoading}
                      onRemove={(i) =>
                        setPendingCorrectionImages((p) =>
                          p.filter((_, idx) => idx !== i),
                        )
                      }
                      onClearAll={() => setPendingCorrectionImages([])}
                      onExtract={() => extractPendingOcr("correction")}
                      label="correction"
                      locale={locale}
                    />
                  )}

                  {(correctionImagePreviews.length > 0 || correctionOcrLoading) && (
                    <div className="mt-2">
                      <ImagePreviewList
                        previews={correctionImagePreviews}
                        ocrLoading={
                          correctionOcrLoading && pendingCorrectionImages.length === 0
                        }
                        ocrUsage={correctionOcrUsage}
                        onClear={() => {
                          setCorrectionImagePreviews([]);
                          setCorrectionOcrUsage(null);
                        }}
                        label="correction"
                        locale={locale}
                      />
                    </div>
                  )}
                </div>
              )}


              {/* Focus Question Area */}
              {canSubmit && (
                <div className="animate-in mt-4 space-y-2.5 border-t border-[var(--line)] pt-4">
                  <span className="flex items-center gap-1.5 text-[13px] font-bold text-ink">
                    <Target size={17} weight="duotone" className="text-brand" />
                    {noEmoji(t.home.fieldFocus)}
                  </span>

                  {subQuestions.length > 0 && (
                    <div className="flex flex-wrap gap-1.5">
                      <Chip
                        active={!focusQuestion.trim()}
                        onClick={() => {
                          setTreatAll(true);
                          setFocusQuestion("");
                        }}
                        badge={
                          groups.find((g) => g.focusKey === FOCUS_KEY_ALL)?.hints
                            .length
                        }
                      >
                        {subQuestions.length === 1
                          ? t.home.focusSingle
                          : t.home.focusAll}
                      </Chip>
                      {subQuestions.map((q) => {
                        const label = locale === "ar" ? `السؤال ${q}` : `Question ${q}`;
                        const active = focusQuestion.trim() === label;
                        const groupHits = groups.find((g) => g.focusKey === label)
                          ?.hints.length;
                        return (
                          <Chip
                            key={q}
                            active={active}
                            onClick={() => {
                              if (active) {
                                setTreatAll(true);
                                setFocusQuestion("");
                              } else {
                                setTreatAll(false);
                                setFocusQuestion(label);
                              }
                            }}
                            badge={groupHits}
                          >
                            {q}
                          </Chip>
                        );
                      })}
                    </div>
                  )}

                  <input
                    type="text"
                    value={focusQuestion}
                    onChange={(e) => {
                      const v = e.target.value;
                      setFocusQuestion(v);
                      setTreatAll(!v.trim());
                    }}
                    placeholder={
                      subQuestions.length > 0
                        ? (locale === "ar" ? "أو اكتب تفصيلاً حراً" : "Ou tape une précision libre")
                        : t.home.focusPlaceholder
                    }
                    className="w-full rounded-[0.9rem] border-[1.5px] border-transparent bg-[#f6eee3] px-3.5 py-2.5 text-[13px] text-ink outline-none transition focus:border-brand/50 focus:bg-white"
                  />
                </div>
              )}

              {/* Action Buttons & Progression */}
              <div className="mt-4 space-y-2.5">

                {canSubmit && mode === "correct" && treatAll && subQuestions.length >= 2 ? (
                  exercisePaid ? (
                    <div className="pill !font-semibold bg-brand/10 text-brand">
                      <Coins size={14} weight="fill" />
                      {locale === "ar"
                        ? `التمرين مدفوع · يتبقى لك ${credits}`
                        : `Exercice déjà payé · il t'en reste ${credits}`}
                    </div>
                  ) : credits >= EXERCISE_PRICE_CREDITS ? (
                    <div className="pill !font-semibold bg-brand/10 text-brand">
                      <Coins size={14} weight="fill" />
                      {locale === "ar"
                        ? `${EXERCISE_PRICE_CREDITS} أرصدة للتمرين كاملاً، و${EXERCISE_REUSED_PRICE_CREDITS} إذا كان مصححاً من قبل · يتبقى لك ${credits}`
                        : `${EXERCISE_PRICE_CREDITS} crédits pour tout l'exercice, ${EXERCISE_REUSED_PRICE_CREDITS} s'il est déjà corrigé · il t'en reste ${credits}`}
                    </div>
                  ) : (
                    <Link href="/topup" className="press pill !font-semibold bg-rose/10 text-rose">
                      <Coins size={14} weight="fill" />
                      {locale === "ar"
                        ? `التمرين كاملاً = ${EXERCISE_PRICE_CREDITS} أرصدة (${EXERCISE_REUSED_PRICE_CREDITS} إذا كان مصححاً من قبل) · لديك ${credits} · اشحن`
                        : `Tout l'exercice = ${EXERCISE_PRICE_CREDITS} crédits (${EXERCISE_REUSED_PRICE_CREDITS} s'il est déjà corrigé) · il t'en reste ${credits} · Recharger`}
                    </Link>
                  )
                ) : canSubmit && (
                  credits > 0 ? (
                    <div className="pill !font-semibold bg-brand/10 text-brand">
                      <Coins size={14} weight="fill" />
                      {locale === "ar"
                        ? `1 رصيد · يتبقى لك ${credits}`
                        : `1 crédit · il t'en reste ${credits}`}
                    </div>
                  ) : (
                    <Link href="/topup" className="press pill !font-semibold bg-rose/10 text-rose">
                      <Coins size={14} weight="fill" />
                      {locale === "ar" ? "لا يوجد رصيد · اشحن" : "Plus de crédits · Recharger"}
                    </Link>
                  )
                )}

                {(() => {
                  const fanOutMode =
                    mode === "correct" && treatAll && subQuestions.length >= 2;
                  const explainMode = mode === "explain";
                  const correctionReady = correction.trim().length >= 3;
                  return (
                    <div className="flex flex-wrap items-stretch gap-2">
                      {explainMode ? (
                        <button
                          onClick={() => askHint(3)}
                          disabled={
                            loading ||
                            ocrLoading ||
                            correctionOcrLoading ||
                            !canSubmit ||
                            !correctionReady
                          }
                          className="press inline-flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-[1.1rem] bg-gradient-to-br from-amber-400 to-orange-500 px-4 py-3.5 text-[15px] font-bold text-white shadow-[0_10px_24px_-10px_rgba(255,140,40,0.8)] disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          {loading ? (
                            <><Spinner /> {locale === "ar" ? "جاري قراءة التصحيح..." : "Lecture..."}</>
                          ) : (
                            <>
                              <Checks size={20} weight="bold" />
                              <span>{noEmoji(t.home.btnExplainCorrection)}</span>
                            </>
                          )}
                        </button>
                      ) : fanOutMode ? (
                        <button
                          onClick={() => askAllQuestions()}
                          // Pas bloqué sans crédits : un corrigé vérifié d'annale reste gratuit,
                          // le serveur refuse seulement ce qu'il faudrait payer.
                          disabled={loading || ocrLoading || !canSubmit}
                          className="btn-brand flex-1"
                        >
                          {loading ? (
                            <>
                              <Spinner />
                              {fanProgress ? (
                                <span>{locale === "ar" ? "السؤال" : "Question"} {fanProgress.label} ({fanProgress.current}/{fanProgress.total})</span>
                              ) : (
                                <span>{t.common.loading}</span>
                              )}
                            </>
                          ) : (
                            <>
                              <Sparkle size={19} weight="fill" />
                              <span>{noEmoji(t.home.btnCorrectAll.replace("{count}", String(subQuestions.length)))}</span>
                            </>
                          )}
                        </button>
                      ) : (
                        <>
                          {mode === "correct" ? (
                            <button
                              onClick={() => askHint(4)}
                              disabled={loading || ocrLoading || hasSolution || !canSubmit}
                              className="btn-brand flex-1"
                            >
                              {loading ? (
                                <><Spinner /> {t.common.loading}</>
                              ) : (
                                <>
                                  <Sparkle size={19} weight="fill" />
                                  <span>{levelButtons[4]}</span>
                                </>
                              )}
                            </button>
                          ) : (
                            <button
                              onClick={() => askHint()}
                              disabled={loading || ocrLoading || !canAskMore || !canSubmit}
                              className="btn-brand flex-1"
                            >
                              {loading ? (
                                <><Spinner /> {t.common.loading}</>
                              ) : nextLevel ? (
                                <>
                                  {(() => { const L = LEVEL_ICON[nextLevel].Icon; return <L size={19} weight="fill" />; })()}
                                  <span>{levelButtons[nextLevel]}</span>
                                </>
                              ) : (
                                t.home.btnLevelCompleted
                              )}
                            </button>
                          )}
                        </>
                      )}

                      {(groups.length > 0 || exercise) && (
                        <button
                          onClick={fullReset}
                          disabled={loading}
                          title={locale === "ar" ? "جديد" : "Nouveau"}
                          aria-label={locale === "ar" ? "جديد" : "Nouveau"}
                          className="btn-soft !px-3.5 disabled:opacity-50"
                        >
                          <ArrowCounterClockwise size={20} weight="bold" />
                        </button>
                      )}
                    </div>
                  );
                })()}

                {/* Progression Bar */}
                {false && (
                  <div className="mt-3 flex items-center gap-2">
                    {([1, 2, 3] as const).map((lvl) => (
                      <div
                        key={lvl}
                        className={`h-1.5 flex-1 rounded-full transition-all ${
                          generatedLevels.has(lvl)
                            ? `bg-gradient-to-r ${levelLabels[lvl].color}`
                            : "bg-slate-100"
                        }`}
                      />
                    ))}
                  </div>
                )}

              </div>

              {subjectNote && (
                <p className="animate-in mt-4 flex items-start gap-2 rounded-2xl bg-sky-500/10 px-4 py-3 text-sm font-medium text-sky-800">
                  <Info size={18} weight="fill" className="mt-px shrink-0 text-sky-600" />
                  <span className="flex-1">{subjectNote}</span>
                </p>
              )}

              {error && (
                <div className="animate-in mt-4 flex items-start gap-2 rounded-2xl bg-rose/10 px-4 py-3 text-sm font-medium text-rose-700">
                  <WarningCircle size={18} weight="fill" className="mt-px shrink-0 text-rose" />
                  <span className="flex-1">{error}</span>
                  {noCredits && (
                    <Link href="/topup" className="btn-brand shrink-0 !rounded-full !px-4 !py-1.5 !text-xs">
                      <Coins size={14} weight="fill" />
                      {locale === "ar" ? "اشحن" : "Recharger"}
                    </Link>
                  )}
                </div>
              )}

            </section>

          </div>

          {/* Column 2: Resolution Space & Progressive Hints Rendering (Right Side, 2/3 width) */}
          <div className="lg:col-span-2 space-y-6">
            
            {/* Case A: Empty Workspace -> ShowGuided Visual Onboarding */}
            {/* En attendant la toute première réponse : la carte en lignes grises. */}
            {groups.length === 0 && loading && <AnswerSkeleton />}

            {groups.length === 0 && !loading && (
              <div className="surface flex flex-col items-center px-5 py-10 text-center sm:py-14">
                <span className="float-y bg-brand-grad flex h-20 w-20 items-center justify-center rounded-[1.6rem] text-white shadow-[0_20px_40px_-16px_rgba(194, 65, 12,0.8)]">
                  <Lightbulb size={40} weight="fill" />
                </span>
                <h2 className="font-display mt-6 text-2xl font-extrabold text-ink">
                  {locale === "ar" ? "ابدأ في ٣ خطوات" : "3 gestes, c'est tout"}
                </h2>
                <ol className="mt-8 grid w-full max-w-xl grid-cols-3 gap-3">
                  {(
                    [
                      { Icon: BookBookmark, fr: "Chapitre", ar: "الدرس", tint: "bg-brand/10 text-brand" },
                      { Icon: Camera, fr: "Photo ou texte", ar: "صورة أو نص", tint: "bg-sky-500/10 text-sky-600" },
                      { Icon: Sparkle, fr: "Correction", ar: "التصحيح", tint: "bg-brand-2/15 text-green-700" },
                    ] as const
                  ).map(({ Icon: StepIcon, fr, ar, tint }, i) => (
                    <li key={fr} className="flex flex-col items-center gap-2.5">
                      <span className={`icon-tile relative h-16 w-16 !rounded-[1.3rem] ${tint}`}>
                        <StepIcon size={30} weight="duotone" />
                        <span className="absolute -top-1.5 -end-1.5 flex h-6 w-6 items-center justify-center rounded-full bg-ink text-[11px] font-bold text-white">
                          {i + 1}
                        </span>
                      </span>
                      <span className="text-[13px] font-semibold text-ink">{locale === "ar" ? ar : fr}</span>
                    </li>
                  ))}
                </ol>
                <p className="mt-8 flex items-center gap-1.5 text-xs text-muted">
                  <CheckCircle size={15} weight="fill" className="text-brand-2" />
                  {locale === "ar" ? "التصحيح الرسمي المُراجَع أولاً عندما يوجد" : "Corrigé officiel vérifié en priorité"}
                </p>
              </div>
            )}

            {/* Case B: Render Thread of Generated Corrections / Hints */}
            {groups.length > 0 && (
              <div className="space-y-6">
                
                {/* Matière détectée, et moyen de la corriger */}
                <div className="flex flex-wrap items-center gap-2 text-[13px] text-muted">
                  <span className="font-semibold text-ink">
                    {locale === "ar"
                      ? `صُحِّح في ${SUBJECT_NAME_AR[subjectId] ?? subjectId}.`
                      : `Corrigé en ${subjectId === "svt" ? "SVT" : (SUBJECT_NAME_FR[subjectId] ?? subjectId).toLowerCase()}.`}
                  </span>
                  <span>{locale === "ar" ? "ليست المادة الصحيحة؟" : "Ce n'est pas la bonne matière ?"}</span>
                  {APP_SUBJECTS.filter((x) => x.id !== subjectId).map((x) => (
                    <button
                      key={x.id}
                      type="button"
                      onClick={() => changeSubject(x.id)}
                      disabled={loading}
                      className="press cursor-pointer rounded-full border border-ink/10 px-3 py-1 font-bold text-brand hover:bg-brand/5 disabled:opacity-50"
                    >
                      {(locale === "ar" ? SUBJECT_NAME_AR : SUBJECT_NAME_FR)[x.id] ?? x.name}
                    </button>
                  ))}
                </div>

                {/* Hints Timeline */}
                <div className="space-y-6">
                  {groups.map((group, gi) => (
                    <article
                      key={group.focusKey}
                      ref={gi === groups.length - 1 ? lastGroupRef : null}
                      className="animate-in space-y-3"
                    >
                      <header className="flex items-center justify-between gap-2 px-1">
                        <h3
                          className={`font-display flex items-center gap-2 text-[15px] font-bold ${
                            group.focusKey === currentKey ? "text-ink" : "text-muted"
                          }`}
                        >
                          {group.focusKey === currentKey && (
                            <span className="relative flex h-2.5 w-2.5" aria-label="actif">
                              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-brand opacity-60" />
                              <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-brand" />
                            </span>
                          )}
                          {group.focusLabel}
                        </h3>
                        <button
                          onClick={() => removeGroup(group.focusKey)}
                          className="press flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-muted hover:bg-ink/5 hover:text-ink"
                          title={locale === "ar" ? "حذف هذا التصحيح" : "Supprimer cette correction"}
                          aria-label={locale === "ar" ? "حذف هذا التصحيح" : "Supprimer cette correction"}
                        >
                          <X size={16} weight="bold" />
                        </button>
                      </header>
                      
                      <div className="space-y-4">
                        {group.hints.map((h) => {
                          const isExplain = h.mode === "explain";
                          const { Icon: HintIcon, tint } = isExplain
                            ? { Icon: Checks, tint: "bg-sun/20 text-amber-600" }
                            : LEVEL_ICON[h.level];
                          const title = isExplain
                            ? (locale === "ar" ? "شرح وتصحيح محاولتك" : "Explication de ta correction")
                            : (locale === "ar"
                                ? (h.level === 4 ? levelLabels[4].title : `التلميح ${h.level} من 3 — ${levelLabels[h.level].title}`)
                                : (h.level === 4 ? levelLabels[4].title : `Indice ${h.level} sur 3 — ${levelLabels[h.level].title}`));
                          return (
                            <div
                              key={h.level}
                              className="surface animate-in overflow-hidden"
                            >
                              <div className="flex items-center justify-between gap-2 px-5 pt-5">
                                <div className="flex min-w-0 items-center gap-3">
                                  <span className={`icon-tile h-10 w-10 ${tint}`}>
                                    <HintIcon size={21} weight="fill" />
                                  </span>
                                  <span className="font-display truncate text-[15px] font-bold text-ink">
                                    {title}
                                  </span>
                                </div>
                                {h.cached ? (
                                  <span
                                    data-testid="hint-cached"
                                    title={
                                      locale === "ar"
                                        ? "سبق توليد هذا الجواب: لم يُستدعَ الذكاء الاصطناعي ولم يُخصم شيء."
                                        : "Réponse déjà générée : aucun appel à l'IA, rien n'a été débité."
                                    }
                                    className="pill shrink-0 bg-brand-2/15 !text-[11px] text-green-800"
                                  >
                                    <Recycle size={13} weight="bold" /> {locale === "ar" ? "مجاني" : "Gratuite"}
                                  </span>
                                ) : (
                                  h.usage && <UsageBadge usage={h.usage} variant="dark" credits={h.debitedCredits} />
                                )}
                              </div>
                              <div className="prose max-w-none px-5 py-5 text-[15px] leading-relaxed text-ink sm:px-6 sm:pb-6">
                                <MathText copie text={h.text} />
                                {h.similarExam && (
                                  <p className="pill not-prose mt-4 bg-brand/10 text-brand">
                                    <Lightbulb size={14} weight="fill" />
                                    <span>{locale === "ar" ? `مشابه لـ : ${h.similarExam}` : `Similaire à : ${h.similarExam}`}</span>
                                  </p>
                                )}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </article>
                  ))}
                  {loading && <AnswerSkeleton />}
                </div>

                {/* Session Cost Recap Box */}
                {totalCredits > 0 && (
                  <section className="surface p-5">
                    <div className="mb-2 flex items-center justify-between">
                      <h3 className="flex items-center gap-2 text-sm font-bold text-ink">
                        <Coins size={18} weight="duotone" className="text-brand" />
                        {locale === "ar" ? "الرصيد المستعمل" : "Crédits utilisés"}
                      </h3>
                      <div className="font-display text-lg font-extrabold tabular-nums text-brand">
                        {creditLabel(totalCredits, locale)}
                      </div>
                    </div>
                    <ul className="divide-y divide-[var(--line)] text-xs text-muted">
                      {ocrUsage && (
                        <UsageRow label={locale === "ar" ? "قراءة الصورة" : "Lecture photo"} usage={ocrUsage} />
                      )}
                      {groups.map((g) =>
                        g.hints.map((h) =>
                          h.usage ? (
                            <UsageRow
                              key={`${g.focusKey}-${h.level}`}
                              label={`${g.focusLabel} — ${levelLabels[h.level].title}`}
                              usage={h.usage}
                              credits={hintCredits(h)}
                            />
                          ) : null,
                        ),
                      )}
                    </ul>
                  </section>
                )}

              </div>
            )}

          </div>

        </div>

        <footer className="mt-14 flex items-center justify-center gap-2 pb-6 text-xs text-muted">
          <Images size={15} weight="duotone" />
          {locale === "ar" ? "اسحب أو الصق صورة في أي مكان" : "Glisse ou colle une photo n'importe où"}
        </footer>

      </main>
    </div>
  );
}

/* ---------- Sub-components ---------- */

function ModeTab({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      style={{ touchAction: "manipulation" }}
      className={`min-h-[44px] flex-1 rounded-xl px-3 py-2 text-xs font-semibold transition sm:text-sm ${
        active
          ? "bg-white text-slate-900 shadow-sm ring-1 ring-slate-200"
          : "text-slate-500 active:bg-slate-200 hover:text-slate-900"
      }`}
    >
      {children}
    </button>
  );
}

function Chip({
  active,
  onClick,
  badge,
  children,
}: {
  active: boolean;
  onClick: () => void;
  badge?: number;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`press inline-flex min-h-9 cursor-pointer items-center gap-1 rounded-full px-3.5 py-1.5 text-[13px] font-semibold ${
        active
          ? "bg-ink text-white shadow-[0_6px_14px_-6px_rgba(27, 27, 31,0.6)]"
          : "bg-[#f6eee3] text-ink hover:bg-ink/10"
      }`}
    >
      {children}
      {badge !== undefined && badge > 0 && (
        <span
          className={`inline-flex h-4 min-w-[16px] items-center justify-center rounded-full px-1 text-[9px] font-bold mx-0.5 ${
            active ? "bg-white/25 text-white" : "bg-brand-2 text-white"
          }`}
          title={`${badge} correction${badge > 1 ? "s" : ""} disponible${badge > 1 ? "s" : ""}`}
        >
          {badge}
        </span>
      )}
    </button>
  );
}

function PhotoButton({
  variant,
  capture,
  multiple = false,
  onChange,
  children,
}: {
  variant: "primary" | "secondary";
  capture?: boolean;
  multiple?: boolean;
  onChange: (file: File) => Promise<void> | void;
  children: React.ReactNode;
}) {
  const cls =
    variant === "primary"
      ? "bg-brand/10 text-brand hover:bg-brand/15"
      : "bg-ink/[0.05] text-ink hover:bg-ink/10";
  return (
    <label
      style={{ touchAction: "manipulation", WebkitTapHighlightColor: "transparent" }}
      className={`press relative inline-flex min-h-[52px] flex-1 cursor-pointer items-center justify-center gap-2 rounded-[1.1rem] px-3 py-3 text-[13px] font-bold ${cls}`}
    >
      <span className="pointer-events-none flex items-center gap-2 truncate">{children}</span>
      <input
        type="file"
        accept="image/*"
        multiple={multiple && !capture}
        {...(capture ? { capture: "environment" } : {})}
        className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
        onChange={async (e) => {
          const files = Array.from(e.target.files ?? []);
          e.target.value = "";
          for (const f of files) await onChange(f);
        }}
      />
    </label>
  );
}

function PendingImageList({
  previews,
  loading,
  onRemove,
  onClearAll,
  onExtract,
  label,
  locale,
}: {
  previews: string[];
  loading: boolean;
  onRemove: (index: number) => void;
  onClearAll: () => void;
  onExtract: () => void;
  label: string;
  locale: string;
}) {
  const count = previews.length;
  if (count === 0) return null;
  const costSummary = creditLabel(count, locale);
  return (
    <div className="animate-in mt-3 space-y-2.5 rounded-[1.2rem] bg-sun/10 p-3">
      <div className="flex items-center justify-between gap-2">
        <span className="flex items-center gap-1.5 text-[12px] font-bold text-amber-700">
          <Images size={16} weight="fill" />
          {count}
        </span>
        <button
          type="button"
          onClick={onClearAll}
          disabled={loading}
          title={locale === "ar" ? "إزالة الكل" : "Tout retirer"}
          aria-label={locale === "ar" ? "إزالة الكل" : "Tout retirer"}
          className="press flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-muted hover:bg-white hover:text-rose disabled:opacity-50"
        >
          <Trash size={16} weight="bold" />
        </button>
      </div>
      <div className="flex gap-1.5 overflow-x-auto py-1">
        {previews.map((src, i) => (
          <div
            key={i}
            className="relative h-20 w-20 flex-shrink-0 overflow-hidden rounded-2xl bg-white shadow-[var(--shadow-soft)]"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={src}
              alt={`${label} ${i + 1}`}
              className="h-full w-full object-cover"
            />
            <button
              type="button"
              onClick={() => onRemove(i)}
              disabled={loading}
              aria-label={locale === "ar" ? `إزالة الصورة ${i + 1}` : `Retirer la photo ${i + 1}`}
              className="absolute top-1 end-1 flex h-6 w-6 cursor-pointer items-center justify-center rounded-full bg-ink/70 text-white backdrop-blur hover:bg-ink disabled:opacity-50"
            >
              <X size={12} weight="bold" />
            </button>
            <span className="absolute bottom-0.5 left-0.5 rounded bg-black/60 px-1 text-[10px] font-bold text-white">
              {i + 1}
            </span>
          </div>
        ))}
      </div>
      <button
        type="button"
        onClick={onExtract}
        disabled={loading}
        className="press inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-[1rem] bg-gradient-to-br from-amber-400 to-orange-500 px-4 py-3 text-sm font-bold text-white shadow-[0_10px_22px_-10px_rgba(255,140,40,0.8)] disabled:opacity-50"
      >
        {loading ? (
          <>
            <Spinner /> {locale === "ar" ? "جاري النسخ..." : "Transcription…"}
          </>
        ) : (
          <><TextT size={18} weight="bold" />{locale === "ar" ? `استخراج النص · ${costSummary}` : `Extraire le texte · ${costSummary}`}</>
        )}
      </button>
      <p className="px-1 text-[10px] text-amber-700/70">
        {locale === "ar"
          ? "صورة واحدة = 1 رصيد. يُعاد الرصيد إذا تعذرت قراءة الصورة."
          : "1 photo = 1 crédit, rendu si la photo est illisible."}
      </p>
    </div>
  );
}

function ImagePreviewList({
  previews,
  ocrLoading,
  ocrUsage,
  onClear,
  label,
  locale,
}: {
  previews: string[];
  ocrLoading: boolean;
  ocrUsage: Usage | null;
  onClear: () => void;
  label: string;
  locale: string;
}) {
  const count = previews.length;
  // Photo agrandie : l'élève garde sous les yeux la figure de son énoncé
  // pendant qu'il lit la correction (la transcription n'en donne qu'un texte).
  const [zoomed, setZoomed] = useState<number | null>(null);
  return (
    <div className="space-y-2">
      {count > 0 && (
        <div className="flex items-center justify-between gap-2">
          <div className="flex gap-1.5 overflow-x-auto py-1">
            {previews.map((src, i) => (
              <button
                type="button"
                key={i}
                onClick={() => setZoomed(i)}
                title={locale === "ar" ? "تكبير الصورة" : "Agrandir la photo"}
                aria-label={locale === "ar" ? `تكبير الصورة ${i + 1}` : `Agrandir la photo ${i + 1}`}
                className="press relative h-20 w-20 flex-shrink-0 cursor-zoom-in overflow-hidden rounded-2xl bg-white shadow-[var(--shadow-soft)]"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={src}
                  alt={`${label} ${i + 1}`}
                  className="h-full w-full object-cover"
                />
                <span className="absolute bottom-0.5 right-0.5 rounded bg-black/60 px-1 text-[10px] font-bold text-white">
                  {i + 1}
                </span>
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={onClear}
            title={locale === "ar" ? "إزالة الكل" : "Retirer tout"}
            aria-label={locale === "ar" ? "إزالة الكل" : "Retirer tout"}
            className="press flex h-9 w-9 flex-shrink-0 cursor-pointer items-center justify-center rounded-full bg-white text-muted shadow-[var(--shadow-soft)] hover:text-rose"
          >
            <Trash size={16} weight="bold" />
          </button>
        </div>
      )}
      {zoomed !== null && previews[zoomed] && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setZoomed(null)}
          className="fixed inset-0 z-50 flex cursor-zoom-out items-center justify-center bg-black/80 p-3"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={previews[zoomed]}
            alt={`${label} ${zoomed + 1}`}
            className="max-h-full max-w-full rounded-xl object-contain"
          />
        </div>
      )}
      {ocrLoading && (
        <div className="flex items-center gap-2 rounded-[1rem] bg-brand/10 p-3 text-sm font-semibold text-brand">
          <Spinner /> {locale === "ar" ? "جاري القراءة..." : "Lecture en cours..."}
        </div>
      )}
      {!ocrLoading && ocrUsage && count > 0 && (
        <div className="flex items-center justify-between gap-2 rounded-[1rem] bg-brand-2/10 px-3 py-2 text-xs text-green-800">
          <span className="flex items-center gap-1.5 font-bold">
            <CheckCircle size={16} weight="fill" />
            {count}
          </span>
          <UsageBadge usage={ocrUsage} variant="dark" credits={count} />
        </div>
      )}
    </div>
  );
}

/** Carte de réponse en attente : l'élève voit où la réponse va arriver. */
function AnswerSkeleton() {
  return (
    <div className="surface overflow-hidden" aria-busy="true" aria-live="polite">
      <div className="flex items-center gap-3 border-b border-[var(--line)] px-5 py-4">
        <span className="h-9 w-9 animate-pulse rounded-xl bg-slate-100" />
        <span className="h-3.5 w-40 animate-pulse rounded bg-slate-100" />
      </div>
      <div className="px-5 py-5 sm:px-6">
        <MathSkeleton lines={4} />
      </div>
    </div>
  );
}

function Spinner() {
  return (
    <span
      className="spinner inline-block h-4 w-4 rounded-full border-2 border-current border-r-transparent"
      aria-hidden
    />
  );
}

function UsageBadge({
  usage,
  variant,
  credits,
}: {
  usage: Usage;
  variant: "light" | "dark";
  credits?: number;
}) {
  const { locale } = useTranslation();
  const n = credits ?? creditsFor(usage);
  if (n === 0) return null;
  const cls =
    variant === "light"
      ? "bg-white/25 text-white ring-white/40"
      : "bg-brand/10 text-brand ring-transparent";
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold ring-1 ring-inset ${cls}`}
    >
      <Coins size={12} weight="fill" /> {creditLabel(n, locale)}
    </span>
  );
}

function UsageRow({ label, usage, credits }: { label: string; usage: Usage; credits?: number }) {
  const { locale } = useTranslation();
  return (
    <li className="flex items-center justify-between gap-3 py-2">
      <span className="truncate text-ink">{label}</span>
      <span className="min-w-[80px] text-end text-[12px] font-bold text-brand">
        {creditLabel(credits ?? creditsFor(usage), locale)}
      </span>
    </li>
  );
}

function readAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

/**
 * Lit la photo et la réduit à 1600 px de côté max (JPEG 0,85) : lisible pour
 * l'OCR, plus légère à envoyer, et coût IA borné. Repli sur l'original si le
 * navigateur ne sait pas décoder le format (HEIC…).
 */
async function fileToDataUrl(file: File, maxSide = 1600): Promise<string> {
  const original = await readAsDataUrl(file);
  try {
    const img = new Image();
    img.src = original;
    await img.decode();
    const scale = Math.min(1, maxSide / Math.max(img.naturalWidth, img.naturalHeight));
    if (scale === 1 && file.size < 1_500_000) return original;
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(img.naturalWidth * scale);
    canvas.height = Math.round(img.naturalHeight * scale);
    const ctx = canvas.getContext("2d");
    if (!ctx) return original;
    ctx.fillStyle = "#fff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL("image/jpeg", 0.85);
  } catch {
    return original;
  }
}
