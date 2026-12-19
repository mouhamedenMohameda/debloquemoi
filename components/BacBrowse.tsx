/**
 * Parcourir les annales de maths, comme src/app/bac/BacBrowse.tsx du site :
 * année → session → sujet en PDF, puis chaque exercice avec sa correction
 * (GET /api/bac/annales, gratuit, sans IA). L'énoncé retapé en KaTeX n'est
 * plus montré : le sujet s'ouvre en PDF (maurimath.net) quand il est répertorié.
 * Les exercices pas encore vérifiés sont listés, sans texte.
 *
 * Les formules ne sont montées (MathMarkdown, une WebView) qu'à l'ouverture
 * d'une correction, pour garder l'écran léger.
 */
import { CalendarBlank, CaretUp, FileText, Hourglass, SealCheck } from "phosphor-react-native";
import { useEffect, useState, type ReactNode } from "react";
import { ActivityIndicator, Pressable, View } from "react-native";

import { AnnalePdfLinks } from "@/components/AnnalePdfLinks";
import { PillButton } from "@/components/ChapterView";
import { MathMarkdown } from "@/components/MathMarkdown";
import { Surface, Text } from "@/components/ui";
import { YearStrip } from "@/components/YearStrip";
import { api, ApiError } from "@/lib/api";
import { mathSujetLocal, pdfLinks } from "@/lib/annaleSujets";
import { useTranslation } from "@/lib/i18n";
import { colors } from "@/lib/theme";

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

type YearRes = { annee: number; sessions: { session: Session; exercises: Row[]; sujets_pdf?: unknown }[] };

const SESSION_LABEL: Record<"fr" | "ar", Record<Session, string>> = {
  fr: { normale: "Session normale", complementaire: "Session complémentaire" },
  ar: { normale: "الدورة العادية", complementaire: "الدورة التكميلية" },
};

/** `embedded` : sans carte ni en-tête, à l'intérieur de AnnalesBrowser. */
export function BacBrowse({ filiere, embedded = false }: { filiere: string; embedded?: boolean }) {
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

  const failText = (e: unknown) => (e instanceof ApiError ? e.message : ar ? "حدث خطأ، أعد المحاولة." : "Erreur, réessaie.");

  function loadIndex() {
    setError(null);
    api
      .get<IndexRes>(`/api/bac/annales?filiere=${filiere}`)
      .then(setIndex)
      .catch((e) => setError(failText(e)));
  }

  useEffect(() => {
    setIndex(null);
    setAnnee(null);
    loadIndex();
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
      const d = await api.get<YearRes>(`/api/bac/annales?filiere=${filiere}&annee=${y}`);
      setYears((m) => ({ ...m, [key]: d }));
    } catch (e) {
      setError(failText(e));
    } finally {
      setBusy(false);
    }
  }

  const toggle = (id: string) => setOpen((o) => ({ ...o, [id]: !o[id] }));

  const yearInfo = index?.years.find((x) => x.annee === annee);
  const yearData = annee !== null ? years[`${filiere}-${annee}`] : undefined;
  const sessionData = yearData?.sessions.find((s) => s.session === session);
  const rows = sessionData?.exercises ?? [];
  // Sujet en PDF : envoyé par le site ; sinon la liste de la Bibliothèque.
  const sent = pdfLinks(sessionData?.sujets_pdf);
  const local = annee !== null ? mathSujetLocal(filiere, annee, session) : null;
  const sujets = sent.length > 0 ? sent : local ? [local] : [];

  const Frame = embedded ? EmbeddedFrame : CardFrame;

  return (
    <Frame>
      {embedded ? null : (
      <View className="flex-row items-center gap-3">
        <View className="h-10 w-10 items-center justify-center rounded-2xl" style={{ backgroundColor: "rgba(194,65,12,0.1)" }}>
          <CalendarBlank size={21} weight="duotone" color={colors.brand} />
        </View>
        <View className="min-w-0 flex-1">
          <Text className="text-[17px] font-bold text-ink">{ar ? "تصفّح الحوليات" : "Parcourir les annales"}</Text>
          <Text className="text-xs text-muted">
            {ar ? `رياضيات · شعبة ${filiere} · اختر سنة` : `Maths · série ${filiere} · choisis une année`}
          </Text>
        </View>
      </View>
      )}

      {!index && !error ? <ActivityIndicator className="mt-4" color={colors.brand} /> : null}

      {index && index.years.length === 0 ? (
        <Text className="mt-4 text-sm text-muted">{ar ? "لا توجد حوليات بعد." : "Aucune annale pour l'instant."}</Text>
      ) : null}

      {index && index.years.length > 0 ? (
        <YearStrip years={index.years.map((y) => y.annee)} selected={annee} onPick={(y) => void pickYear(y)} />
      ) : null}

      {error ? (
        <Pressable onPress={() => (index ? setError(null) : loadIndex())} className="mt-3 rounded-2xl px-4 py-3" style={{ backgroundColor: "rgba(180,35,24,0.1)" }}>
          <Text className="text-sm font-medium" style={{ color: "#be123c" }}>
            {error} {index ? "" : ar ? "· إعادة المحاولة" : "· Réessayer"}
          </Text>
        </Pressable>
      ) : null}

      {annee !== null && yearInfo ? (
        <View className="mt-4">
          {yearInfo.sessions.length > 1 ? (
            <View className="mb-3 flex-row flex-wrap gap-2">
              {yearInfo.sessions.map((s) => {
                const on = session === s.session;
                return (
                  <Pressable
                    key={s.session}
                    onPress={() => {
                      setSession(s.session);
                      setOpen({});
                    }}
                    accessibilityRole="button"
                    accessibilityState={{ selected: on }}
                    className="rounded-full px-3.5 py-2 active:scale-[0.96]"
                    style={{ backgroundColor: on ? colors.brand : "rgba(194,65,12,0.1)" }}
                  >
                    <Text className="text-[13px] font-semibold" style={{ color: on ? "#fff" : colors.brand }}>
                      {SESSION_LABEL[lang][s.session]}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          ) : (
            <Text className="mb-3 px-1 text-sm font-semibold text-ink">{SESSION_LABEL[lang][yearInfo.sessions[0].session]}</Text>
          )}

          {busy && !yearData ? <ActivityIndicator className="my-3" color={colors.brand} /> : null}

          {yearData ? (
            <View className="mb-3 flex-row flex-wrap gap-2">
              {sujets.length > 0 ? (
                <AnnalePdfLinks
                  sujets={sujets}
                  title={`${ar ? "رياضيات" : "Maths"} · ${ar ? `باك ${filiere}` : `Bac ${filiere}`} ${annee} ${session === "normale" ? "SN" : "SC"}`}
                />
              ) : (
                <View className="flex-row items-center gap-1.5 self-start rounded-full px-3 py-1.5" style={{ backgroundColor: "rgba(27,27,31,0.05)" }}>
                  <Hourglass size={14} weight="fill" color={colors.muted} />
                  <Text className="text-[13px] font-semibold text-muted">
                    {ar ? "الموضوع بصيغة PDF غير متوفر بعد" : "Sujet en PDF pas encore disponible"}
                  </Text>
                </View>
              )}
            </View>
          ) : null}

          <View className="gap-2.5">
            {rows.map((h) => (
              <View key={h.id} className="rounded-2xl p-4" style={{ backgroundColor: "rgba(255,255,255,0.7)", opacity: h.available ? 1 : 0.7 }}>
                <View className="flex-row items-start gap-3">
                  <View
                    className="h-10 w-10 items-center justify-center rounded-2xl"
                    style={{ backgroundColor: h.available ? "rgba(194,65,12,0.1)" : "rgba(27,27,31,0.05)" }}
                  >
                    {h.available ? (
                      <FileText size={21} weight="duotone" color={colors.brand} />
                    ) : (
                      <Hourglass size={21} weight="duotone" color={colors.muted} />
                    )}
                  </View>
                  <View className="min-w-0 flex-1">
                    <Text className="text-[15px] font-bold text-ink">
                      {ar ? `التمرين ${h.exercice_numero}` : `Exercice ${h.exercice_numero}`}
                    </Text>
                    <Text numberOfLines={1} className="text-xs text-muted">
                      {h.available
                        ? h.chapitre ?? ""
                        : ar
                          ? "قيد المراجعة من طرف أستاذ"
                          : "En cours de vérification par un professeur"}
                    </Text>
                  </View>
                </View>

                {h.available ? (
                  <View className="mt-3 flex-row flex-wrap gap-2">
                    {h.correction ? (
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
                    ) : (
                      <View className="flex-row items-center gap-1.5 self-start rounded-full px-3 py-1.5" style={{ backgroundColor: "rgba(27,27,31,0.05)" }}>
                        <Hourglass size={14} weight="fill" color={colors.muted} />
                        <Text className="text-[13px] font-semibold text-muted">{ar ? "التصحيح قادم قريباً" : "Correction bientôt"}</Text>
                      </View>
                    )}
                  </View>
                ) : null}

                {open[h.id] && h.correction ? (
                  <View className="mt-3 rounded-2xl bg-background p-1">
                    <MathMarkdown markdown={h.correction} />
                  </View>
                ) : null}
              </View>
            ))}
          </View>

          <Pressable onPress={() => setAnnee(null)} className="mt-3 flex-row items-center gap-1 self-start px-1 py-1">
            <CaretUp size={13} weight="bold" color={colors.muted} />
            <Text className="text-xs font-semibold text-muted">{ar ? "إغلاق السنة" : "Fermer l'année"}</Text>
          </Pressable>
        </View>
      ) : null}
    </Frame>
  );
}

function CardFrame({ children }: { children: ReactNode }) {
  return <Surface className="mt-4 p-4">{children}</Surface>;
}

function EmbeddedFrame({ children }: { children: ReactNode }) {
  return <View>{children}</View>;
}
