/**
 * Bibliothèque BacUp : les meilleures ressources gratuites, triées pour le bac
 * C et D et les olympiades.
 *
 *   1er appui : « Bac C/D », « Cours » ou « Olympiades », puis une rubrique,
 *               un chapitre ou un concours (pastilles).
 *   2e appui  : une fiche ; un PDF s'ouvre dans le lecteur de l'appli, un site
 *               dans le navigateur intégré.
 *
 * Les catalogues (lib/libraryCatalog.ts, lib/openCourses.ts,
 * lib/olympiadPapers.ts) sont livrés avec l'appli : tout se parcourt sans
 * connexion. Chaque fiche est un lien crédité vers sa source.
 */
import { BookOpenText, Books, GraduationCap, MagnifyingGlass, Trophy, X } from "phosphor-react-native";
import { useMemo, useState } from "react";
import { Pressable, View } from "react-native";

import { CourseCard } from "@/components/CourseCard";
import { LibraryCard } from "@/components/LibraryCard";
import { PaperRow } from "@/components/PaperRow";
import { TabScreen } from "@/components/TabScreen";
import { Surface, Text, TextInput } from "@/components/ui";
import { useTranslation } from "@/lib/i18n";
import {
  CHAPTERS,
  COMPETITIONS,
  coursesFor,
  OPEN_COURSES,
  papersFor,
  paperFileCount,
  resourcesFor,
  searchCourses,
  searchLibrary,
  searchPapers,
  SECTION_LABEL,
  SECTION_ORDER,
  TRACK_LABEL,
  type ChapterId,
  type CompetitionId,
  type LibrarySection,
  type LibraryTrack,
} from "@/lib/library";
import { colors, shadowSoft } from "@/lib/theme";
import { useSession } from "@/lib/useSession";

export default function Library() {
  const { locale } = useTranslation();
  const ar = locale === "ar";
  const { user } = useSession();
  const filiere = user?.bac_filiere === "C" || user?.bac_filiere === "D" ? user.bac_filiere : null;

  const [tab, setTab] = useState<Tab>("bac");
  const [section, setSection] = useState<LibrarySection | null>(null);
  const [chapter, setChapter] = useState<ChapterId | null>(null);
  /** Olympiades : « pdf » (sujets PDF, par défaut) ou une rubrique de sites. */
  const [olyView, setOlyView] = useState<"pdf" | LibrarySection | null>("pdf");
  const [competition, setCompetition] = useState<CompetitionId>("mauritanie");
  const [query, setQuery] = useState("");
  const searching = query.trim().length > 0;

  const track: LibraryTrack | null = tab === "cours" ? null : tab;
  const resources = useMemo(() => {
    if (searching) return searchLibrary(query);
    if (tab === "bac") return resourcesFor("bac", { section, filiere });
    if (tab === "olympiades" && olyView !== "pdf") return resourcesFor("olympiades", { section: olyView });
    return [];
  }, [searching, query, tab, section, olyView, filiere]);
  const courses = useMemo(
    () => (searching ? searchCourses(query) : tab === "cours" ? coursesFor(chapter) : []),
    [searching, query, tab, chapter],
  );
  const papers = useMemo(
    () => (searching ? searchPapers(query).slice(0, 30) : tab === "olympiades" && olyView === "pdf" ? papersFor(competition) : []),
    [searching, query, tab, olyView, competition],
  );
  const empty = resources.length === 0 && courses.length === 0 && papers.length === 0;

  function pickTab(t: Tab) {
    setTab(t);
    setSection(null);
    setChapter(null);
    setOlyView("pdf");
  }

  return (
    <TabScreen>
      {/* En-tête */}
      <View className="flex-row items-center gap-3">
        <View className="h-12 w-12 items-center justify-center rounded-[17px]" style={{ backgroundColor: "rgba(194,65,12,0.1)" }}>
          <Books size={26} weight="duotone" color={colors.brand} />
        </View>
        <View className="min-w-0 flex-1">
          <Text className="text-2xl font-extrabold text-ink">{ar ? "مكتبة BacUp" : "Bibliothèque"}</Text>
          <Text className="text-[13px] text-muted">
            {ar
              ? "أفضل المراجع المجانية، مرتّبة للباك C و D والأولمبياد."
              : "Les meilleures ressources gratuites, triées pour le bac C et D et les olympiades."}
          </Text>
        </View>
      </View>

      {/* Recherche */}
      <View className="mt-5 flex-row items-center rounded-[19px] bg-white/90 ps-4 pe-2" style={shadowSoft}>
        <MagnifyingGlass size={20} weight="bold" color={colors.fieldIcon} />
        <TextInput
          value={query}
          onChangeText={setQuery}
          returnKeyType="search"
          accessibilityLabel={ar ? "ابحث في المكتبة" : "Chercher dans la bibliothèque"}
          placeholder={ar ? "تكامل، الأولمبياد الإفريقية 2015…" : "Intégrale, PAMO 2015…"}
          placeholderTextColor={colors.placeholder}
          className="flex-1 px-3 py-4 text-[15px] text-ink"
          style={{ outlineStyle: "none" } as object}
        />
        {searching ? (
          <Pressable
            onPress={() => setQuery("")}
            accessibilityLabel={ar ? "مسح البحث" : "Effacer la recherche"}
            className="h-10 w-10 items-center justify-center rounded-full active:bg-ink/5"
          >
            <X size={16} weight="bold" color={colors.muted} />
          </Pressable>
        ) : null}
      </View>

      {searching ? null : (
        <>
          {/* Objectif : Bac C/D, cours libres ou olympiades */}
          <View className="mt-5 flex-row gap-1.5 rounded-[20px] p-1.5" style={{ backgroundColor: colors.field }}>
            {(["bac", "cours", "olympiades"] as const).map((t) => {
              const active = tab === t;
              const Ico = t === "bac" ? GraduationCap : t === "cours" ? BookOpenText : Trophy;
              return (
                <Pressable
                  key={t}
                  onPress={() => pickTab(t)}
                  accessibilityRole="tab"
                  accessibilityState={{ selected: active }}
                  className="flex-1 flex-row items-center justify-center gap-1.5 rounded-2xl px-1 py-3 active:scale-[0.98]"
                  style={active ? { backgroundColor: "#fff", ...shadowSoft } : undefined}
                >
                  <Ico size={18} weight={active ? "fill" : "regular"} color={active ? colors.brand : colors.muted} />
                  <Text numberOfLines={1} className="text-[14px] font-bold" style={{ color: active ? colors.ink : colors.muted }}>
                    {TAB_LABEL[t][locale]}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          {/* Rubriques, chapitres ou concours */}
          {tab === "bac" ? (
            <View className="mt-3 flex-row flex-wrap gap-2">
              <SectionChip label={ar ? "الكل" : "Tout"} active={section === null} onPress={() => setSection(null)} />
              {SECTION_ORDER.bac.map((s) => (
                <SectionChip key={s} label={SECTION_LABEL[s][locale]} active={section === s} onPress={() => setSection(s)} />
              ))}
            </View>
          ) : null}
          {tab === "bac" && filiere ? (
            <Text className="mt-2 px-1 text-xs text-muted">
              {ar ? `الحوليات المعروضة: شعبة ${filiere}.` : `Annales affichées : série ${filiere}.`}
            </Text>
          ) : null}

          {tab === "cours" ? (
            <>
              <View className="mt-3 flex-row flex-wrap gap-2">
                <SectionChip label={ar ? "كل الفصول" : "Tous les chapitres"} active={chapter === null} onPress={() => setChapter(null)} />
                {CHAPTERS.map((c) => (
                  <SectionChip key={c.id} label={c.label[locale]} active={chapter === c.id} onPress={() => setChapter(c.id)} />
                ))}
              </View>
              <Text className="mt-2 px-1 text-xs leading-[18px] text-muted">
                {ar
                  ? `${OPEN_COURSES.length} درساً مجانياً بالفرنسية تحت رخصة حرة. اسم المؤلف والرخصة تحت كل درس.`
                  : `${OPEN_COURSES.length} cours gratuits en français, sous licence libre. L'auteur et la licence sont sous chaque cours.`}
              </Text>
            </>
          ) : null}

          {tab === "olympiades" ? (
            <>
              <View className="mt-3 flex-row flex-wrap gap-2">
                <SectionChip label={ar ? "مواضيع PDF" : "Sujets PDF"} active={olyView === "pdf"} onPress={() => setOlyView("pdf")} />
                {SECTION_ORDER.olympiades.map((s) => (
                  <SectionChip key={s} label={SECTION_LABEL[s][locale]} active={olyView === s} onPress={() => setOlyView(s)} />
                ))}
              </View>
              {olyView === "pdf" ? (
                <>
                  <View className="mt-3 flex-row flex-wrap gap-2">
                    {COMPETITIONS.map((c) => (
                      <SectionChip key={c.id} label={c.label[locale]} active={competition === c.id} onPress={() => setCompetition(c.id)} tone="soft" />
                    ))}
                  </View>
                  <Text className="mt-2 px-1 text-xs leading-[18px] text-muted">
                    {ar
                      ? `${paperFileCount()} ملف PDF يُفتح مباشرة في التطبيق، من موقع مصدره.`
                      : `${paperFileCount()} PDF qui s'ouvrent directement dans l'appli, depuis le site de leur source.`}
                  </Text>
                </>
              ) : null}
            </>
          ) : null}
        </>
      )}

      {/* Fiches */}
      <View className="mt-4 gap-3">
        {empty ? (
          <Surface className="flex-row items-center gap-3 p-4">
            <MagnifyingGlass size={22} weight="duotone" color={colors.muted} />
            <Text className="flex-1 text-sm text-muted">
              {ar ? "لا توجد مراجع بهذه الكلمات." : "Aucune ressource ne correspond à ces mots."}
            </Text>
          </Surface>
        ) : null}

        {/* Sujets d'olympiades en PDF, par année */}
        {papers.map((p, i) => (
          <View key={p.id} className="gap-1.5">
            {searching ? (
              i === 0 ? <GroupLabel text={ar ? "مواضيع الأولمبياد PDF" : "Sujets d'olympiades en PDF"} /> : null
            ) : i === 0 || papers[i - 1].year !== p.year ? (
              <GroupLabel text={p.yearLabel ?? String(p.year)} />
            ) : null}
            <PaperRow paper={p} showYear={searching} />
          </View>
        ))}
        {tab === "olympiades" && olyView === "pdf" && !searching && competition === "pamo" ? (
          <Text className="px-1 text-xs leading-[18px] text-muted">
            {ar
              ? "مواضيع الأولمبياد الإفريقية من 2000 إلى 2019 لا توجد بصيغة PDF: تجدها في «المسابقات» عبر AoPS Wiki."
              : "Le PAMO de 2000 à 2019 n'existe pas en PDF : tu le trouves dans « Concours », via AoPS Wiki."}
          </Text>
        ) : null}

        {/* Cours libres, groupés par chapitre */}
        {courses.map((c, i) => {
          const ch = chapter ?? c.chapters[0];
          const prev = courses[i - 1];
          const newGroup = !chapter && (i === 0 || prev.chapters[0] !== c.chapters[0]);
          return (
            <View key={c.id} className="gap-1.5">
              {searching ? (
                i === 0 ? <GroupLabel text={ar ? "دروس مفتوحة" : "Cours libres"} /> : null
              ) : newGroup ? (
                <GroupLabel text={CHAPTERS.find((x) => x.id === ch)?.label[locale] ?? ""} />
              ) : null}
              <CourseCard course={c} />
            </View>
          );
        })}

        {/* Sites et documents de la Bibliothèque */}
        {resources.map((r) => (
          <View key={r.id} className="gap-1.5">
            {searching || (track === "bac" && section === null) ? (
              <GroupLabel text={`${searching ? `${TRACK_LABEL[r.track][locale]} · ` : ""}${SECTION_LABEL[r.section][locale]}`} />
            ) : null}
            <LibraryCard resource={r} />
          </View>
        ))}
      </View>

      <Text className="mt-5 px-1 text-center text-[11px] leading-4 text-muted">
        {ar
          ? "كل بطاقة تفتح ملف مصدرها أو موقعه. المكتبة تعمل دون اتصال، وفتح المرجع فقط يستهلك بياناتك."
          : "Chaque fiche ouvre le fichier ou le site de sa source. La bibliothèque se consulte sans connexion ; seule l'ouverture d'une ressource utilise tes données."}
      </Text>
    </TabScreen>
  );
}

type Tab = LibraryTrack | "cours";

const TAB_LABEL: Record<Tab, { fr: string; ar: string }> = {
  bac: TRACK_LABEL.bac,
  cours: { fr: "Cours", ar: "دروس" },
  olympiades: TRACK_LABEL.olympiades,
};

function GroupLabel({ text }: { text: string }) {
  return <Text className="mt-1 px-1 text-[11px] font-bold uppercase tracking-wide text-muted">{text}</Text>;
}

function SectionChip({
  label,
  active,
  onPress,
  tone = "dark",
}: {
  label: string;
  active: boolean;
  onPress: () => void;
  tone?: "dark" | "soft";
}) {
  const on = tone === "dark" ? colors.ink : colors.brand;
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{ selected: active }}
      className="rounded-full px-4 py-2 active:scale-[0.96]"
      style={{ backgroundColor: active ? on : "rgba(255,255,255,0.9)", borderWidth: 1, borderColor: active ? on : colors.line }}
    >
      <Text className="text-[13px] font-semibold" style={{ color: active ? "#fff" : colors.ink }}>
        {label}
      </Text>
    </Pressable>
  );
}
