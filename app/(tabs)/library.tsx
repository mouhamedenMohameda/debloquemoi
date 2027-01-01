/**
 * Bibliothèque BacUp : les meilleures ressources gratuites, triées pour le bac
 * C et D et les olympiades.
 *
 *   1er appui : « Bac C/D », « Cours » ou « Olympiades », puis un chapitre
 *               ou un concours (pastilles).
 *   2e appui  : un PDF, qui s'ouvre dans le lecteur de l'appli.
 *
 * Uniquement des fichiers PDF ouverts, de niveau lycée : pas de site web ni de
 * livre de prépa. Les catalogues (lib/libraryCatalog.ts, lib/bacPapers.ts,
 * lib/openCourses.ts, lib/olympiadPapers.ts) sont livrés avec l'appli : tout
 * se parcourt sans connexion. Chaque fiche est un lien crédité vers sa source.
 *
 * S'y ajoutent les cours et les sujets d'olympiades publiés depuis l'espace
 * admin du site (lib/libraryAjouts.ts), en tête de leur chapitre ou de leur
 * année ; la dernière liste reçue reste sur le téléphone pour le hors ligne.
 *
 * Et les vidéos par notion (lib/videos.ts, /admin/videos du site), en tête de
 * l'onglet Cours : une série par chapitre (components/video/SerieVideos.tsx).
 */
import { BookOpenText, Books, GraduationCap, MagnifyingGlass, Trophy, X } from "phosphor-react-native";
import { useFocusEffect } from "expo-router";
import { useCallback, useDeferredValue, useEffect, useMemo, useRef, useState } from "react";
import { Pressable, ScrollView, View, type ScrollViewInstance } from "react-native";

import { CourseCard } from "@/components/CourseCard";
import { LibraryCard } from "@/components/LibraryCard";
import { PaperRow } from "@/components/PaperRow";
import { TabScreen } from "@/components/TabScreen";
import { RangeesVideos, SerieChapitre, VideosTrouvees } from "@/components/video/SerieVideos";
import { Surface, Text, TextInput } from "@/components/ui";
import { loadAnnales } from "@/lib/annalesCache";
import { API_URL } from "@/lib/config";
import { useTranslation } from "@/lib/i18n";
import {
  bacPapersFor,
  CHAPTERS,
  chaptersWithCourses,
  COMPETITIONS,
  COURSE_SUBJECTS,
  coursesFor,
  coursesOfSubject,
  BAC_PAPERS,
  OLYMPIAD_PAPERS,
  OPEN_COURSES,
  papersFor,
  paperFileCount,
  resourcesFor,
  searchCourses,
  searchLibrary,
  searchPapers,
  TRACK_LABEL,
  type ChapterId,
  type CompetitionId,
  type CourseSubject,
  type LibraryTrack,
} from "@/lib/library";
import { AJOUTS_PATH, AJOUTS_VIDES, lireAjouts, type AjoutsBibliotheque } from "@/lib/libraryAjouts";
import { colors, shadowSoft } from "@/lib/theme";
import { useBlocageEcran } from "@/lib/blocageEcran";
import { useAbonnement } from "@/lib/videoAbo";
import { abonne, rappelFin } from "@/lib/videoAcces";
import { useSession } from "@/lib/useSession";
import { useFiliere } from "@/lib/invite";
import { telechargements } from "@/lib/videoFs";
import type { Suivi } from "@/lib/videoUi";
import { lireListe, pourSerie, videosDuChapitre, VIDEOS_FRAIS_MS, VIDEOS_PATH, type ResumeVideo } from "@/lib/videos";

export default function Library() {
  // Pas de capture ni d'enregistrement d'écran sur l'onglet Cours (appli 1.0.4 et plus).
  useBlocageEcran("cours");
  // Rappel 7 jours avant la fin de l'abonnement vidéos (sans prix ni paiement : aussi sur iPhone).
  const abo = useAbonnement();
  const finAbo = rappelFin(abo.etat, abo.maintenant);
  const { locale } = useTranslation();
  const ar = locale === "ar";
  // Série du compte, ou gardée sur le téléphone sans compte.
  const { filiere } = useFiliere();

  const [tab, setTab] = useState<Tab>("bac");
  const [subject, setSubject] = useState<CourseSubject>("maths");
  const [chapter, setChapter] = useState<ChapterId | null>(null);
  const [competition, setCompetition] = useState<CompetitionId>("mauritanie");
  const [query, setQuery] = useState("");
  const [ajouts, setAjouts] = useState<AjoutsBibliotheque>(AJOUTS_VIDES);

  // Ajouts publiés depuis l'admin du site : la copie du téléphone d'abord, puis le site.
  useEffect(() => {
    let off = false;
    loadAnnales<unknown>(AJOUTS_PATH, (data) => {
      if (!off) setAjouts(lireAjouts(data, API_URL));
    }).catch(() => {
      // Hors ligne sans copie, ou site injoignable : le catalogue livré avec l'appli suffit.
    });
    return () => {
      off = true;
    };
  }, []);
  // Vidéos par notion publiées depuis l'admin : même copie locale que les ajouts.
  const [videos, setVideos] = useState<ResumeVideo[]>([]);
  const [videosGardees, setVideosGardees] = useState<Set<string>>(new Set());
  // Relue à chaque retour sur l'onglet (et demandée au site si la copie a plus
  // de 30 s) : une vidéo publiée pendant que l'appli est ouverte apparaît sans
  // la fermer.
  useFocusEffect(
    useCallback(() => {
      let off = false;
      loadAnnales<unknown>(
        VIDEOS_PATH,
        (data) => {
          if (!off) setVideos(lireListe(data));
        },
        { freshMs: VIDEOS_FRAIS_MS },
      ).catch(() => {
        // Hors ligne sans copie : pas de vidéos à montrer.
      });
      return () => {
        off = true;
      };
    }, []),
  );
  // Vidéos réservées aux abonnés gardées sur le téléphone (téléchargées quand tout était ouvert) :
  // effacées dès que la liste du site les marque comme payantes, sauf pour un abonné.
  // L'état de l'abonnement gardé se lit après l'écran : le profil du compte (gardé aussi) tranche avant.
  const { user: compte, loading: compteEnCours } = useSession();
  const estAbonne = abonne(abo.etat, abo.maintenant) || !!compte?.video_sub_active;
  useEffect(() => {
    const t = telechargements();
    if (compteEnCours || estAbonne || !t || !videos.length || !videosGardees.size) return;
    const payantes = videos.filter((v) => !v.gratuite && videosGardees.has(v.id)).map((v) => v.id);
    if (!payantes.length) return;
    void Promise.all(payantes.map((id) => t.oublier(id).catch(() => 0))).then(() =>
      setVideosGardees((g) => new Set([...g].filter((id) => !payantes.includes(id)))),
    );
  }, [compteEnCours, estAbonne, videos, videosGardees]);

  // Au retour sur l'onglet : une vidéo vient peut-être d'être téléchargée, retirée ou regardée.
  const [suivis, setSuivis] = useState<Record<string, Suivi>>({});
  const idsVideos = videos.map((v) => v.id).join(",");
  useFocusEffect(
    useCallback(() => {
      let off = false;
      const t = telechargements();
      t?.gardees()
        .then((ids) => !off && setVideosGardees(new Set(ids)))
        .catch(() => undefined);
      if (t && idsVideos) {
        t.positions(idsVideos.split(","))
          .then((p) => !off && setSuivis(p))
          .catch(() => undefined);
      }
      return () => {
        off = true;
      };
    }, [idsVideos]),
  );
  const subjectVideosTous = useMemo(() => pourSerie(videos, filiere), [videos, filiere]);
  const subjectVideos = useMemo(() => pourSerie(videos, filiere).filter((v) => v.matiere === subject), [videos, filiere, subject]);
  const allCourses = useMemo(() => [...ajouts.cours, ...OPEN_COURSES], [ajouts.cours]);
  const olympiadPapers = useMemo(() => [...ajouts.olympiades, ...OLYMPIAD_PAPERS], [ajouts.olympiades]);
  // La liste se met à jour juste après la frappe : le clavier reste fluide.
  const shown = useDeferredValue(query);
  const searching = shown.trim().length > 0;
  const subjectCourses = useMemo(() => coursesOfSubject(subject, allCourses), [subject, allCourses]);
  const chapters = useMemo(() => {
    const ids = chaptersWithCourses(subjectCourses, subject);
    return CHAPTERS.filter((c) => ids.includes(c.id) || subjectVideos.some((v) => v.chapitre === c.id));
  }, [subjectCourses, subject, subjectVideos]);
  const bacPapers = useMemo(() => bacPapersFor(filiere), [filiere]);

  const resources = useMemo(() => {
    if (searching) return searchLibrary(shown);
    if (tab === "bac") return resourcesFor("bac", { filiere });
    return [];
  }, [searching, shown, tab, filiere]);
  const courses = useMemo(
    () => (searching ? searchCourses(shown, allCourses) : tab === "cours" ? coursesFor(chapter, subjectCourses) : []),
    [searching, shown, tab, chapter, subjectCourses, allCourses],
  );
  const papers = useMemo(() => {
    if (searching) return searchPapers(shown, [...BAC_PAPERS, ...olympiadPapers]).slice(0, 30);
    if (tab === "bac") return bacPapers;
    if (tab === "olympiades") return papersFor(competition, olympiadPapers);
    return [];
  }, [searching, shown, tab, competition, bacPapers, olympiadPapers]);
  const shownVideos = useMemo(() => {
    if (searching) {
      const q = shown.trim().toLowerCase();
      return pourSerie(videos, filiere).filter((v) => `${v.titre} ${v.titre_ar ?? ""}`.toLowerCase().includes(q)).slice(0, 10);
    }
    if (tab !== "cours") return [];
    if (chapter) return videosDuChapitre(subjectVideos, chapter);
    return CHAPTERS.flatMap((c) => videosDuChapitre(subjectVideos, c.id));
  }, [searching, shown, videos, filiere, tab, chapter, subjectVideos]);
  const empty = resources.length === 0 && courses.length === 0 && papers.length === 0 && shownVideos.length === 0;

  function pickTab(t: Tab) {
    setTab(t);
    setChapter(null);
  }

  function pickSubject(s: CourseSubject) {
    setSubject(s);
    setChapter(null);
  }

  return (
    <TabScreen>
      {finAbo !== null ? (
        <Surface className="mb-3 p-3">
          <Text className="text-[13px] leading-5 text-ink">
            {ar
              ? `ينتهي اشتراكك في الفيديوهات يوم ${new Date(finAbo).toLocaleDateString("ar")}.`
              : `Ton abonnement vidéos se termine le ${new Date(finAbo).toLocaleDateString("fr-FR", { day: "numeric", month: "long" })}.`}
          </Text>
        </Surface>
      ) : null}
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
        {query.trim() ? (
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

          {/* Bac : sujets de la série de l'élève */}
          {tab === "bac" ? (
            <Text className="mt-3 px-1 text-xs leading-[18px] text-muted">
              {ar
                ? `${bacPapers.length} موضوع باك موريتاني بصيغة PDF${filiere ? `، شعبة ${filiere}` : ""}، تُفتح مباشرة في التطبيق.`
                : `${bacPapers.length} sujets du bac mauritanien en PDF${filiere ? `, série ${filiere}` : ""}, qui s'ouvrent directement dans l'appli.`}
            </Text>
          ) : null}

          {tab === "cours" ? (
            <>
              {/* Matière : maths, physique-chimie ou SVT */}
              <View className="mt-3 flex-row gap-2">
                {COURSE_SUBJECTS.map((s) => (
                  <SubjectButton key={s.id} label={s.label[locale]} active={subject === s.id} onPress={() => pickSubject(s.id)} />
                ))}
              </View>
              {/* Chapitres : une seule ligne qui défile de côté */}
              <ChapitresDefilants
                items={[{ id: null, label: ar ? "كل الفصول" : "Tous les chapitres" }, ...chapters.map((c) => ({ id: c.id, label: c.label[locale] }))]}
                actif={chapter}
                onChoisir={setChapter}
              />
            </>
          ) : null}

          {tab === "olympiades" ? (
            <>
              <View className="mt-3 flex-row flex-wrap gap-2">
                {COMPETITIONS.map((c) => (
                  <SectionChip key={c.id} label={c.label[locale]} active={competition === c.id} onPress={() => setCompetition(c.id)} />
                ))}
              </View>
              <Text className="mt-2 px-1 text-xs leading-[18px] text-muted">
                {ar
                  ? `${paperFileCount(olympiadPapers)} ملف PDF يُفتح مباشرة في التطبيق، من موقع مصدره.`
                  : `${paperFileCount(olympiadPapers)} PDF qui s'ouvrent directement dans l'appli, depuis le site de leur source.`}
              </Text>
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

        {/* Recueils corrigés du bac (onglet Bac C/D) */}
        {resources.map((r, i) => (
          <View key={r.id} className="gap-1.5">
            {i === 0 ? (
              <GroupLabel text={searching ? `${TRACK_LABEL[r.track][locale]} · ${ar ? "مجموعات مصححة" : "Recueils corrigés"}` : ar ? "مجموعات مصححة" : "Recueils corrigés"} />
            ) : null}
            <LibraryCard resource={r} />
          </View>
        ))}

        {/* Sujets du bac et d'olympiades en PDF, par année */}
        {papers.map((p, i) => (
          <View key={p.id} className="gap-1.5">
            {searching ? (
              i === 0 ? <GroupLabel text={ar ? "مواضيع PDF" : "Sujets en PDF"} /> : null
            ) : i === 0 || papers[i - 1].year !== p.year ? (
              <GroupLabel text={p.yearLabel ?? String(p.year)} />
            ) : null}
            <PaperRow paper={p} showYear={searching} />
          </View>
        ))}

        {/* Vidéos par notion, avant les cours : la série du chapitre, ou une rangée par chapitre */}
        {shownVideos.length ? (
          searching ? (
            <View className="gap-1.5">
              <GroupLabel text={ar ? "فيديوهات" : "Vidéos"} />
              <VideosTrouvees videos={shownVideos} tous={subjectVideosTous} suivis={suivis} gardees={videosGardees} />
            </View>
          ) : chapter ? (
            <SerieChapitre chapitre={chapter} videos={shownVideos} suivis={suivis} gardees={videosGardees} />
          ) : (
            <View className="mb-2">
              <RangeesVideos videos={shownVideos} suivis={suivis} gardees={videosGardees} onVoirTout={setChapter} />
            </View>
          )
        ) : null}

        {/* Les cours PDF, sous les vidéos */}
        {tab === "cours" && !searching && courses.length ? (
          <Text className="px-1 text-xs leading-[18px] text-muted">
            {subject === "maths"
              ? ar
                ? `${subjectCourses.length} درساً مجانياً بصيغة PDF وبالفرنسية: دروس BacUp أولاً، ثم دروس تحت رخصة حرة. اسم المؤلف تحت كل درس.`
                : `${subjectCourses.length} cours gratuits en PDF, en français : d'abord les cours BacUp, puis des cours sous licence libre. L'auteur est indiqué sous chaque cours.`
              : ar
                ? `${subjectCourses.length} دروس BacUp مجانية بصيغة PDF وبالفرنسية، درس لكل فصل، مع مواضيع الباك الموريتاني.`
                : `${subjectCourses.length} cours BacUp gratuits en PDF, en français, un par chapitre, avec les vrais sujets du bac mauritanien.`}
          </Text>
        ) : null}

        {/* Cours BacUp et cours libres, groupés par chapitre */}
        {courses.map((c, i) => {
          const ch = chapter ?? c.chapters[0];
          const prev = courses[i - 1];
          const newGroup = !chapter && (i === 0 || prev.chapters[0] !== c.chapters[0]);
          return (
            <View key={c.id} className="gap-1.5">
              {searching ? (
                i === 0 ? <GroupLabel text={ar ? "دروس" : "Cours"} /> : null
              ) : newGroup ? (
                <GroupLabel text={CHAPTERS.find((x) => x.id === ch)?.label[locale] ?? ""} />
              ) : null}
              <CourseCard course={c} />
            </View>
          );
        })}

      </View>

      <Text className="mt-5 px-1 text-center text-[11px] leading-4 text-muted">
        {ar
          ? "كل بطاقة تفتح ملف PDF من موقع مصدره، دون كلمة سر. المكتبة تعمل دون اتصال، وفتح الملف فقط يستهلك بياناتك."
          : "Chaque fiche ouvre un PDF depuis le site de sa source, sans mot de passe. La bibliothèque se consulte sans connexion ; seule l'ouverture d'un fichier utilise tes données."}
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

/** Bouton de matière (Maths, Physique-chimie, SVT) : trois boutons de même largeur. */
function SubjectButton({ label, active, onPress }: { label: string; active: boolean; onPress: () => void }) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{ selected: active }}
      className="flex-1 items-center justify-center rounded-2xl px-2 py-2.5 active:scale-[0.97]"
      style={{
        backgroundColor: active ? "rgba(194,65,12,0.1)" : "rgba(255,255,255,0.9)",
        borderWidth: 1,
        borderColor: active ? colors.brand : colors.line,
      }}
    >
      <Text numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.8} className="text-center text-[13px] font-bold" style={{ color: active ? colors.brand : colors.ink }}>
        {label}
      </Text>
    </Pressable>
  );
}

/**
 * Chapitres sur une seule ligne qui défile de côté (13 chapitres de maths en
 * pastilles prenaient la moitié de l'écran). La pastille choisie reste visible.
 */
function ChapitresDefilants({ items, actif, onChoisir }: { items: { id: ChapterId | null; label: string }[]; actif: ChapterId | null; onChoisir: (c: ChapterId | null) => void }) {
  const ref = useRef<ScrollViewInstance | null>(null);
  const places = useRef(new Map<string, { x: number; w: number }>());
  const largeur = useRef(0);
  const cle = actif ?? "tous";
  const centrer = useCallback(
    (anime: boolean) => {
      const p = places.current.get(cle);
      if (!p || !largeur.current) return;
      ref.current?.scrollTo({ x: Math.max(0, p.x + p.w / 2 - largeur.current / 2), animated: anime });
    },
    [cle],
  );
  useEffect(() => centrer(true), [centrer]);
  return (
    <ScrollView
      ref={ref}
      horizontal
      showsHorizontalScrollIndicator={false}
      onLayout={(e) => (largeur.current = e.nativeEvent.layout.width)}
      className="mt-3"
      style={{ marginHorizontal: -16 }}
      contentContainerStyle={{ paddingHorizontal: 16, gap: 8 }}
    >
      {items.map((c) => (
        <View
          key={c.id ?? "tous"}
          onLayout={(e) => {
            places.current.set(c.id ?? "tous", { x: e.nativeEvent.layout.x, w: e.nativeEvent.layout.width });
            if ((c.id ?? "tous") === cle) centrer(false);
          }}
        >
          <SectionChip label={c.label} active={actif === c.id} onPress={() => onChoisir(c.id)} />
        </View>
      ))}
    </ScrollView>
  );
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
