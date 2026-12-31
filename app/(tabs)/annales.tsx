/**
 * « Mes annales » (mobile) : même parcours que la page /bac du site (BacClient.tsx).
 *
 *   1. Série (C / D) : demandée une seule fois, enregistrée dans le profil.
 *   2. Recherche écrite dans les annales (BacSearch), ou parcours par
 *      matière, année et session (AnnalesBrowser : maths avec BacBrowse,
 *      physique-chimie et SVT en PDF avec BacBrowsePc). Les énoncés d'annales
 *      retapés en KaTeX ne sont plus montrés : le sujet s'ouvre en PDF.
 *   3. Photo → texte (/api/ocr), modifiable ; ou texte collé.
 *   4. Résultat (/api/bac/analyze, gratuit, sans IA) :
 *        - sujet du bac reconnu → sa correction validée ;
 *        - sinon chapitre + notions, années, exercices et cours ;
 *        - chapitre non publié → « pas encore disponible ».
 *   5. « Indices pas à pas » → onglet Accueil avec l'énoncé pré-rempli.
 */
import * as ImagePicker from "expo-image-picker";
import { useRouter } from "expo-router";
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
  Images,
  Leaf,
  Lightbulb,
  MagnifyingGlass,
  MathOperations,
  Question,
  SealCheck,
  Tag,
  WarningCircle,
} from "phosphor-react-native";
import { useState, type ReactNode } from "react";
import { ActivityIndicator, I18nManager, Platform, Pressable, View } from "react-native";

import { AnnalePdfLinks } from "@/components/AnnalePdfLinks";
import { AnnalesBrowser } from "@/components/AnnalesBrowser";
import { BacSearch } from "@/components/BacSearch";
import { ChapterView, sessionLabel, type ChapterNotion } from "@/components/ChapterView";
import { MathMarkdown } from "@/components/MathMarkdown";
import { NoCreditsHelp } from "@/components/NoCreditsHelp";
import { TabScreen } from "@/components/TabScreen";
import { BrandGradient, Surface, Text, TextInput } from "@/components/ui";
import { api, ApiError } from "@/lib/api";
import { mathSujetLocal, pdfLinks } from "@/lib/annaleSujets";
import { setPending } from "@/lib/exerciseStore";
import { subjectForHints } from "@/lib/subjects";
import { useTranslation } from "@/lib/i18n";
import { isNoCreditsError } from "@/lib/noCredits";
import { useCanBuyCredits } from "@/lib/storePolicy";
import { colors, shadowSoft } from "@/lib/theme";
import { photoDataUrl } from "@/lib/photo";
import { useEstInvite, useFiliere } from "@/lib/invite";
import { useSession } from "@/lib/useSession";

type Filiere = "C" | "D";

type AnalyzeResult = {
  status: "matched" | "detected" | "not_published" | "unknown";
  matiere_id?: string;
  chapitre?: string | null;
  exercise?: {
    id: string;
    annee: number;
    session: string;
    exercice_numero: string | number;
    correction: string | null;
    sujets_pdf?: unknown;
    corriges_pdf?: unknown;
  } | null;
  notions?: ChapterNotion[];
  other_notions?: { notion_id: string; label: string }[];
};

const MATIERE_LABEL: Record<"fr" | "ar", Record<string, string>> = {
  fr: { math: "Mathématiques", pc: "Sciences Physiques", svt: "Sciences Naturelles" },
  ar: { math: "الرياضيات", pc: "العلوم الفيزيائية", svt: "العلوم الطبيعية" },
};

const flipRtl = I18nManager.isRTL ? { transform: [{ rotate: "180deg" }] } : undefined;

export default function Annales() {
  const router = useRouter();
  const { refresh, setCredits } = useSession();
  // Série du compte, ou gardée sur le téléphone sans compte.
  const serie = useFiliere();
  const { exiger } = useEstInvite();
  const { locale } = useTranslation();
  const ar = locale === "ar";

  const saved = serie.filiere;
  const [filiereLocal, setFiliereLocal] = useState<Filiere | null>(null);
  const [needFiliere, setNeedFiliere] = useState(false);
  const filiere = needFiliere ? null : (filiereLocal ?? saved);
  const [changing, setChanging] = useState(false);
  const [text, setText] = useState("");
  const [focused, setFocused] = useState(false);
  const [busy, setBusy] = useState<null | "ocr" | "analyze" | "filiere">(null);
  const [error, setError] = useState<string | null>(null);
  // Élève sans crédit : message clair (Parrainage, WhatsApp) au lieu du « Recharge pour continuer » du serveur.
  const [noCredits, setNoCredits] = useState(false);
  const canBuy = useCanBuyCredits();
  const [result, setResult] = useState<AnalyzeResult | null>(null);
  const [showCorrection, setShowCorrection] = useState(false);

  async function saveFiliere(f: Filiere) {
    setBusy("filiere");
    setError(null);
    setNoCredits(false);
    try {
      await serie.choisir(f);
      setFiliereLocal(f);
      setNeedFiliere(false);
      setChanging(false);
      setResult(null);
    } catch (e) {
      setError(e instanceof ApiError ? e.message : ar ? "تعذّر حفظ الشعبة." : "Impossible d'enregistrer la série.");
    } finally {
      setBusy(null);
    }
  }

  async function analyze(t: string = text) {
    if (t.trim().length < 10) {
      setNoCredits(false);
      setError(ar ? "اكتب أو صوّر نص التمرين كاملاً." : "Écris ou photographie l'énoncé complet de l'exercice.");
      return;
    }
    setBusy("analyze");
    setError(null);
    setNoCredits(false);
    setShowCorrection(false);
    try {
      setResult(await api.post<AnalyzeResult>("/api/bac/analyze", { text: t, filiere }));
    } catch (e) {
      const body = e instanceof ApiError ? ((e.body ?? {}) as { need_filiere?: boolean }) : {};
      if (e instanceof ApiError && e.status === 409 && body.need_filiere !== false) {
        setNeedFiliere(true);
        return;
      }
      setNoCredits(isNoCreditsError(e));
      setError(e instanceof ApiError ? e.message : ar ? "حدث خطأ، أعد المحاولة." : "Erreur, réessaie.");
    } finally {
      setBusy(null);
    }
  }

  async function pick(source: "camera" | "library") {
    // Lire une photo passe par l'IA : compte demandé.
    if (!exiger("ia")) return;
    setError(null);
    setNoCredits(false);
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
    // Recadrage proposé (un seul exercice = meilleure reconnaissance), puis
    // photo réduite : envoi plus rapide, lecture moins chère.
    const opts: ImagePicker.ImagePickerOptions = { mediaTypes: ["images"], quality: 1, allowsEditing: true };
    const r = source === "camera" ? await ImagePicker.launchCameraAsync(opts) : await ImagePicker.launchImageLibraryAsync(opts);
    if (r.canceled || !r.assets?.[0]) return;
    setBusy("ocr");
    setResult(null);
    let read: string | null = null;
    try {
      const imageDataUrl = await photoDataUrl(r.assets[0]);
      if (!imageDataUrl) throw new Error("photo illisible");
      const out = await api.post<{ text: string; credits?: number }>("/api/ocr", { imageDataUrl });
      if (typeof out.credits === "number") setCredits(out.credits);
      else refresh().catch(() => undefined);
      read = out.text || "";
      setText(read);
    } catch (e) {
      setNoCredits(isNoCreditsError(e));
      setError(e instanceof ApiError ? e.message : ar ? "تعذّرت قراءة الصورة." : "Lecture de la photo impossible.");
    } finally {
      setBusy(null);
    }
    if (read !== null) await analyze(read);
  }

  function goToHints() {
    setPending({ exercise: text, subjectId: subjectForHints(result?.matiere_id, result?.chapitre) });
    router.navigate("/(tabs)/home");
  }

  // Série gardée sur le téléphone : relue avant d'afficher le choix.
  if (!serie.pret && !filiere) {
    return (
      <TabScreen>
        <ActivityIndicator className="mt-16" size="large" color={colors.brand} />
      </TabScreen>
    );
  }

  // ── Étape 0 : la série ─────────────────────────────────────────────────────
  if (!filiere || changing) {
    return (
      <TabScreen>
        <View className="items-center pt-8">
          <View style={{ shadowColor: colors.brand, shadowOpacity: 0.6, shadowRadius: 16, shadowOffset: { width: 0, height: 12 }, elevation: 8 }}>
            <BrandGradient style={{ width: 64, height: 64, borderRadius: 22, alignItems: "center", justifyContent: "center" }}>
              <GraduationCap size={32} weight="fill" color="#fff" />
            </BrandGradient>
          </View>
          <Text className="mt-5 text-center text-[27px] font-extrabold text-ink">
            {ar ? "في أي شعبة أنت؟" : "Tu es en quelle série ?"}
          </Text>
          <View className="mt-7 w-full flex-row gap-3">
            {(["C", "D"] as const).map((f) => {
              const Ico = f === "C" ? MathOperations : Leaf;
              const selected = filiere === f;
              return (
                <Pressable
                  key={f}
                  disabled={busy === "filiere"}
                  onPress={() => void saveFiliere(f)}
                  className="flex-1 active:scale-[0.97]"
                  style={{ opacity: busy === "filiere" ? 0.5 : 1 }}
                >
                  <Surface
                    className="items-center gap-3 px-4 py-7"
                    style={selected ? { borderColor: "rgba(194,65,12,0.5)", borderWidth: 2 } : undefined}
                  >
                    <View
                      className="h-14 w-14 items-center justify-center rounded-[19px]"
                      style={{ backgroundColor: f === "C" ? "rgba(194,65,12,0.1)" : "rgba(21,127,59,0.15)" }}
                    >
                      <Ico size={28} weight="duotone" color={f === "C" ? colors.brand : "#15803d"} />
                    </View>
                    <Text className="text-2xl font-extrabold text-ink">{ar ? `شعبة ${f}` : `Série ${f}`}</Text>
                    <Text className="text-xs text-muted">
                      {f === "C" ? (ar ? "الرياضيات" : "Maths") : ar ? "العلوم الطبيعية" : "Sciences nat."}
                    </Text>
                  </Surface>
                </Pressable>
              );
            })}
          </View>
          {busy === "filiere" ? <ActivityIndicator className="mt-4" color={colors.brand} /> : null}
          {changing && filiere ? (
            <Pressable onPress={() => setChanging(false)} className="mt-5 px-3 py-2">
              <Text className="text-sm font-semibold text-muted">{ar ? "إلغاء" : "Annuler"}</Text>
            </Pressable>
          ) : null}
          {error ? (
            <View className="mt-4 w-full">
              <ErrorNote message={error} />
            </View>
          ) : null}
        </View>
      </TabScreen>
    );
  }

  const known = result?.status === "matched" || result?.status === "detected";

  return (
    <TabScreen>
      {/* En-tête */}
      <View className="flex-row items-center justify-between gap-3">
        <View className="flex-row items-center gap-3">
          <View className="h-12 w-12 items-center justify-center rounded-[17px]" style={{ backgroundColor: "rgba(194,65,12,0.1)" }}>
            <BookOpenText size={26} weight="duotone" color={colors.brand} />
          </View>
          <Text className="text-2xl font-extrabold text-ink">{ar ? "حولياتي" : "Mes annales"}</Text>
        </View>
        <Pressable
          onPress={() => setChanging(true)}
          accessibilityLabel={ar ? "تغيير الشعبة" : "Changer de série"}
          className="flex-row items-center gap-1.5 rounded-full bg-white/90 px-3.5 py-2 active:scale-[0.96]"
          style={shadowSoft}
        >
          <Text className="text-[13px] font-semibold text-ink">{ar ? `شعبة ${filiere}` : `Série ${filiere}`}</Text>
          <ArrowsClockwise size={14} weight="bold" color={colors.brand} />
        </Pressable>
      </View>

      {/* Recherche */}
      <BacSearch filiere={filiere} />

      {/* Parcourir : matière (maths / physique-chimie) → année → session */}
      <AnnalesBrowser filiere={filiere} />

      {/* Photo / énoncé */}
      <Surface className="mt-4 p-4">
        <Pressable
          disabled={busy !== null}
          onPress={() => void pick("camera")}
          className="items-center gap-3 rounded-[22px] px-4 py-8 active:scale-[0.98]"
          style={{ borderWidth: 2, borderStyle: "dashed", borderColor: "rgba(194,65,12,0.25)", backgroundColor: "rgba(194,65,12,0.04)" }}
        >
          <View style={{ shadowColor: colors.brand, shadowOpacity: 0.6, shadowRadius: 14, shadowOffset: { width: 0, height: 10 }, elevation: 6 }}>
            <BrandGradient style={{ width: 64, height: 64, borderRadius: 32, alignItems: "center", justifyContent: "center" }}>
              {busy === "ocr" ? <ActivityIndicator color="#fff" /> : <Camera size={30} weight="fill" color="#fff" />}
            </BrandGradient>
          </View>
          <Text className="text-base font-bold text-ink">
            {busy === "ocr"
              ? ar ? "جارٍ قراءة الصورة…" : "Lecture de la photo…"
              : ar ? "صوّر تمرينك" : "Photographie ton exercice"}
          </Text>
        </Pressable>
        <Pressable
          disabled={busy !== null}
          onPress={() => void pick("library")}
          className="mt-2 flex-row items-center justify-center gap-1.5 self-center px-3 py-2"
        >
          <Images size={16} weight="duotone" color={colors.brand} />
          <Text className="text-[13px] font-semibold text-brand">{ar ? "أو اختر صورة من المعرض" : "ou choisis une photo de ta galerie"}</Text>
        </Pressable>

        <View className="my-3 flex-row items-center gap-3">
          <View className="h-px flex-1 bg-line" />
          <Text className="text-xs font-semibold text-muted">{ar ? "أو" : "ou"}</Text>
          <View className="h-px flex-1 bg-line" />
        </View>

        <View>
          <TextInput
            value={text}
            onChangeText={setText}
            multiline
            textAlignVertical="top"
            onFocus={() => setFocused(true)}
            onBlur={() => setFocused(false)}
            placeholder={ar ? "الصق نص التمرين هنا…" : "Colle l'énoncé ici…"}
            placeholderTextColor={colors.placeholder}
            className="rounded-[18px] p-4 pb-16 text-[15px] leading-6 text-ink"
            style={[
              {
                minHeight: text ? 190 : 110,
                backgroundColor: focused ? "#fff" : colors.field,
                borderWidth: 1.5,
                borderColor: focused ? "rgba(194,65,12,0.5)" : "transparent",
              },
              { outlineStyle: "none" } as object,
            ]}
          />
          <Pressable
            disabled={busy !== null || text.trim().length < 10}
            onPress={() => void analyze()}
            className="absolute bottom-3 end-3 overflow-hidden rounded-full active:scale-[0.96]"
            style={{ opacity: busy !== null || text.trim().length < 10 ? (busy === "analyze" ? 1 : 0.5) : 1 }}
          >
            <BrandGradient button style={{ flexDirection: "row", alignItems: "center", gap: 6, paddingHorizontal: 16, paddingVertical: 10 }}>
              {busy === "analyze" ? <ActivityIndicator size="small" color="#fff" /> : <MagnifyingGlass size={17} weight="bold" color="#fff" />}
              <Text className="text-sm font-bold text-white">{ar ? "ابحث" : "Trouver"}</Text>
            </BrandGradient>
          </Pressable>
        </View>
        {error && noCredits && !canBuy ? (
          <NoCreditsHelp className="mt-3" />
        ) : error ? (
          <View className="mt-3">
            <ErrorNote message={error} />
          </View>
        ) : null}
      </Surface>

      {/* Résultat */}
      {result ? (
        <View className="mt-6 gap-4">
          {result.status === "not_published" ? (
            <StatusCard
              icon={<Hourglass size={28} weight="duotone" color="#d97706" />}
              tint="rgba(255,210,63,0.2)"
              title={ar ? "الحوليات غير متوفرة بعد" : "Annales pas encore disponibles"}
            >
              {ar
                ? `يتعلق هذا التمرين بـ ${result.chapitre ?? "فصل"} — قيد الإعداد للشعبة ${filiere}.`
                : `Chapitre ${result.chapitre ?? "—"} : en préparation pour la série ${filiere}.`}
            </StatusCard>
          ) : null}

          {result.status === "unknown" ? (
            <StatusCard
              icon={<Question size={28} weight="duotone" color={colors.muted} />}
              tint="rgba(27,27,31,0.05)"
              title={ar ? "لم نتعرف على هذا التمرين" : "Exercice non reconnu"}
            >
              {ar ? "تأكد من النص المقروء، أو اطلب مساعدة الذكاء الاصطناعي." : "Vérifie le texte lu, ou demande l'aide de l'IA."}
            </StatusCard>
          ) : null}

          {known ? (
            <>
              <Surface className="p-5">
                <View className="flex-row items-center gap-1.5">
                  <View className="rounded-full px-2 py-1" style={{ backgroundColor: "rgba(194,65,12,0.1)" }}>
                    <Text className="text-xs font-semibold text-brand">{ar ? `شعبة ${filiere}` : `Série ${filiere}`}</Text>
                  </View>
                  <Text className="text-xs font-semibold text-muted">
                    {MATIERE_LABEL[ar ? "ar" : "fr"][result.matiere_id ?? ""] ?? result.matiere_id}
                  </Text>
                </View>
                <Text className="mt-2 text-xl font-extrabold text-ink">{result.chapitre}</Text>
                {(result.notions?.length ?? 0) > 0 ? (
                  <View className="mt-3 flex-row flex-wrap gap-1.5">
                    {result.notions!.map((n) => (
                      <View key={n.notion_id} className="flex-row items-center gap-1 rounded-full px-3 py-1.5" style={{ backgroundColor: colors.field }}>
                        <Tag size={13} weight="fill" color={colors.brand} />
                        <Text className="text-[13px] font-semibold text-ink">{n.label}</Text>
                      </View>
                    ))}
                  </View>
                ) : null}
              </Surface>

              {result.exercise ? (
                <Surface className="p-5" style={{ borderColor: "rgba(21,127,59,0.3)", borderWidth: 1 }}>
                  <View className="flex-row items-start gap-3">
                    <View className="h-11 w-11 items-center justify-center rounded-2xl" style={{ backgroundColor: "rgba(21,127,59,0.15)" }}>
                      <SealCheck size={24} weight="fill" color="#15803d" />
                    </View>
                    <View className="min-w-0 flex-1">
                      <Text className="font-bold text-ink">
                        {ar ? `باك ${filiere} ${result.exercise.annee}` : `Bac ${filiere} ${result.exercise.annee}`}
                      </Text>
                      <Text className="text-sm text-muted">
                        {sessionLabel(result.exercise.session, ar)} · {ar ? "التمرين" : "Exercice"} {result.exercise.exercice_numero}
                      </Text>
                    </View>
                  </View>
                  {(() => {
                    const ex = result.exercise!;
                    const sent = pdfLinks(ex.sujets_pdf);
                    const local = sent.length === 0 && result.matiere_id === "math" ? mathSujetLocal(filiere, ex.annee, ex.session) : null;
                    const sujets = local ? [local] : sent;
                    const corriges = pdfLinks(ex.corriges_pdf);
                    return sujets.length + corriges.length > 0 ? (
                      <View className="mt-4 flex-row flex-wrap gap-2">
                        <AnnalePdfLinks
                          sujets={sujets}
                          corriges={corriges}
                          title={`Bac ${filiere} ${ex.annee} ${/compl/i.test(ex.session) ? "SC" : "SN"}`}
                        />
                      </View>
                    ) : null;
                  })()}
                  {result.exercise.correction && result.matiere_id !== "svt" ? (
                    <>
                      <Pressable
                        onPress={() => setShowCorrection((v) => !v)}
                        className="mt-4 flex-row items-center gap-2 self-start rounded-full px-4 py-2.5 active:scale-[0.96]"
                        style={{ backgroundColor: colors.brand2, shadowColor: colors.brand2, shadowOpacity: 0.6, shadowRadius: 10, shadowOffset: { width: 0, height: 8 }, elevation: 4 }}
                      >
                        {showCorrection ? <EyeSlash size={17} weight="bold" color="#fff" /> : <Eye size={17} weight="bold" color="#fff" />}
                        <Text className="text-sm font-bold text-white">
                          {showCorrection ? (ar ? "إخفاء التصحيح" : "Masquer") : ar ? "عرض التصحيح" : "Voir la correction"}
                        </Text>
                      </Pressable>
                      {showCorrection ? (
                        <View className="mt-4 rounded-2xl bg-background p-1">
                          <MathMarkdown markdown={result.exercise.correction} />
                        </View>
                      ) : null}
                    </>
                  ) : pdfLinks(result.exercise.corriges_pdf).length > 0 ? null : (
                    <View className="mt-3 flex-row items-center gap-1.5">
                      <Hourglass size={16} color={colors.muted} />
                      <Text className="text-sm text-muted">{ar ? "التصحيح قادم قريباً." : "Correction bientôt."}</Text>
                    </View>
                  )}
                </Surface>
              ) : null}

              {(result.notions?.length ?? 0) > 0 ? (
                <View>
                  <View className="mb-3 flex-row items-center gap-2 px-1">
                    <ChartBar size={20} weight="duotone" color={colors.brand} />
                    <Text className="text-lg font-bold text-ink">{ar ? "في الباكالوريا" : "Au bac"}</Text>
                  </View>
                  <ChapterView notions={result.notions!} filiere={filiere} matiereId={result.matiere_id} />
                </View>
              ) : null}

              {(result.other_notions?.length ?? 0) > 0 ? (
                <Text className="px-1 text-xs text-muted">
                  {ar ? "مفاهيم أخرى: " : "Autres notions : "}
                  {result.other_notions!.map((n) => n.label).join(" · ")}
                </Text>
              ) : null}
            </>
          ) : null}

          {/* Passer aux indices */}
          <Pressable
            onPress={goToHints}
            className="flex-row items-center gap-4 rounded-[28px] bg-ink p-4 active:scale-[0.98]"
            style={{ shadowColor: colors.ink, shadowOpacity: 0.5, shadowRadius: 20, shadowOffset: { width: 0, height: 14 }, elevation: 8 }}
          >
            <View className="h-12 w-12 items-center justify-center rounded-[17px] bg-sun">
              <Lightbulb size={26} weight="fill" color={colors.ink} />
            </View>
            <View className="min-w-0 flex-1">
              <Text className="font-bold text-white">{ar ? "تلميحات خطوة بخطوة" : "Indices pas à pas"}</Text>
              <Text className="text-xs" style={{ color: "rgba(255,255,255,0.6)" }}>
                {result.status === "matched" && result.exercise?.correction
                  ? ar ? "مبنية على التصحيح المُراجَع" : "Basés sur la correction vérifiée"
                  : ar ? "بالذكاء الاصطناعي · غير مُراجَعة" : "Par l'IA · non vérifiés"}
              </Text>
            </View>
            <View style={flipRtl}>
              <ArrowRight size={20} weight="bold" color="#fff" />
            </View>
          </Pressable>
        </View>
      ) : null}
    </TabScreen>
  );
}

function StatusCard({ icon, tint, title, children }: { icon: ReactNode; tint: string; title: string; children: ReactNode }) {
  return (
    <Surface className="items-center p-6">
      <View className="h-14 w-14 items-center justify-center rounded-[19px]" style={{ backgroundColor: tint }}>
        {icon}
      </View>
      <Text className="mt-3 text-center text-lg font-bold text-ink">{title}</Text>
      <Text className="mt-1 text-center text-sm text-muted">{children}</Text>
    </Surface>
  );
}

function ErrorNote({ message }: { message: string }) {
  return (
    <View className="flex-row items-center gap-2 rounded-2xl px-4 py-3" style={{ backgroundColor: "rgba(180,35,24,0.1)" }}>
      <WarningCircle size={18} weight="fill" color={colors.rose} />
      <Text className="flex-1 text-sm font-medium" style={{ color: "#be123c" }}>{message}</Text>
    </View>
  );
}
