/**
 * Les vidéos par notion dans la Bibliothèque (onglet Cours) :
 *
 *   - un chapitre choisi : la série en tête (où reprendre, combien de vidéos
 *     vues), puis la liste numérotée, repliée au-delà de 6 vidéos ;
 *   - « Tous les chapitres » : une rangée qui défile de côté par chapitre,
 *     pour que 70 vidéos tiennent en quelques lignes ;
 *   - la recherche : des lignes simples.
 */
import { router } from "expo-router";
import { CaretDown, CaretLeft, CaretRight, CheckCircle, DownloadSimple, Play } from "phosphor-react-native";
import { memo, useMemo, useState } from "react";
import { I18nManager, Pressable, ScrollView, View } from "react-native";

import { BrandGradient, Surface, Text } from "@/components/ui";
import { VideoThumb } from "@/components/video/VideoThumb";
import { useTranslation } from "@/lib/i18n";
import { CHAPTERS, type ChapterId } from "@/lib/openCourses";
import { colors, shadowBrand } from "@/lib/theme";
import { aReprendre, dureeCourte, etatDe, nombreVues, serie, visibles, type Suivi } from "@/lib/videoUi";
import { titreDe, type ResumeVideo } from "@/lib/videos";

type Suivis = Record<string, Suivi | null | undefined>;

function ouvrir(id: string) {
  router.push({ pathname: "/video/[id]", params: { id } });
}

const Fleche = () => (I18nManager.isRTL ? CaretLeft : CaretRight);

// ── Un chapitre : la série ───────────────────────────────────────────────────

export function SerieChapitre({ chapitre, videos, suivis, gardees }: { chapitre: ChapterId; videos: ResumeVideo[]; suivis: Suivis; gardees: Set<string> }) {
  const { locale } = useTranslation();
  const ar = locale === "ar";
  const [tout, setTout] = useState(false);
  const liste = useMemo(() => serie(videos, chapitre), [videos, chapitre]);
  const reprise = aReprendre(liste, suivis);
  const vues = nombreVues(liste, suivis);
  const total = liste.reduce((s, v) => s + v.duree, 0);
  const montrees = visibles(liste, 5, tout, reprise?.video.id);
  const label = CHAPTERS.find((c) => c.id === chapitre)?.label[locale] ?? "";
  const F = Fleche();
  if (!liste.length || !reprise) return null;

  const action =
    reprise.etat === "commencee" ? (ar ? "متابعة" : "Reprendre") : reprise.etat === "vue" ? (ar ? "إعادة السلسلة" : "Revoir la série") : vues ? (ar ? "الفيديو التالي" : "Vidéo suivante") : ar ? "ابدأ السلسلة" : "Commencer la série";
  const rangReprise = liste.indexOf(reprise.video) + 1;

  return (
    <View className="gap-3">
      {/* Tête de série */}
      <View style={[shadowBrand, { borderRadius: 28 }]}>
        <BrandGradient style={{ borderRadius: 28, padding: 20, overflow: "hidden" }}>
          <View style={{ position: "absolute", width: 220, height: 220, borderRadius: 110, top: -110, right: -70, backgroundColor: "rgba(255,255,255,0.08)" }} />
          <View className="flex-row items-center justify-between">
            <Text className="text-[11px] font-bold uppercase tracking-widest" style={{ color: "rgba(255,255,255,0.75)" }}>
              {ar ? "سلسلة فيديو" : "Série vidéo"}
            </Text>
            <View className="rounded-full px-2.5 py-1" style={{ backgroundColor: "rgba(255,255,255,0.16)" }}>
              <Text className="text-[11px] font-bold" style={{ color: "#fff" }}>
                {ar ? `${liste.length} فيديو` : `${liste.length} vidéo${liste.length > 1 ? "s" : ""}`}
              </Text>
            </View>
          </View>
          <Text className="mt-2 text-[24px] font-extrabold leading-[29px]" style={{ color: "#fff" }}>
            {label}
          </Text>
          <Text className="mt-1 text-[13px] font-semibold" style={{ color: "rgba(255,255,255,0.82)" }}>
            {[dureeCourte(total, ar), ar ? `شوهد ${vues} من ${liste.length}` : `${vues} vue${vues > 1 ? "s" : ""} sur ${liste.length}`].join(" · ")}
          </Text>
          <View className="mt-3 h-1.5 overflow-hidden rounded-full" style={{ backgroundColor: "rgba(255,255,255,0.22)" }}>
            <View className="h-full rounded-full" style={{ width: `${Math.round((100 * vues) / liste.length)}%`, backgroundColor: "#fff" }} />
          </View>

          <Pressable
            onPress={() => ouvrir(reprise.video.id)}
            accessibilityRole="button"
            accessibilityLabel={`${action} : ${titreDe(reprise.video, ar)}`}
            className="mt-4 flex-row items-center gap-3 rounded-[20px] bg-white p-2 pe-4 active:scale-[0.98]"
          >
            <View className="h-11 w-11 items-center justify-center rounded-2xl" style={{ backgroundColor: colors.brand }}>
              <Play size={18} weight="fill" color="#fff" />
            </View>
            <View className="min-w-0 flex-1">
              <Text className="text-[14px] font-extrabold text-ink">{action}</Text>
              <Text numberOfLines={1} className="text-[12px] text-muted">
                {`${String(rangReprise).padStart(2, "0")} · ${titreDe(reprise.video, ar)}`}
              </Text>
            </View>
            <F size={16} weight="bold" color={colors.muted} />
          </Pressable>
        </BrandGradient>
      </View>

      {/* La liste numérotée */}
      <Surface className="p-1.5">
        {montrees.map((v, i) => (
          <View key={v.id}>
            {i > 0 ? <View className="mx-3 h-px" style={{ backgroundColor: colors.line }} /> : null}
            <LigneVideo video={v} rang={liste.indexOf(v) + 1} suivi={suivis[v.id]} horsLigne={gardees.has(v.id)} enCours={v.id === reprise.video.id && reprise.etat === "commencee"} />
          </View>
        ))}
        {montrees.length < liste.length ? (
          <Pressable onPress={() => setTout(true)} accessibilityRole="button" className="mt-1 flex-row items-center justify-center gap-1.5 rounded-[22px] py-3 active:bg-ink/5">
            <Text className="text-[13px] font-bold" style={{ color: colors.brand }}>
              {ar ? `عرض ${liste.length - montrees.length} فيديوهات أخرى` : `Voir les ${liste.length - montrees.length} autres vidéos`}
            </Text>
            <CaretDown size={14} weight="bold" color={colors.brand} />
          </Pressable>
        ) : null}
      </Surface>
    </View>
  );
}

const LigneVideo = memo(function LigneVideo({
  video: v,
  rang,
  suivi,
  horsLigne,
  enCours,
  sousTitre,
}: {
  video: ResumeVideo;
  rang: number;
  suivi: Suivi | null | undefined;
  horsLigne: boolean;
  enCours?: boolean;
  sousTitre?: string;
}) {
  const { locale } = useTranslation();
  const ar = locale === "ar";
  const etat = etatDe(suivi);
  const titre = titreDe(v, ar);
  return (
    <Pressable
      onPress={() => ouvrir(v.id)}
      accessibilityRole="button"
      accessibilityLabel={`${ar ? "فيديو" : "Vidéo"} ${rang} : ${titre}`}
      className="flex-row items-center gap-3 rounded-[22px] p-2 active:bg-ink/5"
      style={enCours ? { backgroundColor: "rgba(194,65,12,0.06)" } : undefined}
    >
      <VideoThumb rang={rang} duree={v.duree} etat={etat} avance={suivi?.avance ?? 0} horsLigne={horsLigne} largeur={118} ar={ar} />
      <View className="min-w-0 flex-1 gap-0.5">
        {sousTitre ? (
          <Text numberOfLines={1} className="text-[11px] font-bold uppercase tracking-wide text-muted">
            {sousTitre}
          </Text>
        ) : null}
        <Text numberOfLines={2} className="text-[14px] font-bold leading-[19px] text-ink">
          {titre}
        </Text>
        <View className="flex-row flex-wrap items-center gap-x-1.5">
          <Text className="text-[12px] text-muted">{[dureeCourte(v.duree, ar), ar ? `${v.etapes} مراحل` : `${v.etapes} étapes`].join(" · ")}</Text>
          {etat === "commencee" ? (
            <Text className="text-[12px] font-bold" style={{ color: colors.brand }}>
              {ar ? `· ${Math.round((suivi?.avance ?? 0) * 100)}٪` : `· ${Math.round((suivi?.avance ?? 0) * 100)} %`}
            </Text>
          ) : null}
          {horsLigne ? <DownloadSimple size={13} weight="bold" color={colors.brand2} /> : null}
        </View>
      </View>
      {etat === "vue" ? <CheckCircle size={20} weight="fill" color={colors.brand2} /> : null}
    </Pressable>
  );
});

// ── Tous les chapitres : une rangée par chapitre ─────────────────────────────

export function RangeesVideos({
  videos,
  suivis,
  gardees,
  onVoirTout,
}: {
  videos: ResumeVideo[];
  suivis: Suivis;
  gardees: Set<string>;
  onVoirTout: (c: ChapterId) => void;
}) {
  const { locale } = useTranslation();
  const ar = locale === "ar";
  const F = Fleche();
  const groupes = useMemo(() => CHAPTERS.map((c) => ({ c, liste: serie(videos, c.id) })).filter((g) => g.liste.length), [videos]);
  if (!groupes.length) return null;
  return (
    <View className="gap-5">
      {groupes.map(({ c, liste }) => {
        const vues = nombreVues(liste, suivis);
        return (
          <View key={c.id} className="gap-2.5">
            <View className="flex-row items-end gap-2 px-1">
              <View className="min-w-0 flex-1">
                <Text className="text-[11px] font-bold uppercase tracking-wide text-muted">
                  {ar ? `سلسلة فيديو · ${liste.length}` : `Série vidéo · ${liste.length} vidéo${liste.length > 1 ? "s" : ""}${vues ? ` · ${vues} vue${vues > 1 ? "s" : ""}` : ""}`}
                </Text>
                <Text numberOfLines={1} className="text-[17px] font-extrabold text-ink">
                  {c.label[locale]}
                </Text>
              </View>
              <Pressable onPress={() => onVoirTout(c.id)} accessibilityRole="button" hitSlop={8} className="flex-row items-center gap-0.5 rounded-full px-2 py-1 active:bg-ink/5">
                <Text className="text-[13px] font-bold" style={{ color: colors.brand }}>
                  {ar ? "عرض الكل" : "Tout voir"}
                </Text>
                <F size={13} weight="bold" color={colors.brand} />
              </Pressable>
            </View>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginHorizontal: -16 }} contentContainerStyle={{ paddingHorizontal: 16, gap: 12 }}>
              {liste.map((v, i) => (
                <CarteVideo key={v.id} video={v} rang={i + 1} suivi={suivis[v.id]} horsLigne={gardees.has(v.id)} />
              ))}
            </ScrollView>
          </View>
        );
      })}
    </View>
  );
}

const LARGEUR_CARTE = 212;

const CarteVideo = memo(function CarteVideo({ video: v, rang, suivi, horsLigne }: { video: ResumeVideo; rang: number; suivi: Suivi | null | undefined; horsLigne: boolean }) {
  const { locale } = useTranslation();
  const ar = locale === "ar";
  const titre = titreDe(v, ar);
  return (
    <Pressable onPress={() => ouvrir(v.id)} accessibilityRole="button" accessibilityLabel={`${ar ? "فيديو" : "Vidéo"} ${rang} : ${titre}`} className="active:scale-[0.98]" style={{ width: LARGEUR_CARTE }}>
      <VideoThumb rang={rang} duree={v.duree} etat={etatDe(suivi)} avance={suivi?.avance ?? 0} horsLigne={horsLigne} largeur={LARGEUR_CARTE} ar={ar} />
      <Text numberOfLines={2} className="mt-2 px-0.5 text-[14px] font-bold leading-[19px] text-ink">
        {titre}
      </Text>
      <Text numberOfLines={1} className="mt-0.5 px-0.5 text-[12px] text-muted">
        {ar ? `${v.etapes} مراحل` : `${v.etapes} étapes`}
      </Text>
    </Pressable>
  );
});

// ── Recherche ────────────────────────────────────────────────────────────────

export function VideosTrouvees({ videos, tous, suivis, gardees }: { videos: ResumeVideo[]; tous: ResumeVideo[]; suivis: Suivis; gardees: Set<string> }) {
  const { locale } = useTranslation();
  const ar = locale === "ar";
  if (!videos.length) return null;
  return (
    <Surface className="p-1.5">
      {videos.map((v, i) => {
        const s = serie(tous, v.chapitre);
        return (
          <View key={v.id}>
            {i > 0 ? <View className="mx-3 h-px" style={{ backgroundColor: colors.line }} /> : null}
            <LigneVideo
              video={v}
              rang={Math.max(1, s.findIndex((x) => x.id === v.id) + 1)}
              suivi={suivis[v.id]}
              horsLigne={gardees.has(v.id)}
              sousTitre={CHAPTERS.find((c) => c.id === v.chapitre)?.label[locale]}
            />
          </View>
        );
      })}
    </Surface>
  );
}
