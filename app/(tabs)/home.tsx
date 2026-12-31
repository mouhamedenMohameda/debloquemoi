import * as ImagePicker from "expo-image-picker";
import { LinearGradient } from "expo-linear-gradient";
import { useFocusEffect, useRouter } from "expo-router";
import {
  ArrowCounterClockwise,
  BookBookmark,
  BookOpen,
  Camera,
  CheckCircle,
  Checks,
  ClockCounterClockwise,
  Coins,
  Eye,
  Images,
  Info,
  Lightbulb,
  MagnifyingGlass,
  PencilSimple,
  Recycle,
  Sparkle,
  Target,
  TextT,
  Trash,
  WarningCircle,
  X,
} from "phosphor-react-native";
import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { ActivityIndicator, AppState, Image, Modal, Platform, Pressable, ScrollView, View, type ScrollViewInstance } from "react-native";

import { BacBlancCarte } from "@/components/bacBlanc/BacBlancCarte";
import { FurtherReading } from "@/components/FurtherReading";
import { HistoryDrawer, noEmoji } from "@/components/HistoryDrawer";
import { MathMarkdown } from "@/components/MathMarkdown";
import { NoCreditsHelp } from "@/components/NoCreditsHelp";
import { TabScreen } from "@/components/TabScreen";
import { BrandButton, BrandGradient, Surface, Text, TextInput, type PhosphorIcon } from "@/components/ui";
import { api, ApiError } from "@/lib/api";
import { takePending } from "@/lib/exerciseStore";
import {
  createHistorySync,
  FOCUS_KEY_ALL,
  makeSessionId,
  type AppMode,
  type CorrectionGroup,
  type Hint,
  type HintLevel,
  type SavedSession,
  type Usage,
} from "@/lib/history";
import { useTranslation } from "@/lib/i18n";
import { appendPhotoText, photoStartsNewExercise, photosAllowed } from "@/lib/newExercise";
import { detectSubQuestions, splitExercises, type StatementExercise } from "@/lib/subQuestions";
import { EXERCISE_PRICE_CREDITS, EXERCISE_REUSED_PRICE_CREDITS, loadExercisePass, saveExercisePass } from "@/lib/exercisePass";
import { APP_SUBJECTS, copieAllowed, getSubject } from "@/lib/subjects";
import { colors, shadowSoft } from "@/lib/theme";
import { noCreditsMessage, useCanBuyCredits } from "@/lib/storePolicy";
import { photoDataUrl } from "@/lib/photo";
import { useEstInvite, useFiliere } from "@/lib/invite";
import { useSession } from "@/lib/useSession";


// Libellés courts : trois onglets doivent tenir sur la largeur d'un téléphone.
const SUBJECT_SHORT_FR: Record<string, string> = { math: "Maths", physique: "Physique", chimie: "Chimie", svt: "Sciences naturelles" };
const SUBJECT_SHORT_AR: Record<string, string> = { math: "رياضيات", physique: "فيزياء", chimie: "كيمياء", svt: "علوم طبيعية" };

const LEVEL_ICON: Record<HintLevel, { Icon: PhosphorIcon; bg: string; fg: string }> = {
  1: { Icon: Lightbulb, bg: "rgba(255,210,63,0.2)", fg: "#d97706" },
  2: { Icon: MagnifyingGlass, bg: "rgba(14,165,233,0.1)", fg: "#0284c7" },
  3: { Icon: PencilSimple, bg: "rgba(194,65,12,0.1)", fg: colors.brand },
  4: { Icon: BookOpen, bg: "rgba(21,127,59,0.15)", fg: "#15803d" },
};

type HintResponse = {
  hint: string;
  level: HintLevel;
  usage?: Usage;
  mode?: AppMode;
  similar_exam?: string | null;
  cached?: boolean;
  credits?: number;
  debited_credits?: number;
  exercise_pass?: string | null;
  /** Matière réellement utilisée par le serveur (physique ↔ chimie corrigé). */
  subject_id?: string;
  subject_switched?: boolean;
  /** Vrai quand la matière a été détectée d'après l'exercice (subjectId "auto"). */
  subject_auto?: boolean;
};

type OcrResponse = { text: string; usage?: Usage; credits?: number };

/** Une réponse IA réellement générée coûte 1 crédit (cache et corrigé vérifié : 0). */
/** Crédits réellement débités pour une réponse (le serveur le dit ; sinon l'ancienne règle). */
function hintCredits(h: { usage?: Usage; debitedCredits?: number }): number {
  return typeof h.debitedCredits === "number" ? h.debitedCredits : creditsFor(h.usage);
}

function creditsFor(usage: Usage | null | undefined): number {
  return usage && usage.total > 0 ? 1 : 0;
}

function creditLabel(n: number, ar: boolean): string {
  if (ar) return `${n} رصيد`;
  return `${n} crédit${n > 1 ? "s" : ""}`;
}

function errorInfo(e: unknown, fallback: string, canBuy: boolean): { message: string; noCredits: boolean; credits?: number } {
  if (e instanceof ApiError) {
    const body = (e.body ?? {}) as { code?: string; credits?: number };
    const noCredits = body.code === "no_credits";
    // Sans recharge dans l'appli (élève, ou iPhone) : pas de « Recharge pour continuer » venant du serveur.
    const message = noCredits && !canBuy ? noCreditsMessage(/[\u0600-\u06FF]/.test(e.message)) : e.message;
    return { message, noCredits, credits: body.credits };
  }
  return { message: e instanceof Error ? e.message : fallback, noCredits: false };
}

/** Accueil : même parcours que la page d'accueil du site (HomeClient.tsx). */
export default function Home() {
  const router = useRouter();
  const { t, locale } = useTranslation();
  const ar = locale === "ar";
  const { user, setCredits } = useSession();
  const { invite, exiger } = useEstInvite();
  const { filiere } = useFiliere();
  const CAN_BUY_CREDITS = useCanBuyCredits();
  const credits = user?.dm_credits ?? 0;
  const historyUser = user?.email ?? null;
  const historySync = useMemo(() => (historyUser ? createHistorySync(historyUser) : null), [historyUser]);
  const scrollRef = useRef<ScrollViewInstance>(null);

  const levelTitles: Record<HintLevel, string> = {
    1: ar ? "الفكرة العامة" : "Idée générale",
    2: ar ? "الخطوة التالية" : "Étape suivante",
    3: ar ? "بداية الحساب" : "Calcul amorcé",
    4: ar ? "التصحيح الكامل" : "Correction complète",
  };

  const [noCredits, setNoCredits] = useState(false);
  const [subjectId, setSubjectId] = useState(APP_SUBJECTS[0].id);
  const [subjectNote, setSubjectNote] = useState<string | null>(null);
  const SUBJECT = getSubject(subjectId) ?? APP_SUBJECTS[0];
  const [chapterId, setChapterId] = useState(SUBJECT.chapters[0].id);
  const [mode, setMode] = useState<AppMode>("correct");
  // Une seule entrée « Corriger mon exercice » : la matière est détectée par le
  // serveur (subjectId "auto"). L'élève ne la choisit que pour corriger une
  // détection fausse (« Ce n'est pas la bonne matière ? ») : elle reste alors
  // verrouillée jusqu'au prochain exercice.
  const [subjectLocked, setSubjectLocked] = useState(false);
  const subjectRequest = subjectLocked
    ? { subjectId: SUBJECT.id, subjectLocked: true }
    : { subjectId: "auto", subjectLocked: false };
  const [exercise, setExercise] = useState("");
  // Énoncé effacé : le prochain exercice repart en détection automatique.
  useEffect(() => {
    if (!exercise.trim()) setSubjectLocked(false);
  }, [exercise]);
  const [exercisePreview, setExercisePreview] = useState(false);
  const [correction, setCorrection] = useState("");
  const [correctionPreview, setCorrectionPreview] = useState(false);
  const [focusQuestion, setFocusQuestion] = useState("");
  const [treatAll, setTreatAll] = useState(true);
  // Photos en attente (gratuites tant qu'on n'appuie pas sur « Extraire ») et photos déjà lues.
  const [pendingImages, setPendingImages] = useState<string[]>([]);
  const [imagePreviews, setImagePreviews] = useState<string[]>([]);
  const [ocrLoading, setOcrLoading] = useState(false);
  const [ocrUsage, setOcrUsage] = useState<Usage | null>(null);
  const [pendingCorrectionImages, setPendingCorrectionImages] = useState<string[]>([]);
  const [correctionImagePreviews, setCorrectionImagePreviews] = useState<string[]>([]);
  const [correctionOcrLoading, setCorrectionOcrLoading] = useState(false);
  const [correctionOcrUsage, setCorrectionOcrUsage] = useState<Usage | null>(null);
  // Historique
  const [savedSessions, setSavedSessions] = useState<SavedSession[]>([]);
  const [currentSessionId, setCurrentSessionId] = useState<string | null>(null);
  const [historyOpen, setHistoryOpen] = useState(false);
  const hydrated = useRef(false);
  // Corrections, rangées par question
  const [groups, setGroups] = useState<CorrectionGroup[]>([]);
  const [loading, setLoading] = useState(false);
  const [fanProgress, setFanProgress] = useState<{ current: number; total: number; label: string } | null>(null);
  const [error, setError] = useState<string | null>(null);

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
  // Exercice entier déjà payé (passe gardé sur le téléphone) ?
  const [exercisePaid, setExercisePaid] = useState(false);
  useEffect(() => {
    let live = true;
    void loadExercisePass(exercise).then((p) => {
      if (live) setExercisePaid(!!p);
    });
    return () => {
      live = false;
    };
  }, [exercise]);

  const { key: currentKey, label: currentLabel } = useMemo(() => {
    const fq = focusQuestion.trim();
    if (fq) return { key: fq, label: fq };
    const label = ar ? "هذا التمرين" : subQuestions.length >= 2 ? "Tout l'exercice" : "Cet exercice";
    return { key: FOCUS_KEY_ALL, label };
  }, [focusQuestion, subQuestions.length, ar]);

  const currentHints = useMemo(() => groups.find((g) => g.focusKey === currentKey)?.hints ?? [], [groups, currentKey]);
  const generatedLevels = useMemo(() => new Set(currentHints.map((h) => h.level)), [currentHints]);
  const hasSolution = generatedLevels.has(4);
  const canSubmit = exercise.trim().length >= 1 && exercisesInText.length < 2;

  const allHints = useMemo(() => groups.flatMap((g) => g.hints), [groups]);
  const totalCredits =
    (ocrUsage ? imagePreviews.length : 0) +
    (correctionOcrUsage ? correctionImagePreviews.length : 0) +
    allHints.reduce((sum, h) => sum + hintCredits(h), 0);

  const pendingCount = pendingImages.length + pendingCorrectionImages.length;
  const remainingOcrCalls = Math.max(0, credits - pendingCount);

  function fullReset() {
    setSubjectLocked(false);
    setSubjectNote(null);
    setGroups([]);
    setError(null);
    setNoCredits(false);
    setExercise("");
    setPhotoExercises([]);
    setExercisePreview(false);
    setCorrection("");
    setCorrectionPreview(false);
    setFocusQuestion("");
    setTreatAll(true);
    setPendingImages([]);
    setImagePreviews([]);
    setOcrUsage(null);
    setPendingCorrectionImages([]);
    setCorrectionImagePreviews([]);
    setCorrectionOcrUsage(null);
    setCurrentSessionId(null);
  }

  // === Historique : chargement, puis sauvegarde dès qu'une correction existe ===
  // Copie du téléphone tout de suite, puis la liste du compte (partagée avec le
  // site). La première fois, l'historique du téléphone est versé au compte.
  useEffect(() => {
    hydrated.current = false;
    if (!historySync) return;
    let alive = true;
    void (async () => {
      const cached = await historySync.readCache();
      if (!alive) return;
      setSavedSessions(cached);
      hydrated.current = true;
      const fromServer = await historySync.refresh();
      if (alive && fromServer) setSavedSessions(fromServer);
    })();
    return () => {
      alive = false;
      void historySync.flush();
    };
  }, [historySync]);

  const refreshHistory = useCallback(async () => {
    if (!historySync || !hydrated.current) return;
    // Appareil photo, galerie, tiroir rouvert : pas deux vérifications en 20 secondes.
    const fromServer = await historySync.refresh(20_000);
    if (fromServer) setSavedSessions(fromServer);
  }, [historySync]);

  // Retour dans l'appli (après avoir travaillé sur le PC) : on relit le compte ;
  // en quittant l'appli, ce qui attend encore part tout de suite.
  useEffect(() => {
    const sub = AppState.addEventListener("change", (state) => {
      if (state === "active") void refreshHistory();
      else if (state === "background") void historySync?.flush();
    });
    return () => sub.remove();
  }, [refreshHistory, historySync]);

  useEffect(() => {
    if (historyOpen) void refreshHistory();
  }, [historyOpen, refreshHistory]);

  useEffect(() => {
    if (!hydrated.current || groups.length === 0) return;
    const now = Date.now();
    const id = currentSessionId ?? makeSessionId();
    if (!currentSessionId) setCurrentSessionId(id);
    setSavedSessions((prev) => {
      const partial = {
        mode,
        subjectId: SUBJECT.id,
        chapterId,
        exercise,
        correction: correction || undefined,
        focusQuestion,
        treatAll,
        groups,
        updatedAt: now,
      };
      const idx = prev.findIndex((s) => s.id === id);
      if (idx === -1) return [{ id, createdAt: now, ...partial }, ...prev].slice(0, 50);
      const copy = [...prev];
      copy[idx] = { ...copy[idx], ...partial };
      return copy;
    });
  }, [groups, exercise, correction, focusQuestion, treatAll, mode, subjectId, chapterId, currentSessionId]);

  useEffect(() => {
    if (!hydrated.current || !historySync) return;
    void historySync.persist(savedSessions);
  }, [savedSessions, historySync]);

  function loadSession(s: SavedSession) {
    setCurrentSessionId(s.id);
    const sub = getSubject(s.subjectId) ?? APP_SUBJECTS[0];
    setSubjectId(sub.id);
    setSubjectLocked(false);
    setMode(copieAllowed(sub.id) ? s.mode : "correct");
    setChapterId(sub.chapters.some((c) => c.id === s.chapterId) ? s.chapterId : sub.chapters[0].id);
    setExercise(s.exercise);
    setExercisePreview(!!s.exercise.trim());
    setCorrection(s.correction ?? "");
    setCorrectionPreview(!!s.correction?.trim());
    setFocusQuestion(s.focusQuestion);
    setTreatAll(s.treatAll);
    setGroups(s.groups);
    setError(null);
    setNoCredits(false);
    setHistoryOpen(false);
    setPendingImages([]);
    setImagePreviews([]);
    setPendingCorrectionImages([]);
    setCorrectionImagePreviews([]);
    setOcrUsage(null);
    setCorrectionOcrUsage(null);
  }

  function removeSession(id: string) {
    // La suppression part au compte (donc sur le site aussi) via persist().
    setSavedSessions((prev) => prev.filter((s) => s.id !== id));
    if (currentSessionId === id) fullReset();
  }

  // Énoncé envoyé depuis « Mes annales » ou la banque d'exercices.
  useFocusEffect(
    useCallback(() => {
      const p = takePending();
      if (!p) return;
      setGroups([]);
      setError(null);
      setNoCredits(false);
      setCurrentSessionId(null);
      setFocusQuestion("");
      setTreatAll(true);
      setCorrection("");
      setMode("correct");
      const sub = p.subjectId ? APP_SUBJECTS.find((x) => x.id === p.subjectId) : undefined;
      if (sub) {
        setSubjectId(sub.id);
        setChapterId(sub.chapters[0].id);
      }
      setExercise(p.exercise);
      setExercisePreview(!!p.exercise.trim());
    }, []),
  );

  // === Photos ===
  async function pickImages(target: "exercise" | "correction", source: "camera" | "library") {
    // L'IA demande un compte (gratuit) : sans compte, l'appli propose de le créer.
    if (!exiger("ia")) return;
    setError(null);
    setNoCredits(false);
    // Photo d'énoncé après une correction : nouvel exercice (voir lib/newExercise.ts).
    const startsNew = photoStartsNewExercise(target, groups.length);
    const allowed = photosAllowed(credits, pendingCount, startsNew);
    if (allowed <= 0) {
      if (credits === 0) {
        setNoCredits(true);
        setError(ar ? "لم يبق لديك رصيد لقراءة الصور." : "Plus de crédits pour lire des photos.");
      } else {
        setError(
          ar
            ? `لديك ${pendingCount} صورة في الانتظار: 1 رصيد لكل صورة، ويتبقى لك ${credits}. استخرجها أولاً${CAN_BUY_CREDITS ? " أو اشحن" : ""}.`
            : `Tu as déjà ${pendingCount} photo${pendingCount > 1 ? "s" : ""} en attente : 1 crédit par photo, il t'en reste ${credits}. Extrais-les d'abord${CAN_BUY_CREDITS ? " ou recharge" : ""}.`,
        );
      }
      return;
    }
    if (Platform.OS !== "web") {
      const perm =
        source === "camera"
          ? await ImagePicker.requestCameraPermissionsAsync()
          : await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!perm.granted) {
        setError(
          source === "camera"
            ? ar ? "اسمح بالوصول إلى الكاميرا." : "Autorise l'accès à la caméra."
            : ar ? "اسمح بالوصول إلى الصور." : "Autorise l'accès à tes photos.",
        );
        return;
      }
    }
    const options: ImagePicker.ImagePickerOptions = { mediaTypes: ["images"], quality: 1 };
    const r =
      source === "camera"
        ? await ImagePicker.launchCameraAsync(options)
        : await ImagePicker.launchImageLibraryAsync({
            ...options,
            allowsMultipleSelection: true,
            selectionLimit: allowed,
          });
    if (r.canceled) return;
    const urls: string[] = [];
    // Une par une : plusieurs photos entières en mémoire feraient fermer l'appli.
    for (const a of r.assets.slice(0, allowed)) {
      const url = await photoDataUrl(a);
      if (url) urls.push(url);
    }
    if (urls.length === 0) {
      setError(ar ? "تعذّرت قراءة الصورة." : "Lecture de la photo impossible.");
      return;
    }
    if (startsNew) {
      // On vide l'ancien exercice seulement une fois la photo prise (pas si l'élève annule),
      // et on remonte pour qu'il voie la photo et le bouton « Extraire le texte ».
      fullReset();
      requestAnimationFrame(() => scrollRef.current?.scrollTo({ y: 0, animated: true }));
    }
    const setQueue = target === "correction" ? setPendingCorrectionImages : setPendingImages;
    setQueue((p) => [...p, ...urls]);
  }

  async function extractPendingOcr(target: "exercise" | "correction") {
    // L'IA demande un compte (gratuit) : sans compte, l'appli propose de le créer.
    if (!exiger("ia")) return;
    setError(null);
    setNoCredits(false);
    const pending = target === "correction" ? pendingCorrectionImages : pendingImages;
    if (pending.length === 0) return;
    const setQueue = target === "correction" ? setPendingCorrectionImages : setPendingImages;
    const setPrevs = target === "correction" ? setCorrectionImagePreviews : setImagePreviews;
    const setLoad = target === "correction" ? setCorrectionOcrLoading : setOcrLoading;
    const setUse = target === "correction" ? setCorrectionOcrUsage : setOcrUsage;
    const setText = target === "correction" ? setCorrection : setExercise;
    const setPreview = target === "correction" ? setCorrectionPreview : setExercisePreview;

    setLoad(true);
    try {
      for (const dataUrl of pending) {
        try {
          const data = await api.post<OcrResponse>("/api/ocr", { imageDataUrl: dataUrl });
          if (typeof data.credits === "number") setCredits(data.credits);
          setText((prev) => appendPhotoText(prev, data.text));
          setPreview(true);
          setPrevs((p) => [...p, dataUrl]);
          setQueue((p) => p.filter((u) => u !== dataUrl));
          if (data.usage) {
            const u = data.usage;
            setUse((prev) =>
              prev ? { ...u, prompt: prev.prompt + u.prompt, completion: prev.completion + u.completion, total: prev.total + u.total } : u,
            );
          }
        } catch (e) {
          const info = errorInfo(e, ar ? "خطأ في قراءة الصورة" : "Erreur OCR", CAN_BUY_CREDITS);
          if (info.noCredits) setNoCredits(true);
          if (typeof info.credits === "number") setCredits(info.credits);
          setError(info.message);
          break; // les photos restantes restent en attente
        }
      }
    } finally {
      setLoad(false);
    }
  }

  function scrollToEnd() {
    requestAnimationFrame(() => scrollRef.current?.scrollToEnd({ animated: true }));
  }

  // === Corrections ===
  /** Correction complète de chaque sous-question détectée, l'une après l'autre. */
  async function askAllQuestions() {
    // L'IA demande un compte (gratuit) : sans compte, l'appli propose de le créer.
    if (!exiger("ia")) return;
    const FAN_LEVEL = 4 as const;
    if (subQuestions.length === 0) return;
    // Prix fixe de l'exercice entier : payé à la première question, puis passe.
    let pass = await loadExercisePass(exercise);
    setLoading(true);
    setError(null);
    setNoCredits(false);
    for (let i = 0; i < subQuestions.length; i++) {
      const q = subQuestions[i];
      const focusLabel = ar ? `السؤال ${q}` : `Question ${q}`;
      setFanProgress({ current: i + 1, total: subQuestions.length, label: q });
      const existing = groups.find((g) => g.focusKey === focusLabel);
      if (existing?.hints.some((h) => h.level === FAN_LEVEL)) continue;
      try {
        const data = await api.post<HintResponse>("/api/hint", {
          exercise,
          ...subjectRequest,
          level: FAN_LEVEL,
          previousHints: [],
          focusQuestion: focusLabel,
          treatAll: false,
          wholeExercise: true,
          exercisePass: pass ?? undefined,
        });
        if (typeof data.credits === "number") setCredits(data.credits);
        adoptSubject(data);
        if (typeof data.exercise_pass === "string" && data.exercise_pass) {
          pass = data.exercise_pass;
          void saveExercisePass(exercise, data.exercise_pass);
          setExercisePaid(true);
        }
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
          if (idx === -1) return [...prev, { focusKey: focusLabel, focusLabel, hints: [newHint] }];
          const copy = [...prev];
          copy[idx] = {
            ...copy[idx],
            hints: [...copy[idx].hints.filter((h) => h.level !== FAN_LEVEL), newHint].sort((a, b) => a.level - b.level),
          };
          return copy;
        });
        scrollToEnd();
      } catch (e) {
        const info = errorInfo(e, ar ? "غير معروف" : "inconnue", CAN_BUY_CREDITS);
        if (info.noCredits) setNoCredits(true);
        setError(ar ? `خطأ في ${focusLabel} : ${info.message}` : `Erreur sur ${focusLabel} : ${info.message}`);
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
    // L'IA demande un compte (gratuit) : sans compte, l'appli propose de le créer.
    if (!exiger("ia")) return;
    if (parts.length < 2) return;
    setLoading(true);
    setError(null);
    setNoCredits(false);
    for (let i = 0; i < parts.length; i++) {
      const ex = parts[i];
      const key = `exo:${i}:${ex.title}`;
      if (groups.find((g) => g.focusKey === key)?.hints.some((h) => h.level === 4)) continue;
      setFanProgress({ current: i + 1, total: parts.length, label: ex.title });
      const whole = detectSubQuestions(ex.text).length >= 2;
      try {
        const pass = whole ? await loadExercisePass(ex.text) : null;
        const data = await api.post<HintResponse>("/api/hint", {
          exercise: ex.text,
          ...subjectRequest,
          level: 4,
          previousHints: [],
          treatAll: true,
          wholeExercise: whole,
          exercisePass: pass ?? undefined,
        });
        if (typeof data.credits === "number") setCredits(data.credits);
        adoptSubject(data);
        if (whole && typeof data.exercise_pass === "string" && data.exercise_pass) {
          void saveExercisePass(ex.text, data.exercise_pass);
        }
        const newHint: Hint = {
          level: 4,
          text: data.hint,
          usage: data.usage,
          similarExam: data.similar_exam ?? null,
          cached: data.cached === true,
          debitedCredits: typeof data.debited_credits === "number" ? data.debited_credits : undefined,
        };
        setGroups((prev) => [
          ...prev.filter((g) => g.focusKey !== key),
          { focusKey: key, focusLabel: ex.title, hints: [newHint] },
        ]);
        scrollToEnd();
      } catch (e) {
        const info = errorInfo(e, ar ? "غير معروف" : "inconnue", CAN_BUY_CREDITS);
        if (info.noCredits) setNoCredits(true);
        setError(ar ? `خطأ في ${ex.title} : ${info.message}` : `Erreur sur ${ex.title} : ${info.message}`);
        break;
      }
    }
    setFanProgress(null);
    setLoading(false);
  }

  async function askHint(level: HintLevel) {
    // L'IA demande un compte (gratuit) : sans compte, l'appli propose de le créer.
    if (!exiger("ia")) return;
    setLoading(true);
    setError(null);
    setNoCredits(false);
    try {
      const data = await api.post<HintResponse>("/api/hint", {
        exercise,
        ...subjectRequest,
        level,
        previousHints: currentHints.filter((h) => h.level < level).map((h) => h.text),
        focusQuestion: focusQuestion.trim() || undefined,
        treatAll,
        correction: mode === "explain" ? correction : undefined,
      });
      if (typeof data.credits === "number") setCredits(data.credits);
      adoptSubject(data);
      const newHint: Hint = {
        level,
        text: data.hint,
        usage: data.usage,
        mode,
        similarExam: data.similar_exam ?? null,
        cached: data.cached === true,
        debitedCredits: typeof data.debited_credits === "number" ? data.debited_credits : undefined,
      };
      setGroups((prev) => {
        const idx = prev.findIndex((g) => g.focusKey === currentKey);
        if (idx === -1) return [...prev, { focusKey: currentKey, focusLabel: currentLabel, hints: [newHint] }];
        const hints = [...prev[idx].hints.filter((h) => h.level !== level), newHint].sort((a, b) => a.level - b.level);
        const copy = [...prev];
        copy[idx] = { ...copy[idx], hints };
        return copy;
      });
      scrollToEnd();
    } catch (e) {
      const info = errorInfo(e, ar ? "خطأ غير معروف" : "Erreur inconnue", CAN_BUY_CREDITS);
      if (info.noCredits) setNoCredits(true);
      setError(info.message);
    } finally {
      setLoading(false);
    }
  }

  // Matière forcée par l'élève (« Ce n'est pas la bonne matière ? ») : la
  // correction affichée est retirée, il la relance dans la bonne matière.
  // « Ma copie » reste réservée aux maths.
  function switchSubject(id: string) {
    const sub = getSubject(id);
    if (!sub) return;
    setSubjectId(id);
    setChapterId(sub.chapters[0].id);
    setSubjectLocked(true);
    if (!copieAllowed(id)) setMode("correct");
    setGroups([]);
    setError(null);
    setNoCredits(false);
    const name = (ar ? SUBJECT_SHORT_AR : SUBJECT_SHORT_FR)[id] ?? sub.name;
    setSubjectNote(ar ? `المادة: ${name}. أعد طلب التصحيح.` : `Matière choisie : ${name}. Relance la correction.`);
  }

  // Le serveur a reconnu un exercice d'une autre matière (chimie envoyée sous
  // « Physique », ou l'inverse) : l'onglet suit, la correction reste affichée.
  function adoptSubject(data: HintResponse) {
    // Matière détectée : retenue pour l'affichage et l'historique, sans avis.
    if (data.subject_auto && typeof data.subject_id === "string") {
      const d = getSubject(data.subject_id);
      if (d && APP_SUBJECTS.some((x) => x.id === d.id)) {
        setSubjectId(d.id);
        setChapterId(d.chapters[0].id);
        if (!copieAllowed(d.id)) setMode("correct");
        setSubjectNote(null);
      }
      return;
    }
    if (!data.subject_switched || typeof data.subject_id !== "string") return;
    const sub = getSubject(data.subject_id);
    if (!sub || sub.id === subjectId) return;
    setSubjectId(sub.id);
    setChapterId(sub.chapters[0].id);
    if (!copieAllowed(sub.id)) setMode("correct");
    const name = sub.id === "chimie" ? (ar ? "الكيمياء" : "chimie") : ar ? "الفيزياء" : "physique";
    setSubjectNote(
      ar
        ? `هذا التمرين من مادة ${name}، فصُحِّح على هذا الأساس.`
        : `Cet exercice est un exercice de ${name} : il a été corrigé comme tel.`,
    );
  }

  function switchMode(next: AppMode) {
    if (mode === next) return;
    setMode(next);
    setGroups([]);
    setError(null);
    setNoCredits(false);
  }

  const busy = loading || ocrLoading || correctionOcrLoading;
  const fanOutMode = mode === "correct" && treatAll && subQuestions.length >= 2;
  const correctionReady = correction.trim().length >= 3;

  return (
    <TabScreen
      scrollRef={scrollRef}
      overlay={
        <>
          <HistoryDrawer
            visible={historyOpen}
            sessions={savedSessions}
            currentId={currentSessionId}
            onClose={() => setHistoryOpen(false)}
            onOpen={loadSession}
            onDelete={(id) => void removeSession(id)}
            onNew={() => {
              fullReset();
              setHistoryOpen(false);
            }}
          />
        </>
      }
    >
      {/* En-tête compact : titre + crédits + historique */}
      <View className="mb-6 flex-row items-start justify-between gap-4">
        <View className="min-w-0 flex-1">
          <Text className="text-[30px] font-extrabold leading-[33px] text-ink">{t.home.heroTitle}</Text>
          <Text className="mt-1.5 text-[15px] font-semibold text-brand">{t.home.heroSubtitle}</Text>
        </View>
        <View className="flex-row items-center gap-2">
          {/* Sans compte : pas de solde à montrer. */}
          {!invite ? (
            <Pressable
              onPress={() => (CAN_BUY_CREDITS ? router.navigate("/(tabs)/topup") : router.navigate("/(tabs)/profile"))}
              accessibilityLabel={ar ? "رصيدك" : "Tes crédits"}
              className="flex-row items-center gap-1.5 rounded-full px-3 py-1.5 active:scale-[0.96]"
              style={{ backgroundColor: credits > 0 ? "rgba(194,65,12,0.1)" : "rgba(180,35,24,0.1)" }}
            >
              <Coins size={15} weight="fill" color={credits > 0 ? colors.brand : colors.rose} />
              <Text className="text-[13px] font-bold" style={{ color: credits > 0 ? colors.brand : colors.rose, fontVariant: ["tabular-nums"] }}>
                {credits}
              </Text>
            </Pressable>
          ) : null}
          <Pressable
            onPress={() => setHistoryOpen(true)}
            accessibilityLabel={noEmoji(t.home.historyTitle)}
            className="h-11 w-11 items-center justify-center rounded-2xl bg-white active:scale-[0.96]"
            style={shadowSoft}
          >
            <ClockCounterClockwise size={22} weight="duotone" color={colors.ink} />
            {savedSessions.length > 0 ? (
              <View className="absolute -end-1.5 -top-1.5 overflow-hidden rounded-full" style={{ borderWidth: 2, borderColor: colors.background }}>
                <BrandGradient style={{ minWidth: 20, height: 20, paddingHorizontal: 4, alignItems: "center", justifyContent: "center" }}>
                  <Text className="text-[10px] font-bold text-white">{savedSessions.length}</Text>
                </BrandGradient>
              </View>
            ) : null}
          </Pressable>
        </View>
      </View>

      {/* Une correction est affichée : nouvelle photo bien visible en haut. */}
      {groups.length > 0 ? (
        <NewPhotoBar
          className="mb-5"
          disabled={busy}
          onCamera={() => void pickImages("exercise", "camera")}
          onLibrary={() => void pickImages("exercise", "library")}
        />
      ) : null}

      {/* Bac blanc du jour : cachée tant que la bêta n'est pas ouverte à ce compte. */}
      <BacBlancCarte />

      <Surface className="p-4">
        {/* Mode : segmenté (« Ma copie » en maths uniquement) */}
        {copieAllowed(subjectLocked || groups.length > 0 ? subjectId : "math") ? (
        <View className="mb-4 flex-row gap-1 rounded-[19px] p-1" style={{ backgroundColor: "rgba(27,27,31,0.05)" }}>
          <ModeTab active={mode === "correct"} onPress={() => switchMode("correct")}>
            <Lightbulb size={18} weight={mode === "correct" ? "fill" : "regular"} color={mode === "correct" ? colors.brand : colors.muted} />
            <Text className="text-[13px] font-bold" style={{ color: mode === "correct" ? colors.brand : colors.muted }}>
              {ar ? "التصحيح" : "Correction"}
            </Text>
          </ModeTab>
          <ModeTab active={mode === "explain"} onPress={() => switchMode("explain")}>
            <Checks size={18} weight="bold" color={mode === "explain" ? "#d97706" : colors.muted} />
            <Text className="text-[13px] font-bold" style={{ color: mode === "explain" ? "#d97706" : colors.muted }}>
              {ar ? "ورقتي" : "Ma copie"}
            </Text>
          </ModeTab>
        </View>
        ) : null}

        {/* Énoncé */}
        <TextArea
          value={exercise}
          onChange={setExercise}
          preview={exercisePreview}
          onPreview={setExercisePreview}
          icon={<TextT size={18} weight="bold" color="rgba(107,106,133,0.7)" />}
          placeholder={ar ? "نص التمرين…" : "Énoncé de l'exercice…"}
          label={noEmoji(t.home.fieldExercise)}
          tone="brand"
        />

        {/* Plusieurs exercices : choisir celui à corriger */}
        {exercisesInText.length >= 2 ? (
          <View className="mt-2 gap-1.5 rounded-[16px] border border-amber-300 bg-amber-50 p-3">
            <Text className="text-[13px] font-bold text-amber-900">
              {ar
                ? `هذا النص يحتوي على ${exercisesInText.length} تمارين. اختر التمرين الذي تريد تصحيحه:`
                : `Ce texte contient ${exercisesInText.length} exercices. Choisis celui à corriger :`}
            </Text>
            {exercisesInText.map((ex, i) => {
              const n = detectSubQuestions(ex.text).length;
              return (
                <Pressable
                  key={i}
                  onPress={() => pickExercise(exercisesInText, ex)}
                  className="min-h-11 flex-row items-center justify-between gap-2 rounded-[12px] bg-white px-3 py-2 active:scale-[0.98]"
                >
                  <Text numberOfLines={1} className="flex-1 text-[13px] font-semibold text-ink">{ex.title}</Text>
                  <Text className="text-[12px] text-muted">
                    {ar ? `${n} ${n === 1 ? "سؤال" : "أسئلة"}` : `${n} question${n > 1 ? "s" : ""}`}
                  </Text>
                </Pressable>
              );
            })}
            <Text className="text-[12px] text-amber-900">
              {ar
                ? `كل تمرين يُصحَّح ويُدفع وحده (${EXERCISE_PRICE_CREDITS} أرصدة للتمرين كاملاً).`
                : `Chaque exercice se corrige et se paie à part (${EXERCISE_PRICE_CREDITS} crédits pour un exercice entier).`}
            </Text>
            {mode === "correct" ? (
              <View className="mt-1 gap-1.5">
                {loading && fanProgress ? (
                  <LoadingButton label={`${fanProgress.label} (${fanProgress.current}/${fanProgress.total})`} />
                ) : (
                  <BrandButton
                    label={ar ? `صحّح التمارين ${exercisesInText.length}` : `Corriger les ${exercisesInText.length} exercices`}
                    onPress={() => void askAllExercises(exercisesInText)}
                    disabled={busy}
                    icon={<Sparkle size={19} weight="fill" color="#fff" />}
                  />
                )}
                <Text className="text-center text-[12px] font-semibold text-amber-900">
                  {(() => {
                    // Même règle que le site (allExercisesPrice) : prix d'un exercice
                    // entier par exercice, 1 crédit pour un exercice d'une question.
                    const price = exercisesInText.reduce(
                      (sum, ex) => sum + (detectSubQuestions(ex.text).length >= 2 ? EXERCISE_PRICE_CREDITS : 1),
                      0,
                    );
                    return ar
                      ? `${price} أرصدة على الأكثر (أقل إذا كان تمرين مصححاً من قبل) · يتبقى لك ${credits}`
                      : `${price} crédits au plus (moins si un exercice est déjà corrigé) · il t'en reste ${credits}`;
                  })()}
                </Text>
              </View>
            ) : null}
          </View>
        ) : photoExercises.length >= 2 && photoExercises.some((p) => p.text === exercise) ? (
          <View className="mt-2 flex-row flex-wrap items-center gap-1.5">
            <Text className="text-[12px] text-muted">{ar ? "تمارين أخرى في الصورة:" : "Autres exercices de la photo :"}</Text>
            {photoExercises
              .filter((p) => p.text !== exercise)
              .map((p, i) => (
                <Chip key={i} active={false} onPress={() => pickExercise(photoExercises, p)} label={p.title} />
              ))}
          </View>
        ) : null}

        <View className="mt-2 flex-row gap-2">
          <PhotoButton variant="primary" onPress={() => void pickImages("exercise", "library")}>
            <Images size={20} weight="duotone" color={colors.brand} />
            <Text numberOfLines={1} className="text-[13px] font-bold text-brand">{noEmoji(t.home.btnChoosePhotos)}</Text>
          </PhotoButton>
          <PhotoButton variant="secondary" onPress={() => void pickImages("exercise", "camera")}>
            <Camera size={20} weight="duotone" color={colors.ink} />
            <Text numberOfLines={1} className="text-[13px] font-bold text-ink">{noEmoji(t.home.btnTakePhoto)}</Text>
          </PhotoButton>
        </View>
        {invite ? (
          <Pressable onPress={() => exiger("ia")} className="mt-2 flex-row items-start gap-1.5 px-1" accessibilityRole="button">
            <Info size={14} weight="fill" color={colors.brand} />
            <Text className="flex-1 text-[11px] font-semibold text-brand">
              {ar ? "الذكاء الاصطناعي يتطلب حسابًا مجانيًا. اضغط لإنشائه." : "L'IA demande un compte gratuit. Touche ici pour le créer."}
            </Text>
          </Pressable>
        ) : credits === 0 && !CAN_BUY_CREDITS && !(error && noCredits) ? (
          <NoCreditsHelp className="mt-3" />
        ) : (
        <View className="mt-2 flex-row items-start gap-1.5 px-1">
          <Info size={14} weight="fill" color="rgba(107,106,133,0.6)" />
          <Text className="flex-1 text-[11px] text-muted">
            {credits === 0
              ? ar ? "لا يوجد رصيد: صورة واحدة = 1 رصيد." : "Plus de crédits : 1 photo = 1 crédit."
              : t.home.msgPendingPhotos
                  .replace("{count}", String(remainingOcrCalls))
                  .replace("{plural}", remainingOcrCalls > 1 ? "s" : "")}
          </Text>
        </View>
        )}

        <PendingImageList
          previews={pendingImages}
          loading={ocrLoading}
          onRemove={(i) => setPendingImages((p) => p.filter((_, idx) => idx !== i))}
          onClearAll={() => setPendingImages([])}
          onExtract={() => void extractPendingOcr("exercise")}
        />
        <ImagePreviewList
          previews={imagePreviews}
          ocrLoading={ocrLoading && pendingImages.length === 0}
          ocrUsage={ocrUsage}
          onClear={() => {
            setImagePreviews([]);
            setOcrUsage(null);
          }}
        />

        {/* Ma copie */}
        {mode === "explain" ? (
          <View className="mt-4 border-t border-line pt-4">
            <TextArea
              value={correction}
              onChange={setCorrection}
              preview={correctionPreview}
              onPreview={setCorrectionPreview}
              icon={<PencilSimple size={18} weight="bold" color="#f59e0b" />}
              placeholder={ar ? "محاولتك…" : "Ta copie…"}
              label={noEmoji(t.home.fieldCorrection)}
              tone="sun"
            />
            <View className="mt-2 flex-row gap-2">
              <PhotoButton variant="primary" onPress={() => void pickImages("correction", "library")}>
                <Images size={20} weight="duotone" color={colors.brand} />
                <Text className="text-[13px] font-bold text-brand">{ar ? "صور" : "Photos"}</Text>
              </PhotoButton>
              <PhotoButton variant="secondary" onPress={() => void pickImages("correction", "camera")}>
                <Camera size={20} weight="duotone" color={colors.ink} />
                <Text className="text-[13px] font-bold text-ink">{ar ? "كاميرا" : "Caméra"}</Text>
              </PhotoButton>
            </View>
            <PendingImageList
              previews={pendingCorrectionImages}
              loading={correctionOcrLoading}
              onRemove={(i) => setPendingCorrectionImages((p) => p.filter((_, idx) => idx !== i))}
              onClearAll={() => setPendingCorrectionImages([])}
              onExtract={() => void extractPendingOcr("correction")}
            />
            <ImagePreviewList
              previews={correctionImagePreviews}
              ocrLoading={correctionOcrLoading && pendingCorrectionImages.length === 0}
              ocrUsage={correctionOcrUsage}
              onClear={() => {
                setCorrectionImagePreviews([]);
                setCorrectionOcrUsage(null);
              }}
            />
          </View>
        ) : null}

        {/* Question ciblée */}
        {canSubmit ? (
          <View className="mt-4 gap-2.5 border-t border-line pt-4">
            <View className="flex-row items-center gap-1.5">
              <Target size={17} weight="duotone" color={colors.brand} />
              <Text className="text-[13px] font-bold text-ink">{noEmoji(t.home.fieldFocus)}</Text>
            </View>
            {subQuestions.length > 0 ? (
              <View className="flex-row flex-wrap gap-1.5">
                <Chip
                  active={!focusQuestion.trim()}
                  onPress={() => {
                    setTreatAll(true);
                    setFocusQuestion("");
                  }}
                  badge={groups.find((g) => g.focusKey === FOCUS_KEY_ALL)?.hints.length}
                  label={subQuestions.length === 1 ? t.home.focusSingle : t.home.focusAll}
                />
                {subQuestions.map((q) => {
                  const label = ar ? `السؤال ${q}` : `Question ${q}`;
                  const active = focusQuestion.trim() === label;
                  return (
                    <Chip
                      key={q}
                      active={active}
                      onPress={() => {
                        setTreatAll(active);
                        setFocusQuestion(active ? "" : label);
                      }}
                      badge={groups.find((g) => g.focusKey === label)?.hints.length}
                      label={q}
                    />
                  );
                })}
              </View>
            ) : null}
            <TextInput
              value={focusQuestion}
              onChangeText={(v) => {
                setFocusQuestion(v);
                setTreatAll(!v.trim());
              }}
              placeholder={
                subQuestions.length > 0 ? (ar ? "أو اكتب تفصيلاً حراً" : "Ou tape une précision libre") : t.home.focusPlaceholder
              }
              placeholderTextColor={colors.placeholder}
              className="rounded-[14px] px-3.5 py-2.5 text-[13px] text-ink"
              style={[{ backgroundColor: colors.field }, { outlineStyle: "none" } as object]}
            />
          </View>
        ) : null}

        {/* Actions */}
        <View className="mt-4 gap-2.5">
          {canSubmit && invite ? (
            // Sans compte : pas de prix ni de solde, l'IA demande un compte gratuit.
            <Pressable
              onPress={() => exiger("ia")}
              className="flex-row items-center gap-1.5 self-start rounded-full px-3 py-1.5 active:scale-[0.96]"
              style={{ backgroundColor: "rgba(194,65,12,0.1)" }}
            >
              <Coins size={14} weight="fill" color={colors.brand} />
              <Text className="text-xs font-semibold text-brand">{ar ? "حساب مجاني مطلوب للذكاء الاصطناعي" : "Compte gratuit demandé pour l'IA"}</Text>
            </Pressable>
          ) : canSubmit && fanOutMode ? (
            exercisePaid || credits >= EXERCISE_PRICE_CREDITS ? (
              <View className="flex-row items-center gap-1.5 self-start rounded-full px-3 py-1.5" style={{ backgroundColor: "rgba(194,65,12,0.1)" }}>
                <Coins size={14} weight="fill" color={colors.brand} />
                <Text className="text-xs font-semibold text-brand">
                  {exercisePaid
                    ? ar ? `التمرين مدفوع · يتبقى لك ${credits}` : `Exercice déjà payé · il t'en reste ${credits}`
                    : ar
                      ? `${EXERCISE_PRICE_CREDITS} أرصدة للتمرين كاملاً، و${EXERCISE_REUSED_PRICE_CREDITS} إذا كان مصححاً من قبل · يتبقى لك ${credits}`
                      : `${EXERCISE_PRICE_CREDITS} crédits pour tout l'exercice, ${EXERCISE_REUSED_PRICE_CREDITS} s'il est déjà corrigé · il t'en reste ${credits}`}
                </Text>
              </View>
            ) : CAN_BUY_CREDITS ? (
              <Pressable
                onPress={() => router.navigate("/(tabs)/topup")}
                className="flex-row items-center gap-1.5 self-start rounded-full px-3 py-1.5 active:scale-[0.96]"
                style={{ backgroundColor: "rgba(180,35,24,0.1)" }}
              >
                <Coins size={14} weight="fill" color={colors.rose} />
                <Text className="text-xs font-semibold text-rose">
                  {ar
                    ? `التمرين كاملاً = ${EXERCISE_PRICE_CREDITS} أرصدة (${EXERCISE_REUSED_PRICE_CREDITS} إذا كان مصححاً من قبل) · لديك ${credits} · اشحن`
                    : `Tout l'exercice = ${EXERCISE_PRICE_CREDITS} crédits (${EXERCISE_REUSED_PRICE_CREDITS} s'il est déjà corrigé) · il t'en reste ${credits} · Recharger`}
                </Text>
              </Pressable>
            ) : (
              <View className="flex-row items-center gap-1.5 self-start rounded-full px-3 py-1.5" style={{ backgroundColor: "rgba(180,35,24,0.1)" }}>
                <Coins size={14} weight="fill" color={colors.rose} />
                <Text className="text-xs font-semibold text-rose">
                  {ar
                    ? `التمرين كاملاً = ${EXERCISE_PRICE_CREDITS} أرصدة (${EXERCISE_REUSED_PRICE_CREDITS} إذا كان مصححاً من قبل) · لديك ${credits}`
                    : `Tout l'exercice = ${EXERCISE_PRICE_CREDITS} crédits (${EXERCISE_REUSED_PRICE_CREDITS} s'il est déjà corrigé) · il t'en reste ${credits}`}
                </Text>
              </View>
            )
          ) : canSubmit ? (
            credits > 0 ? (
              <View className="flex-row items-center gap-1.5 self-start rounded-full px-3 py-1.5" style={{ backgroundColor: "rgba(194,65,12,0.1)" }}>
                <Coins size={14} weight="fill" color={colors.brand} />
                <Text className="text-xs font-semibold text-brand">
                  {ar ? `1 رصيد · يتبقى لك ${credits}` : `1 crédit · il t'en reste ${credits}`}
                </Text>
              </View>
            ) : (
              CAN_BUY_CREDITS ? (
                <Pressable
                  onPress={() => router.navigate("/(tabs)/topup")}
                  className="flex-row items-center gap-1.5 self-start rounded-full px-3 py-1.5 active:scale-[0.96]"
                  style={{ backgroundColor: "rgba(180,35,24,0.1)" }}
                >
                  <Coins size={14} weight="fill" color={colors.rose} />
                  <Text className="text-xs font-semibold text-rose">{ar ? "لا يوجد رصيد · اشحن" : "Plus de crédits · Recharger"}</Text>
                </Pressable>
              ) : (
                <View className="flex-row items-center gap-1.5 self-start rounded-full px-3 py-1.5" style={{ backgroundColor: "rgba(180,35,24,0.1)" }}>
                  <Coins size={14} weight="fill" color={colors.rose} />
                  <Text className="text-xs font-semibold text-rose">{ar ? "لا يوجد رصيد" : "Plus de crédits"}</Text>
                </View>
              )
            )
          ) : null}

          <View className="flex-row items-stretch gap-2">
            <View className="flex-1">
              {mode === "explain" ? (
                <Pressable
                  onPress={() => void askHint(3)}
                  disabled={busy || !canSubmit || !correctionReady}
                  className="active:scale-[0.97]"
                  style={{ opacity: busy || !canSubmit || !correctionReady ? (loading ? 1 : 0.5) : 1 }}
                >
                  <LinearGradient
                    colors={["#fbbf24", "#f97316"]}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 1 }}
                    style={{ borderRadius: 18, paddingVertical: 14, paddingHorizontal: 16, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8 }}
                  >
                    {loading ? <ActivityIndicator color="#fff" /> : <Checks size={20} weight="bold" color="#fff" />}
                    <Text className="text-[15px] font-bold text-white">
                      {loading ? (ar ? "جاري قراءة التصحيح..." : "Lecture...") : noEmoji(t.home.btnExplainCorrection)}
                    </Text>
                  </LinearGradient>
                </Pressable>
              ) : fanOutMode ? (
                loading ? (
                  <LoadingButton
                    label={
                      fanProgress
                        ? `${ar ? "السؤال" : "Question"} ${fanProgress.label} (${fanProgress.current}/${fanProgress.total})`
                        : t.common.loading
                    }
                  />
                ) : (
                  <BrandButton
                    label={noEmoji(t.home.btnCorrectAll.replace("{count}", String(subQuestions.length)))}
                    onPress={() => void askAllQuestions()}
                    disabled={busy || !canSubmit}
                    icon={<Sparkle size={19} weight="fill" color="#fff" />}
                  />
                )
              ) : loading ? (
                <LoadingButton label={t.common.loading} />
              ) : (
                <BrandButton
                  label={ar ? "عرض التصحيح" : "Voir la correction"}
                  onPress={() => void askHint(4)}
                  disabled={busy || hasSolution || !canSubmit}
                  icon={<Sparkle size={19} weight="fill" color="#fff" />}
                />
              )}
            </View>
            {groups.length > 0 || exercise ? (
              <Pressable
                onPress={fullReset}
                disabled={loading}
                accessibilityLabel={ar ? "جديد" : "Nouveau"}
                className={`items-center justify-center rounded-[18px] border border-line bg-white px-3.5 active:scale-[0.97] ${loading ? "opacity-50" : ""}`}
                style={shadowSoft}
              >
                <ArrowCounterClockwise size={20} weight="bold" color={colors.ink} />
              </Pressable>
            ) : null}
          </View>
        </View>

        {subjectNote ? (
          <View className="mt-4 flex-row items-start gap-2 rounded-2xl px-4 py-3" style={{ backgroundColor: "rgba(14,165,233,0.1)" }}>
            <Info size={18} weight="fill" color="#0284c7" />
            <Text className="flex-1 text-sm font-medium" style={{ color: "#075985" }}>{subjectNote}</Text>
          </View>
        ) : null}

        {error && noCredits && !CAN_BUY_CREDITS ? (
          <NoCreditsHelp className="mt-4" />
        ) : error ? (
          <View className="mt-4 flex-row items-start gap-2 rounded-2xl px-4 py-3" style={{ backgroundColor: "rgba(180,35,24,0.1)" }}>
            <WarningCircle size={18} weight="fill" color={colors.rose} />
            <Text className="flex-1 text-sm font-medium" style={{ color: "#be123c" }}>{error}</Text>
            {noCredits && CAN_BUY_CREDITS ? (
              <Pressable onPress={() => router.navigate("/(tabs)/topup")} className="overflow-hidden rounded-full active:scale-[0.96]">
                <BrandGradient button style={{ flexDirection: "row", alignItems: "center", gap: 4, paddingHorizontal: 14, paddingVertical: 6 }}>
                  <Coins size={14} weight="fill" color="#fff" />
                  <Text className="text-xs font-bold text-white">{ar ? "اشحن" : "Recharger"}</Text>
                </BrandGradient>
              </Pressable>
            ) : null}
          </View>
        ) : null}
      </Surface>

      {/* Résultats */}
      {groups.length === 0 ? (
        <Surface className="mt-6 items-center px-5 py-10">
          <View style={{ shadowColor: colors.brand, shadowOpacity: 0.5, shadowRadius: 20, shadowOffset: { width: 0, height: 14 }, elevation: 8 }}>
            <BrandGradient style={{ width: 80, height: 80, borderRadius: 26, alignItems: "center", justifyContent: "center" }}>
              <Lightbulb size={40} weight="fill" color="#fff" />
            </BrandGradient>
          </View>
          <Text className="mt-6 text-center text-2xl font-extrabold text-ink">{ar ? "ابدأ في ٣ خطوات" : "3 gestes, c'est tout"}</Text>
          <View className="mt-8 w-full flex-row justify-between gap-3">
            {(
              [
                { Icon: BookBookmark, fr: "Chapitre", ar: "الدرس", bg: "rgba(194,65,12,0.1)", fg: colors.brand },
                { Icon: Camera, fr: "Photo ou texte", ar: "صورة أو نص", bg: "rgba(14,165,233,0.1)", fg: "#0284c7" },
                { Icon: Sparkle, fr: "Correction", ar: "التصحيح", bg: "rgba(21,127,59,0.15)", fg: "#15803d" },
              ] as const
            ).map(({ Icon: StepIcon, fr, ar: arLabel, bg, fg }, i) => (
              <View key={fr} className="flex-1 items-center gap-2.5">
                <View className="h-16 w-16 items-center justify-center rounded-[21px]" style={{ backgroundColor: bg }}>
                  <StepIcon size={30} weight="duotone" color={fg} />
                  <View className="absolute -end-1.5 -top-1.5 h-6 w-6 items-center justify-center rounded-full bg-ink">
                    <Text className="text-[11px] font-bold text-white">{i + 1}</Text>
                  </View>
                </View>
                <Text className="text-center text-[13px] font-semibold text-ink">{ar ? arLabel : fr}</Text>
              </View>
            ))}
          </View>
          <View className="mt-8 flex-row items-center gap-1.5">
            <CheckCircle size={15} weight="fill" color={colors.brand2} />
            <Text className="text-xs text-muted">
              {ar ? "التصحيح الرسمي المُراجَع أولاً عندما يوجد" : "Corrigé officiel vérifié en priorité"}
            </Text>
          </View>
        </Surface>
      ) : (
        <View className="mt-6 gap-6">
          {/* Matière détectée, et moyen de la corriger */}
          <View className="flex-row flex-wrap items-center gap-2">
            <Text className="text-[13px] font-semibold text-ink">
              {ar
                ? `صُحِّح في ${SUBJECT_SHORT_AR[SUBJECT.id] ?? SUBJECT.name}.`
                : `Corrigé en ${(SUBJECT_SHORT_FR[SUBJECT.id] ?? SUBJECT.name).toLowerCase()}.`}
            </Text>
            <Text className="text-[13px] text-muted">{ar ? "ليست المادة الصحيحة؟" : "Ce n'est pas la bonne matière ?"}</Text>
            {APP_SUBJECTS.filter((x) => x.id !== SUBJECT.id).map((x) => (
              <Pressable
                key={x.id}
                onPress={() => switchSubject(x.id)}
                disabled={busy}
                accessibilityRole="button"
                className={`rounded-full border border-line px-3 py-1 active:scale-[0.97] ${busy ? "opacity-50" : ""}`}
              >
                <Text className="text-[13px] font-bold" style={{ color: colors.brand }}>
                  {(ar ? SUBJECT_SHORT_AR : SUBJECT_SHORT_FR)[x.id] ?? x.name}
                </Text>
              </Pressable>
            ))}
          </View>
          {groups.map((group) => {
            const isCurrent = group.focusKey === currentKey;
            return (
              <View key={group.focusKey} className="gap-3">
                <View className="flex-row items-center justify-between gap-2 px-1">
                  <View className="flex-1 flex-row items-center gap-2">
                    {isCurrent ? <View className="h-2.5 w-2.5 rounded-full bg-brand" /> : null}
                    <Text className={`text-[15px] font-bold ${isCurrent ? "text-ink" : "text-muted"}`}>{group.focusLabel}</Text>
                  </View>
                  <Pressable
                    onPress={() => setGroups((prev) => prev.filter((g) => g.focusKey !== group.focusKey))}
                    accessibilityLabel={ar ? "حذف هذا التصحيح" : "Supprimer cette correction"}
                    className="h-8 w-8 items-center justify-center rounded-full active:bg-ink/5"
                  >
                    <X size={16} weight="bold" color={colors.muted} />
                  </Pressable>
                </View>
                {group.hints.map((h) => {
                  const isExplain = h.mode === "explain";
                  const icon = isExplain ? { Icon: Checks as PhosphorIcon, bg: "rgba(255,210,63,0.2)", fg: "#d97706" } : LEVEL_ICON[h.level];
                  const title = isExplain
                    ? ar ? "شرح وتصحيح محاولتك" : "Explication de ta correction"
                    : h.level === 4
                      ? levelTitles[4]
                      : ar
                        ? `التلميح ${h.level} من 3 — ${levelTitles[h.level]}`
                        : `Indice ${h.level} sur 3 — ${levelTitles[h.level]}`;
                  return (
                    <Surface key={h.level} className="overflow-hidden">
                      <View className="flex-row items-center justify-between gap-2 px-5 pt-5">
                        <View className="min-w-0 flex-1 flex-row items-center gap-3">
                          <View className="h-10 w-10 items-center justify-center rounded-2xl" style={{ backgroundColor: icon.bg }}>
                            <icon.Icon size={21} weight="fill" color={icon.fg} />
                          </View>
                          <Text numberOfLines={1} className="flex-1 text-[15px] font-bold text-ink">{title}</Text>
                        </View>
                        {h.cached ? (
                          <View className="flex-row items-center gap-1 rounded-full px-2.5 py-1" style={{ backgroundColor: "rgba(21,127,59,0.15)" }}>
                            <Recycle size={13} weight="bold" color="#166534" />
                            <Text className="text-[11px] font-semibold text-green-800">{ar ? "مجاني" : "Gratuite"}</Text>
                          </View>
                        ) : h.usage ? (
                          <UsageBadge credits={hintCredits(h)} />
                        ) : null}
                      </View>
                      <View className="px-4 py-4">
                        <MathMarkdown markdown={h.text} />
                        {h.similarExam ? (
                          <View className="mt-3 flex-row items-center gap-1.5 self-start rounded-full px-3 py-1.5" style={{ backgroundColor: "rgba(194,65,12,0.1)" }}>
                            <Lightbulb size={14} weight="fill" color={colors.brand} />
                            <Text className="text-xs font-semibold text-brand">
                              {ar ? `مشابه لـ : ${h.similarExam}` : `Similaire à : ${h.similarExam}`}
                            </Text>
                          </View>
                        ) : null}
                      </View>
                    </Surface>
                  );
                })}
              </View>
            );
          })}

          {/* Et juste sous la correction, là où l'élève finit de lire. */}
          <NewPhotoBar
            disabled={busy}
            onCamera={() => void pickImages("exercise", "camera")}
            onLibrary={() => void pickImages("exercise", "library")}
          />
          {groups.some((g) => g.hints.some((h) => h.level === 4 || h.mode === "explain")) ? (
            <FurtherReading filiere={filiere} />
          ) : null}

          {totalCredits > 0 ? (
            <Surface className="p-5">
              <View className="mb-2 flex-row items-center justify-between">
                <View className="flex-row items-center gap-2">
                  <Coins size={18} weight="duotone" color={colors.brand} />
                  <Text className="text-sm font-bold text-ink">{ar ? "الرصيد المستعمل" : "Crédits utilisés"}</Text>
                </View>
                <Text className="text-lg font-extrabold text-brand" style={{ fontVariant: ["tabular-nums"] }}>
                  {creditLabel(totalCredits, ar)}
                </Text>
              </View>
              {ocrUsage ? <UsageRow label={ar ? "قراءة الصورة" : "Lecture photo"} credits={imagePreviews.length} /> : null}
              {correctionOcrUsage ? <UsageRow label={ar ? "قراءة الصورة" : "Lecture photo"} credits={correctionImagePreviews.length} /> : null}
              {groups.map((g) =>
                g.hints.map((h) =>
                  h.usage ? (
                    <UsageRow key={`${g.focusKey}-${h.level}`} label={`${g.focusLabel} — ${levelTitles[h.level]}`} credits={hintCredits(h)} />
                  ) : null,
                ),
              )}
            </Surface>
          ) : null}
        </View>
      )}
    </TabScreen>
  );
}

/* ---------- Sous-composants ---------- */

/**
 * « Nouvelle photo » après une correction : la photo prise ici commence un
 * nouvel exercice (l'ancien reste dans l'historique).
 */
function NewPhotoBar({
  onCamera,
  onLibrary,
  disabled,
  className = "",
}: {
  onCamera: () => void;
  onLibrary: () => void;
  disabled?: boolean;
  className?: string;
}) {
  const { locale } = useTranslation();
  const ar = locale === "ar";
  return (
    <View className={`gap-2 ${className}`}>
      <View className="flex-row items-stretch gap-2">
        <View className="flex-1">
          <BrandButton
            label={ar ? "صورة جديدة" : "Nouvelle photo"}
            onPress={onCamera}
            disabled={disabled}
            icon={<Camera size={20} weight="fill" color="#fff" />}
          />
        </View>
        <Pressable
          onPress={onLibrary}
          disabled={disabled}
          accessibilityLabel={ar ? "صورة جديدة من المعرض" : "Nouvelle photo depuis la galerie"}
          className={`flex-row items-center justify-center gap-1.5 rounded-[18px] border border-line bg-white px-4 active:scale-[0.97] ${disabled ? "opacity-50" : ""}`}
          style={shadowSoft}
        >
          <Images size={20} weight="duotone" color={colors.brand} />
          <Text className="text-[13px] font-bold text-brand">{ar ? "المعرض" : "Galerie"}</Text>
        </Pressable>
      </View>
      <Text className="px-1 text-center text-[11px] text-muted">
        {ar ? "تبدأ تمريناً جديداً، ويبقى هذا التمرين في السجل." : "Commence un nouvel exercice. Celui-ci reste dans l'historique."}
      </Text>
    </View>
  );
}

function ModeTab({ active, onPress, children }: { active: boolean; onPress: () => void; children: ReactNode }) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="tab"
      accessibilityState={{ selected: active }}
      className="flex-1 flex-row items-center justify-center gap-2 rounded-[15px] px-2 py-2.5 active:scale-[0.97]"
      style={
        active
          ? { backgroundColor: "#fff", shadowColor: colors.ink, shadowOpacity: 0.15, shadowRadius: 6, shadowOffset: { width: 0, height: 2 }, elevation: 2 }
          : undefined
      }
    >
      {children}
    </Pressable>
  );
}

/** Zone de texte de l'énoncé / de la copie, avec aperçu des formules. */
function TextArea({
  value,
  onChange,
  preview,
  onPreview,
  icon,
  placeholder,
  label,
  tone,
}: {
  value: string;
  onChange: (v: string) => void;
  preview: boolean;
  onPreview: (v: boolean) => void;
  icon: ReactNode;
  placeholder: string;
  label: string;
  tone: "brand" | "sun";
}) {
  const [focused, setFocused] = useState(false);
  const { locale } = useTranslation();
  const ar = locale === "ar";
  const bg = focused ? "#fff" : tone === "sun" ? "rgba(255,210,63,0.1)" : colors.field;
  const border = focused ? (tone === "sun" ? colors.sun : "rgba(194,65,12,0.5)") : "transparent";
  const showPreview = preview && value.trim().length > 0;
  return (
    <View>
      {showPreview ? (
        <Pressable
          onPress={() => onPreview(false)}
          accessibilityLabel={ar ? "تحرير" : "Modifier"}
          className="min-h-[110px] rounded-[19px] px-2 py-1"
          style={{ backgroundColor: bg, borderWidth: 1.5, borderColor: border }}
        >
          <MathMarkdown markdown={value} />
          <View className="flex-row items-center justify-end gap-1 px-2 pb-1.5">
            <PencilSimple size={12} weight="bold" color={colors.muted} />
            <Text className="text-[11px] font-semibold text-muted">{ar ? "اضغط للتعديل" : "Touche pour modifier"}</Text>
          </View>
        </Pressable>
      ) : (
        <View>
          <View className="absolute start-4 top-4 z-10" pointerEvents="none">
            {icon}
          </View>
          <TextInput
            value={value}
            onChangeText={onChange}
            multiline
            textAlignVertical="top"
            accessibilityLabel={label}
            placeholder={placeholder}
            placeholderTextColor={colors.placeholder}
            onFocus={() => setFocused(true)}
            onBlur={() => setFocused(false)}
            className="min-h-[110px] rounded-[19px] p-4 ps-11 text-[15px] leading-6 text-ink"
            style={[{ backgroundColor: bg, borderWidth: 1.5, borderColor: border }, { outlineStyle: "none" } as object]}
          />
          {value.trim().length > 0 && /[$\\]/.test(value) ? (
            <Pressable
              onPress={() => onPreview(true)}
              accessibilityLabel={ar ? "معاينة" : "Aperçu"}
              className="absolute bottom-2 end-2 flex-row items-center gap-1 rounded-full bg-white px-2.5 py-1"
              style={shadowSoft}
            >
              <Eye size={13} weight="bold" color={colors.brand} />
              <Text className="text-[11px] font-semibold text-brand">{ar ? "معاينة" : "Aperçu"}</Text>
            </Pressable>
          ) : null}
        </View>
      )}
    </View>
  );
}

function PhotoButton({ variant, onPress, children }: { variant: "primary" | "secondary"; onPress: () => void; children: ReactNode }) {
  return (
    <Pressable
      onPress={onPress}
      className="min-h-[52px] flex-1 flex-row items-center justify-center gap-2 rounded-[18px] px-3 py-3 active:scale-[0.97]"
      style={{ backgroundColor: variant === "primary" ? "rgba(194,65,12,0.1)" : "rgba(27,27,31,0.05)" }}
    >
      {children}
    </Pressable>
  );
}

function Chip({ active, onPress, badge, label }: { active: boolean; onPress: () => void; badge?: number; label: string }) {
  return (
    <Pressable
      onPress={onPress}
      className="min-h-9 flex-row items-center gap-1 rounded-full px-3.5 py-1.5 active:scale-[0.96]"
      style={{ backgroundColor: active ? colors.ink : colors.field }}
    >
      <Text className="text-[13px] font-semibold" style={{ color: active ? "#fff" : colors.ink }}>
        {label}
      </Text>
      {badge !== undefined && badge > 0 ? (
        <View
          className="mx-0.5 h-4 min-w-[16px] items-center justify-center rounded-full px-1"
          style={{ backgroundColor: active ? "rgba(255,255,255,0.25)" : colors.brand2 }}
        >
          <Text className="text-[9px] font-bold text-white">{badge}</Text>
        </View>
      ) : null}
    </Pressable>
  );
}

function LoadingButton({ label }: { label: string }) {
  return (
    <BrandGradient
      button
      style={{ borderRadius: 18, paddingVertical: 14, paddingHorizontal: 16, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8 }}
    >
      <ActivityIndicator color="#fff" />
      <Text className="text-[15px] font-bold text-white">{label}</Text>
    </BrandGradient>
  );
}

function PendingImageList({
  previews,
  loading,
  onRemove,
  onClearAll,
  onExtract,
}: {
  previews: string[];
  loading: boolean;
  onRemove: (index: number) => void;
  onClearAll: () => void;
  onExtract: () => void;
}) {
  const { locale } = useTranslation();
  const ar = locale === "ar";
  const count = previews.length;
  if (count === 0) return null;
  const cost = creditLabel(count, ar);
  return (
    <View className="mt-3 gap-2.5 rounded-[19px] p-3" style={{ backgroundColor: "rgba(255,210,63,0.1)" }}>
      <View className="flex-row items-center justify-between gap-2">
        <View className="flex-row items-center gap-1.5">
          <Images size={16} weight="fill" color="#b45309" />
          <Text className="text-[12px] font-bold text-amber-700">{count}</Text>
        </View>
        <Pressable
          onPress={onClearAll}
          disabled={loading}
          accessibilityLabel={ar ? "إزالة الكل" : "Tout retirer"}
          className={`h-8 w-8 items-center justify-center rounded-full ${loading ? "opacity-50" : ""}`}
        >
          <Trash size={16} weight="bold" color={colors.muted} />
        </Pressable>
      </View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 6, paddingVertical: 4 }}>
        {previews.map((src, i) => (
          <View key={i} className="h-20 w-20 overflow-hidden rounded-2xl bg-white" style={shadowSoft}>
            <Image source={{ uri: src }} style={{ width: "100%", height: "100%" }} resizeMode="cover" />
            <Pressable
              onPress={() => onRemove(i)}
              disabled={loading}
              accessibilityLabel={ar ? `إزالة الصورة ${i + 1}` : `Retirer la photo ${i + 1}`}
              className="absolute end-1 top-1 h-6 w-6 items-center justify-center rounded-full"
              style={{ backgroundColor: "rgba(27,27,31,0.7)" }}
            >
              <X size={12} weight="bold" color="#fff" />
            </Pressable>
            <View className="absolute bottom-0.5 start-0.5 rounded px-1" style={{ backgroundColor: "rgba(0,0,0,0.6)" }}>
              <Text className="text-[10px] font-bold text-white">{i + 1}</Text>
            </View>
          </View>
        ))}
      </ScrollView>
      <Pressable onPress={onExtract} disabled={loading} className="active:scale-[0.97]" style={{ opacity: loading ? 0.6 : 1 }}>
        <LinearGradient
          colors={["#fbbf24", "#f97316"]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={{ borderRadius: 16, paddingVertical: 12, paddingHorizontal: 16, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8 }}
        >
          {loading ? <ActivityIndicator color="#fff" /> : <TextT size={18} weight="bold" color="#fff" />}
          <Text className="text-sm font-bold text-white">
            {loading ? (ar ? "جاري النسخ..." : "Transcription…") : ar ? `استخراج النص · ${cost}` : `Extraire le texte · ${cost}`}
          </Text>
        </LinearGradient>
      </Pressable>
      <Text className="px-1 text-[10px] text-amber-700/70">
        {ar ? "صورة واحدة = 1 رصيد. يُعاد الرصيد إذا تعذرت قراءة الصورة." : "1 photo = 1 crédit, rendu si la photo est illisible."}
      </Text>
    </View>
  );
}

function ImagePreviewList({
  previews,
  ocrLoading,
  ocrUsage,
  onClear,
}: {
  previews: string[];
  ocrLoading: boolean;
  ocrUsage: Usage | null;
  onClear: () => void;
}) {
  const { locale } = useTranslation();
  const ar = locale === "ar";
  const count = previews.length;
  // Photo agrandie : l'élève garde sous les yeux la figure de son énoncé
  // pendant qu'il lit la correction (la transcription n'en donne qu'un texte).
  const [zoomed, setZoomed] = useState<number | null>(null);
  if (count === 0 && !ocrLoading) return null;
  return (
    <View className="mt-2 gap-2">
      <Modal visible={zoomed !== null && !!previews[zoomed]} transparent animationType="fade" onRequestClose={() => setZoomed(null)}>
        <Pressable
          onPress={() => setZoomed(null)}
          accessibilityLabel={ar ? "إغلاق" : "Fermer"}
          style={{ flex: 1, backgroundColor: "rgba(0,0,0,0.85)", alignItems: "center", justifyContent: "center", padding: 12 }}
        >
          {zoomed !== null && previews[zoomed] ? (
            <Image source={{ uri: previews[zoomed] }} style={{ width: "100%", height: "100%" }} resizeMode="contain" />
          ) : null}
        </Pressable>
      </Modal>
      {count > 0 ? (
        <View className="flex-row items-center justify-between gap-2">
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 6, paddingVertical: 4 }}>
            {previews.map((src, i) => (
              <Pressable
                key={i}
                onPress={() => setZoomed(i)}
                accessibilityLabel={ar ? `تكبير الصورة ${i + 1}` : `Agrandir la photo ${i + 1}`}
                className="h-20 w-20 overflow-hidden rounded-2xl bg-white"
                style={shadowSoft}
              >
                <Image source={{ uri: src }} style={{ width: "100%", height: "100%" }} resizeMode="cover" />
                <View className="absolute bottom-0.5 end-0.5 rounded px-1" style={{ backgroundColor: "rgba(0,0,0,0.6)" }}>
                  <Text className="text-[10px] font-bold text-white">{i + 1}</Text>
                </View>
              </Pressable>
            ))}
          </ScrollView>
          <Pressable
            onPress={onClear}
            accessibilityLabel={ar ? "إزالة الكل" : "Retirer tout"}
            className="h-9 w-9 items-center justify-center rounded-full bg-white"
            style={shadowSoft}
          >
            <Trash size={16} weight="bold" color={colors.muted} />
          </Pressable>
        </View>
      ) : null}
      {ocrLoading ? (
        <View className="flex-row items-center gap-2 rounded-2xl p-3" style={{ backgroundColor: "rgba(194,65,12,0.1)" }}>
          <ActivityIndicator color={colors.brand} />
          <Text className="text-sm font-semibold text-brand">{ar ? "جاري القراءة..." : "Lecture en cours..."}</Text>
        </View>
      ) : ocrUsage && count > 0 ? (
        <View className="flex-row items-center justify-between gap-2 rounded-2xl px-3 py-2" style={{ backgroundColor: "rgba(21,127,59,0.1)" }}>
          <View className="flex-row items-center gap-1.5">
            <CheckCircle size={16} weight="fill" color="#166534" />
            <Text className="text-xs font-bold text-green-800">{count}</Text>
          </View>
          <UsageBadge credits={count} />
        </View>
      ) : null}
    </View>
  );
}

function UsageBadge({ credits }: { credits: number }) {
  const { locale } = useTranslation();
  if (credits === 0) return null;
  return (
    <View className="flex-row items-center gap-1 rounded-full px-2 py-0.5" style={{ backgroundColor: "rgba(194,65,12,0.1)" }}>
      <Coins size={12} weight="fill" color={colors.brand} />
      <Text className="text-[10px] font-semibold text-brand">{creditLabel(credits, locale === "ar")}</Text>
    </View>
  );
}

function UsageRow({ label, credits }: { label: string; credits: number }) {
  const { locale } = useTranslation();
  return (
    <View className="flex-row items-center justify-between gap-3 border-t border-line py-2">
      <Text numberOfLines={1} className="flex-1 text-xs text-ink">{label}</Text>
      <Text className="min-w-[80px] text-end text-[12px] font-bold text-brand">{creditLabel(credits, locale === "ar")}</Text>
    </View>
  );
}
