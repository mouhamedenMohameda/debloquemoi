/**
 * Parcourir les annales de maths, comme src/app/bac/BacBrowse.tsx du site :
 * année → session → exercice → énoncé et correction (GET /api/bac/annales,
 * gratuit, sans IA). Les exercices pas encore vérifiés sont listés, sans texte.
 *
 * Les formules ne sont montées (MathMarkdown, une WebView) qu'à l'ouverture
 * d'un énoncé ou d'une correction, pour garder l'écran léger.
 */
import { CalendarBlank, CaretUp, FileText, Hourglass, SealCheck, TextAa } from "phosphor-react-native";
import { useEffect, useState } from "react";
import { ActivityIndicator, Pressable, View } from "react-native";

import { PillButton } from "@/components/ChapterView";
import { MathMarkdown } from "@/components/MathMarkdown";
import { Surface, Text } from "@/components/ui";
import { api, ApiError } from "@/lib/api";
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
  enonce?: string;
  correction?: string | null;
};

type YearRes = { annee: number; sessions: { session: Session; exercises: Row[] }[] };

const SESSION_LABEL: Record<"fr" | "ar", Record<Session, string>> = {
  fr: { normale: "Session normale", complementaire: "Session complémentaire" },
  ar: { normale: "الدورة العادية", complementaire: "الدورة التكميلية" },
};

export function BacBrowse({ filiere }: { filiere: string }) {
  const { locale } = useTranslation();
  const ar = locale === "ar";
  const lang = ar ? "ar" : "fr";
  const [index, setIndex] = useState<IndexRes | null>(null);
  const [annee, setAnnee] = useState<number | null>(null);
  const [years, setYears] = useState<Record<string, YearRes>>({});
  const [session, setSession] = useState<Session>("normale");
  const [open, setOpen] = useState<Record<string, "enonce" | "correction" | undefined>>({});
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

  const toggle = (id: string, what: "enonce" | "correction") =>
    setOpen((o) => ({ ...o, [id]: o[id] === what ? undefined : what }));

  const yearInfo = index?.years.find((x) => x.annee === annee);
  const yearData = annee !== null ? years[`${filiere}-${annee}`] : undefined;
  const rows = yearData?.sessions.find((s) => s.session === session)?.exercises ?? [];

  return (
    <Surface className="mt-4 p-4">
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

      {!index && !error ? <ActivityIndicator className="mt-4" color={colors.brand} /> : null}

      {index && index.years.length === 0 ? (
        <Text className="mt-4 text-sm text-muted">{ar ? "لا توجد حوليات بعد." : "Aucune annale pour l'instant."}</Text>
      ) : null}

      {index && index.years.length > 0 ? (
        <View className="mt-4 flex-row flex-wrap gap-2">
          {index.years.map((y) => {
            const on = y.annee === annee;
            return (
              <Pressable
                key={y.annee}
                onPress={() => void pickYear(y.annee)}
                accessibilityRole="button"
                accessibilityState={{ selected: on }}
                className="rounded-full px-3.5 py-2 active:scale-[0.96]"
                style={{ backgroundColor: on ? colors.ink : colors.field }}
              >
                <Text className="text-[14px] font-semibold" style={{ color: on ? "#fff" : colors.ink }}>
                  {y.annee}
                </Text>
              </Pressable>
            );
          })}
        </View>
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
                    <PillButton active={open[h.id] === "enonce"} bg={colors.field} fg={colors.ink} onPress={() => toggle(h.id, "enonce")}>
                      {(c) => (
                        <>
                          <TextAa size={15} weight="bold" color={c} />
                          <Text className="text-[13px] font-semibold" style={{ color: c }}>{ar ? "النص" : "Énoncé"}</Text>
                        </>
                      )}
                    </PillButton>
                    {h.correction ? (
                      <PillButton
                        active={open[h.id] === "correction"}
                        activeBg="#15803d"
                        bg="rgba(21,127,59,0.15)"
                        fg="#166534"
                        onPress={() => toggle(h.id, "correction")}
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

                {open[h.id] ? (
                  <View className="mt-3 rounded-2xl bg-background p-1">
                    <MathMarkdown markdown={open[h.id] === "correction" ? h.correction ?? "" : h.enonce ?? ""} />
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
    </Surface>
  );
}
