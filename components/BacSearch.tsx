/**
 * Recherche écrite dans les annales, comme src/app/bac/BacSearch.tsx du site.
 * « nombres complexes 2019 » → exercices vérifiés cités avec leur source ;
 * les autres sont seulement comptés. L'énoncé s'ouvre en PDF (sujet officiel),
 * la correction reste en texte, sauf en SVT (aucune n'est encore vérifiée).
 */
import { ArrowRight, FileText, Hourglass, MagnifyingGlass, SealCheck } from "phosphor-react-native";
import { useState } from "react";
import { ActivityIndicator, I18nManager, Pressable, View } from "react-native";

import { AnnalePdfLinks } from "@/components/AnnalePdfLinks";
import { PillButton } from "@/components/ChapterView";
import { MathMarkdown } from "@/components/MathMarkdown";
import { BrandGradient, Surface, Text, TextInput } from "@/components/ui";
import { api, ApiError } from "@/lib/api";
import { mathSujetLocal, pdfLinks } from "@/lib/annaleSujets";
import { useTranslation } from "@/lib/i18n";
import { colors, shadowSoft } from "@/lib/theme";

type Hit = {
  id: string;
  filiere_id: string;
  matiere_id: string;
  annee: number;
  session: string;
  exercice_numero: string | number;
  chapitre: string;
  correction: string | null;
  sujets_pdf?: unknown;
  corriges_pdf?: unknown;
};

/** Sujet en PDF : envoyé par le site ; pour les maths, sinon la liste de la Bibliothèque. */
function sujetsOf(h: Hit) {
  const sent = pdfLinks(h.sujets_pdf);
  if (sent.length > 0 || h.matiere_id !== "math") return sent;
  const local = mathSujetLocal(h.filiere_id, h.annee, h.session);
  return local ? [local] : [];
}

/** En SVT, la correction rédigée n'est pas montrée : aucune n'est encore vérifiée. */
const correctionOf = (h: Hit) => (h.matiere_id === "svt" ? null : h.correction);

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
  const [open, setOpen] = useState<Record<string, boolean>>({});
  const disabled = busy || q.trim().length < 2;

  async function run() {
    if (q.trim().length < 2) return;
    setBusy(true);
    setError(null);
    try {
      setRes(await api.post<Result>("/api/bac/search", { query: q, filiere }));
      setOpen({});
    } catch (e) {
      setError(e instanceof ApiError ? e.message : ar ? "حدث خطأ، أعد المحاولة." : "Erreur, réessaie.");
    } finally {
      setBusy(false);
    }
  }

  const toggle = (id: string) => setOpen((o) => ({ ...o, [id]: !o[id] }));

  return (
    <View className="mt-5">
      <View className="flex-row items-center rounded-[19px] bg-white/90 ps-4 pe-2" style={shadowSoft}>
        <MagnifyingGlass size={20} weight="bold" color={colors.fieldIcon} />
        <TextInput
          value={q}
          onChangeText={setQ}
          onSubmitEditing={() => void run()}
          returnKeyType="search"
          accessibilityLabel={ar ? "ابحث في الحوليات" : "Chercher dans les annales"}
          placeholder={ar ? "الأعداد العقدية 2019…" : "Nombres complexes 2019…"}
          placeholderTextColor={colors.placeholder}
          className="flex-1 px-3 py-4 text-[15px] text-ink"
          style={{ outlineStyle: "none" } as object}
        />
        <Pressable
          onPress={() => void run()}
          disabled={disabled}
          accessibilityLabel={ar ? "ابحث" : "Chercher"}
          className="overflow-hidden rounded-[14px] active:scale-[0.96]"
          style={{ opacity: disabled && !busy ? 0.5 : 1 }}
        >
          <BrandGradient button style={{ height: 44, paddingHorizontal: 16, alignItems: "center", justifyContent: "center" }}>
            {busy ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <View style={I18nManager.isRTL ? { transform: [{ rotate: "180deg" }] } : undefined}>
                <ArrowRight size={18} weight="bold" color="#fff" />
              </View>
            )}
          </BrandGradient>
        </Pressable>
      </View>

      {error ? (
        <View className="mt-3 rounded-2xl px-4 py-3" style={{ backgroundColor: "rgba(180,35,24,0.1)" }}>
          <Text className="text-sm font-medium" style={{ color: "#be123c" }}>{error}</Text>
        </View>
      ) : null}

      {res ? (
        <View className="mt-3 gap-2.5">
          {res.results.length === 0 ? (
            <Surface className="flex-row items-center gap-3 p-4">
              <MagnifyingGlass size={22} weight="duotone" color={colors.muted} />
              <Text className="flex-1 text-sm text-muted">
                {ar ? "لا نتيجة مُراجَعة حالياً." : "Aucun exercice vérifié pour l'instant."}
              </Text>
            </Surface>
          ) : null}
          {res.results.map((h) => (
            <Surface key={h.id} className="p-4">
              <View className="flex-row items-start gap-3">
                <View className="h-10 w-10 items-center justify-center rounded-2xl" style={{ backgroundColor: "rgba(194,65,12,0.1)" }}>
                  <FileText size={21} weight="duotone" color={colors.brand} />
                </View>
                <View className="min-w-0 flex-1">
                  <Text className="text-[15px] font-bold text-ink">{source(h, ar)}</Text>
                  <Text numberOfLines={1} className="text-xs text-muted">{h.chapitre}</Text>
                </View>
              </View>
              <View className="mt-3 flex-row flex-wrap gap-2">
                <AnnalePdfLinks sujets={sujetsOf(h)} corriges={pdfLinks(h.corriges_pdf)} title={source(h, ar)} />
                {correctionOf(h) ? (
                  <PillButton
                    active={!!open[h.id]}
                    activeBg="#15803d"
                    bg="rgba(21,127,59,0.15)"
                    fg="#166534"
                    onPress={() => toggle(h.id)}
                  >
                    {(c) => (
                      <>
                        <SealCheck size={15} weight="fill" color={c} />
                        <Text className="text-[13px] font-semibold" style={{ color: c }}>{ar ? "التصحيح" : "Correction"}</Text>
                      </>
                    )}
                  </PillButton>
                ) : null}
              </View>
              {open[h.id] && correctionOf(h) ? (
                <View className="mt-3 rounded-2xl bg-background p-1">
                  <MathMarkdown markdown={correctionOf(h) ?? ""} />
                </View>
              ) : null}
            </Surface>
          ))}
          {res.pending_total > 0 ? (
            <View className="flex-row items-center gap-1.5 px-1">
              <Hourglass size={14} weight="fill" color="#b45309" />
              <Text className="flex-1 text-xs text-amber-700">
                {ar
                  ? `${res.pending_total} تمارين أخرى قيد المراجعة.`
                  : `${res.pending_total} autre(s) en cours de vérification par un professeur.`}
              </Text>
            </View>
          ) : null}
        </View>
      ) : null}
    </View>
  );
}
