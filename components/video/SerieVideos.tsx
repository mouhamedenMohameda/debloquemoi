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
import { CaretDown, CaretLeft, CaretRight, CheckCircle, DownloadSimple, LockSimple, Play } from "phosphor-react-native";
import { memo, useMemo, useState } from "react";
import { I18nManager, Pressable, ScrollView, View } from "react-native";
import Svg, { Circle } from "react-native-svg";

import { BrandGradient, Surface, Text } from "@/components/ui";
import { VideoThumb } from "@/components/video/VideoThumb";
import { useTranslation } from "@/lib/i18n";
import { CHAPTERS, type ChapterId } from "@/lib/openCourses";
import { colors, shadowBrand } from "@/lib/theme";
import { aReprendre, avanceSerie, dureeCourte, etatDe, nombreVues, numero, serie, visibles, type Suivi } from "@/lib/videoUi";
import { useEstAbonne } from "@/lib/videoAbo";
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
  const part = avanceSerie(liste, suivis);
  const total = liste.reduce((s, v) => s + v.duree, 0);
  const montrees = visibles(liste, 5, tout, reprise?.video.id);
  const label = CHAPTERS.find((c) => c.id === chapitre)?.label[locale] ?? "";
  const F = Fleche();
  if (!liste.length || !reprise) return null;

  // « Commencer » tant que rien n'est vu ; « Reprendre » une vidéo commencée ; « Continuer » à la suivante ; « Revoir » à la fin.
  const action =
    reprise.etat === "commencee"
      ? ar
        ? "متابعة"
        : "Reprendre"
      : reprise.etat === "vue"
        ? ar
          ? "إعادة السلسلة"
          : "Revoir la série"
        : vues
          ? ar
            ? "مواصلة"
            : "Continuer"
          : ar
            ? "ابدأ"
            : "Commencer";
  const rangReprise = liste.indexOf(reprise.video) + 1;
  const pourcent = Math.round(part * 100);

  return (
    <View className="gap-3">
      {/* Tête de série, compacte */}
      <View style={[shadowBrand, { borderRadius: 24 }]}>
        <BrandGradient style={{ borderRadius: 24, padding: 16, overflow: "hidden" }}>
          <View style={{ position: "absolute", width: 180, height: 180, borderRadius: 90, top: -100, right: -50, backgroundColor: "rgba(255,255,255,0.07)" }} />
          <Text className="text-[11px] font-bold uppercase tracking-widest" style={{ color: "rgba(255,255,255,0.72)" }}>
            {ar ? "سلسلة فيديو" : "Série vidéo"}
          </Text>
          <Text numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.8} className="mt-0.5 text-[20px] font-extrabold leading-[26px]" style={{ color: "#fff" }}>
            {label}
          </Text>
          <View className="mt-2.5 flex-row items-center gap-2.5">
            <View className="h-1 flex-1 overflow-hidden rounded-full" style={{ backgroundColor: "rgba(255,255,255,0.24)" }}>
              <View className="h-full rounded-full" style={{ width: `${pourcent > 0 ? Math.max(3, pourcent) : 0}%`, backgroundColor: "#fff" }} />
            </View>
            <Text className="text-[12px] font-semibold" style={{ color: "rgba(255,255,255,0.85)", fontVariant: ["tabular-nums"] }}>
              {[
                ar ? `${liste.length} فيديو` : `${liste.length} vidéo${liste.length > 1 ? "s" : ""}`,
                dureeCourte(total, ar),
                vues ? (ar ? `${vues} شوهد` : `${vues} vue${vues > 1 ? "s" : ""}`) : null,
              ]
                .filter(Boolean)
                .join(" · ")}
            </Text>
          </View>

          <Pressable
            onPress={() => ouvrir(reprise.video.id)}
            accessibilityRole="button"
            accessibilityLabel={`${action} : ${titreDe(reprise.video, ar)}`}
            className="mt-3.5 flex-row items-center gap-3 rounded-[18px] bg-white py-2 ps-2 pe-3.5 active:scale-[0.98]"
          >
            <View className="h-9 w-9 items-center justify-center rounded-[13px]" style={{ backgroundColor: colors.brand }}>
              <Play size={15} weight="fill" color="#fff" />
            </View>
            <View className="min-w-0 flex-1">
              <Text className="text-[14px] font-extrabold text-ink">{action}</Text>
              <Text numberOfLines={1} className="text-[12px] text-muted">
                {`${numero(rangReprise)} · ${titreDe(reprise.video, ar)}`}
              </Text>
            </View>
            <F size={15} weight="bold" color={colors.muted} />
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

/** Petit cercle d'avance d'une vidéo commencée. */
function Cercle({ part, taille = 24 }: { part: number; taille?: number }) {
  const r = (taille - 4) / 2;
  const c = 2 * Math.PI * r;
  const p = Math.min(1, Math.max(0.04, part));
  return (
    <Svg width={taille} height={taille}>
      <Circle cx={taille / 2} cy={taille / 2} r={r} stroke="rgba(194,65,12,0.16)" strokeWidth={3} fill="none" />
      <Circle
        cx={taille / 2}
        cy={taille / 2}
        r={r}
        stroke={colors.brand}
        strokeWidth={3}
        fill="none"
        strokeLinecap="round"
        strokeDasharray={`${c} ${c}`}
        strokeDashoffset={c * (1 - p)}
        transform={`rotate(-90 ${taille / 2} ${taille / 2})`}
      />
    </Svg>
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
  const abonneEnCours = useEstAbonne();
  const { locale } = useTranslation();
  const ar = locale === "ar";
  const etat = etatDe(suivi);
  const titre = titreDe(v, ar);
  // Vidéo payante sans abonnement en cours : cadenas (le site dit laquelle est gratuite).
  const ferme = !v.gratuite && !abonneEnCours;
  
  const F = Fleche();
  const etatTexte = etat === "vue" ? (ar ? "شوهد" : "vue") : etat === "commencee" ? (ar ? `${Math.round((suivi?.avance ?? 0) * 100)}٪` : `${Math.round((suivi?.avance ?? 0) * 100)} %`) : ar ? "لم يُشاهد" : "pas encore vue";
  return (
    <Pressable
      onPress={() => ouvrir(v.id)}
      accessibilityRole="button"
      accessibilityLabel={`${ar ? "فيديو" : "Vidéo"} ${rang} : ${titre}, ${etatTexte}`}
      className="flex-row items-center gap-3 rounded-[20px] p-2 active:bg-ink/5"
      style={enCours ? { backgroundColor: "rgba(194,65,12,0.06)" } : undefined}
    >
      {/* La vignette garde le numéro et la durée ; l'état est à droite. */}
      <VideoThumb rang={rang} duree={v.duree} largeur={104} ar={ar} ferme={ferme} />
      <View className="min-w-0 flex-1">
        {sousTitre ? (
          <Text numberOfLines={1} className="text-[11px] font-bold uppercase tracking-wide text-muted">
            {sousTitre}
          </Text>
        ) : null}
        <Text numberOfLines={1} className="text-[15px] font-bold text-ink">
          {titre}
        </Text>
        <View className="mt-0.5 flex-row items-center gap-1.5">
          {ferme ? <LockSimple size={12} weight="bold" color={colors.muted} /> : null}
          <Text numberOfLines={1} className="text-[12px] text-muted">
            {ferme ? (ar ? "للمشتركين · " : "Abonnés · ") : ""}{ar ? `${v.etapes} مراحل` : `${v.etapes} étapes`}
          </Text>
          {horsLigne ? <DownloadSimple size={13} weight="bold" color={colors.brand2} /> : null}
        </View>
      </View>
      <View className="w-7 items-center">
        {etat === "vue" ? (
          <CheckCircle size={22} weight="fill" color={colors.brand2} />
        ) : etat === "commencee" ? (
          <Cercle part={suivi?.avance ?? 0} />
        ) : (
          <F size={15} weight="bold" color={colors.fieldIcon} />
        )}
      </View>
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
  const abonneEnCours = useEstAbonne();
  const { locale } = useTranslation();
  const ar = locale === "ar";
  const titre = titreDe(v, ar);
  // Vidéo payante sans abonnement en cours : cadenas (le site dit laquelle est gratuite).
  const ferme = !v.gratuite && !abonneEnCours;
  
  return (
    <Pressable onPress={() => ouvrir(v.id)} accessibilityRole="button" accessibilityLabel={`${ar ? "فيديو" : "Vidéo"} ${rang} : ${titre}`} className="active:scale-[0.98]" style={{ width: LARGEUR_CARTE }}>
      <VideoThumb rang={rang} duree={v.duree} etat={etatDe(suivi)} avance={suivi?.avance ?? 0} horsLigne={horsLigne} largeur={LARGEUR_CARTE} ar={ar} ferme={ferme} />
      <Text numberOfLines={2} className="mt-2 px-0.5 text-[14px] font-bold leading-[19px] text-ink">
        {titre}
      </Text>
      <View className="mt-0.5 flex-row items-center gap-1 px-0.5">
        {ferme ? <LockSimple size={12} weight="bold" color={colors.muted} /> : null}
        <Text numberOfLines={1} className="text-[12px] text-muted">
          {ferme ? (ar ? "للمشتركين · " : "Abonnés · ") : ""}{ar ? `${v.etapes} مراحل` : `${v.etapes} étapes`}
        </Text>
      </View>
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
