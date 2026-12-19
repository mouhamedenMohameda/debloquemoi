/**
 * Vue élève d'un chapitre (mobile) : pour chaque notion, les années où elle est
 * tombée au bac, le cours validé et les exercices avec leur correction.
 * L'énoncé retapé en KaTeX n'est pas montré : le sujet s'ouvre en PDF. En SVT,
 * la correction rédigée non plus (aucune n'est encore vérifiée).
 * Équivalent de src/components/ChapterView.tsx du site, en mode « compact ».
 *
 * Les formules sont rendues par MathMarkdown (une WebView par bloc) : on ne
 * les monte qu'à l'ouverture d'un bloc pour garder l'écran léger.
 */
import { BookOpen, CalendarBlank, CaretDown, Eye, EyeSlash, FileText, ListBullets } from "phosphor-react-native";
import { useState, type ReactNode } from "react";
import { Pressable, View } from "react-native";

import { AnnalePdfLinks } from "@/components/AnnalePdfLinks";
import { MathMarkdown } from "@/components/MathMarkdown";
import { Surface, Text } from "@/components/ui";
import { mathSujetLocal, pdfLinks } from "@/lib/annaleSujets";
import { useTranslation } from "@/lib/i18n";
import { colors } from "@/lib/theme";

export type Occurrence = {
  id: string;
  annee: number;
  session: string;
  exercice_numero: string | number;
  chapitre: string;
  correction: string | null;
  sujets_pdf?: unknown;
  corriges_pdf?: unknown;
};

export type ChapterNotion = {
  notion_id: string;
  label: string;
  lesson: string | null;
  years: number[];
  occurrences: Occurrence[];
};

export function sessionLabel(s: string, ar: boolean): string {
  const compl = /compl/i.test(s);
  if (ar) return compl ? "الدورة التكميلية" : "الدورة العادية";
  return compl ? "session complémentaire" : "session normale";
}

/** Petit bouton arrondi (« pill » du site), coloré ou plein quand il est actif. */
export function PillButton({
  active,
  activeBg = colors.ink,
  bg,
  fg,
  onPress,
  children,
}: {
  active: boolean;
  activeBg?: string;
  bg: string;
  fg: string;
  onPress: () => void;
  children: (color: string) => ReactNode;
}) {
  const color = active ? "#fff" : fg;
  return (
    <Pressable
      onPress={onPress}
      className="flex-row items-center gap-1.5 self-start rounded-full px-3 py-1.5 active:scale-[0.96]"
      style={{ backgroundColor: active ? activeBg : bg }}
    >
      {children(color)}
    </Pressable>
  );
}

function OccurrenceRow({ o, filiere, matiereId }: { o: Occurrence; filiere?: string; matiereId?: string }) {
  const { locale } = useTranslation();
  const ar = locale === "ar";
  const [open, setOpen] = useState(false);
  const [showCorrection, setShowCorrection] = useState(false);
  return (
    <View className="overflow-hidden rounded-2xl bg-background">
      <Pressable
        onPress={() => setOpen((v) => !v)}
        accessibilityLabel={open ? (ar ? "إخفاء" : "Masquer") : ar ? "عرض" : "Voir"}
        className="flex-row items-center gap-3 px-3 py-2.5"
      >
        <FileText size={18} weight="duotone" color={colors.brand} />
        <Text className="flex-1 text-sm font-semibold text-ink">
          {ar
            ? `باك ${o.annee} · ${sessionLabel(o.session, true)} · التمرين ${o.exercice_numero}`
            : `Bac ${o.annee} · ${sessionLabel(o.session, false)} · Exercice ${o.exercice_numero}`}
        </Text>
        <View style={{ transform: [{ rotate: open ? "180deg" : "0deg" }] }}>
          <CaretDown size={16} weight="bold" color={colors.muted} />
        </View>
      </Pressable>
      {open ? (
        <View className="border-t border-line bg-white px-2 py-3">
          {(() => {
            const sent = pdfLinks(o.sujets_pdf);
            const local = sent.length === 0 && matiereId === "math" && filiere ? mathSujetLocal(filiere, o.annee, o.session) : null;
            const sujets = local ? [local] : sent;
            const corriges = pdfLinks(o.corriges_pdf);
            return sujets.length + corriges.length > 0 ? (
              <View className="flex-row flex-wrap gap-2 px-2">
                <AnnalePdfLinks
                  sujets={sujets}
                  corriges={corriges}
                  title={`Bac ${filiere ?? ""} ${o.annee} ${/compl/i.test(o.session) ? "SC" : "SN"}`}
                />
              </View>
            ) : (
              <Text className="px-2 text-xs text-muted">
                {ar ? "الموضوع بصيغة PDF غير متوفر بعد." : "Sujet en PDF pas encore disponible."}
              </Text>
            );
          })()}
          {o.correction && matiereId !== "svt" ? (
            <View className="mt-3 px-2">
              <PillButton active={false} bg="rgba(21,127,59,0.15)" fg="#166534" onPress={() => setShowCorrection((v) => !v)}>
                {(c) => (
                  <>
                    {showCorrection ? <EyeSlash size={14} weight="bold" color={c} /> : <Eye size={14} weight="bold" color={c} />}
                    <Text className="text-[13px] font-semibold" style={{ color: c }}>
                      {showCorrection
                        ? ar ? "إخفاء التصحيح" : "Masquer la correction"
                        : ar ? "عرض التصحيح" : "Voir la correction"}
                    </Text>
                  </>
                )}
              </PillButton>
              {showCorrection ? (
                <View className="mt-3 rounded-2xl bg-background p-1">
                  <MathMarkdown markdown={o.correction} />
                </View>
              ) : null}
            </View>
          ) : (
            <Text className="mt-3 px-2 text-xs text-muted">
              {ar ? "التصحيح غير متوفر بعد." : "Correction pas encore disponible."}
            </Text>
          )}
        </View>
      ) : null}
    </View>
  );
}

/** `filiere`, `matiereId` : pour le sujet de maths de secours et pour cacher les corrections de SVT. */
export function ChapterView({ notions, filiere, matiereId }: { notions: ChapterNotion[]; filiere?: string; matiereId?: string }) {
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

  if (notions.length === 0) {
    return <Text className="text-sm text-muted">{ar ? "لا توجد مفاهيم محددة لهذا الفصل." : "Aucune notion retenue pour ce chapitre."}</Text>;
  }

  return (
    <View className="gap-4">
      {notions.map((n) => {
        const lessonOpen = openLesson === n.notion_id;
        const listOpen = openList.has(n.notion_id);
        return (
          <Surface key={n.notion_id} className="p-5">
            <Text className="text-base font-bold text-ink">{n.label}</Text>

            {n.years.length > 0 ? (
              <View className="mt-2 flex-row flex-wrap items-center gap-1.5">
                <CalendarBlank size={16} weight="duotone" color={colors.muted} />
                {n.years.map((y) => (
                  <View key={y} className="rounded-full px-2.5 py-1" style={{ backgroundColor: "rgba(194,65,12,0.1)" }}>
                    <Text className="text-xs font-bold text-brand" style={{ fontVariant: ["tabular-nums"] }}>
                      {y}
                    </Text>
                  </View>
                ))}
              </View>
            ) : (
              <Text className="mt-2 text-xs text-muted">
                {ar ? "لا يوجد تمرين باكالوريا متاح لهذا المفهوم." : "Aucun exercice de bac disponible pour cette notion."}
              </Text>
            )}

            {n.lesson || n.occurrences.length > 0 ? (
              <View className="mt-4 flex-row flex-wrap gap-2">
                {n.lesson ? (
                  <PillButton
                    active={lessonOpen}
                    bg="rgba(255,210,63,0.2)"
                    fg="#b45309"
                    onPress={() => setOpenLesson(lessonOpen ? null : n.notion_id)}
                  >
                    {(c) => (
                      <>
                        <BookOpen size={15} weight="fill" color={c} />
                        <Text className="text-[13px] font-semibold" style={{ color: c }}>
                          {lessonOpen ? (ar ? "إغلاق الدرس" : "Fermer") : ar ? "الدرس" : "Cours"}
                        </Text>
                      </>
                    )}
                  </PillButton>
                ) : null}
                {n.occurrences.length > 0 ? (
                  <PillButton active={listOpen} bg="rgba(194,65,12,0.1)" fg={colors.brand} onPress={() => toggleList(n.notion_id)}>
                    {(c) => (
                      <>
                        <ListBullets size={15} weight="bold" color={c} />
                        <Text className="text-[13px] font-semibold" style={{ color: c }}>
                          {ar ? "تمارين" : "Exercices"}
                        </Text>
                        <View className="rounded-full px-1.5" style={{ backgroundColor: "rgba(255,255,255,0.25)" }}>
                          <Text className="text-[12px] font-semibold" style={{ color: c, fontVariant: ["tabular-nums"] }}>
                            {n.occurrences.length}
                          </Text>
                        </View>
                      </>
                    )}
                  </PillButton>
                ) : null}
              </View>
            ) : null}

            {n.lesson && lessonOpen ? (
              <View className="mt-3 rounded-2xl bg-background p-1">
                <MathMarkdown markdown={n.lesson} />
              </View>
            ) : null}
            {listOpen ? (
              <View className="mt-3 gap-2">
                {n.occurrences.map((o) => (
                  <OccurrenceRow key={o.id} o={o} filiere={filiere} matiereId={matiereId} />
                ))}
              </View>
            ) : null}
          </Surface>
        );
      })}
    </View>
  );
}
