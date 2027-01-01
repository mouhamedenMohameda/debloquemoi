/**
 * Une vidéo par notion (publiée depuis /admin/videos du site).
 *
 *   - en haut, sur fond sombre : le lecteur, fixe, avec ses commandes dessinées
 *     par l'appli (components/video/Commandes.tsx) et la frise des étapes ;
 *   - en dessous, une feuille claire qui défile : titre, place dans la série,
 *     consignes de l'admin, étapes, vidéo suivante, copie hors ligne ;
 *   - plein écran couché : l'appli installée reste en portrait, donc la page
 *     du lecteur tourne l'image d'un quart de tour et l'appli tourne ses
 *     commandes de même (aucun module natif : livrable par une mise à jour EAS).
 *     L'élève couche son téléphone ; s'il le tient dans l'autre sens, un bouton
 *     retourne l'image, et l'appli s'en souvient.
 *
 * Téléchargement :
 *   - « Regarder » télécharge étape par étape, dans l'ordre de lecture, et la
 *     vidéo démarre dès que la première étape est là ; si la lecture rattrape
 *     le téléchargement, elle attend l'étape suivante puis reprend seule ;
 *   - coupure de réseau : chaque fichier reprend là où il s'était arrêté ;
 *   - une fois téléchargée, la vidéo se regarde sans connexion, et reprend à
 *     l'étape où l'élève s'était arrêté ;
 *   - la taille (360p, 480p, 720p) suit la connexion mesurée, ou le choix de l'élève.
 *
 * Image et voix sont deux fichiers, joués ensemble par lib/videoPlayer.ts :
 * l'élève voit une seule vidéo.
 */
import AsyncStorage from "@react-native-async-storage/async-storage";
import { router, Stack, useLocalSearchParams } from "expo-router";
import { StatusBar } from "expo-status-bar";
import {
  ArrowClockwise,
  CaretLeft,
  CaretRight,
  CheckCircle,
  Clock,
  CloudArrowDown,
  DownloadSimple,
  Lightbulb,
  ListNumbers,
  Trash,
  WarningCircle,
} from "phosphor-react-native";
import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { ActivityIndicator, Alert, BackHandler, I18nManager, Linking, Platform, Pressable, ScrollView, StyleSheet, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { WebView, type WebViewMessageEvent } from "react-native-webview";

import { Surface, Text } from "@/components/ui";
import { Commandes } from "@/components/video/Commandes";
import { Etapes } from "@/components/video/Etapes";
import { VideoThumb } from "@/components/video/VideoThumb";
import { loadAnnales } from "@/lib/annalesCache";
import { API_URL } from "@/lib/config";
import { useTranslation } from "@/lib/i18n";
import { CHAPTERS } from "@/lib/openCourses";
import { colors, shadowSoft } from "@/lib/theme";
import { ApiError } from "@/lib/api";
import { useBlocageEcran } from "@/lib/blocageEcran";
import { whatsappContactUrl } from "@/lib/contact";
import { useAbonnement } from "@/lib/videoAbo";
import { acces } from "@/lib/videoAcces";
import { useFiliere } from "@/lib/invite";
import { useSession } from "@/lib/useSession";
import { CLE_QUALITE, CLE_ROTATION, type EtatTelechargement } from "@/lib/videoDownloads";
import { telechargements } from "@/lib/videoFs";
import { lecteurHtml, lireMessageLecteur, scriptCommande, type Commande, type EtapeLecteur } from "@/lib/videoPlayer";
import { avance, cadreCouche, dureeCourte, etatDe, lireRotation, margesCouche, placeDansSerie, type Rotation, type Suivi } from "@/lib/videoUi";
import {
  aTelecharger,
  choisirQualite,
  consignesDe,
  etapePrete,
  fichiersEtape,
  lireListe,
  lireVideo,
  mo,
  poidsTotal,
  pourSerie,
  QUALITES,
  titreDe,
  videoLocale,
  VIDEOS_PATH,
  type ChoixQualite,
  type ResumeVideo,
  type Video,
} from "@/lib/videos";

function one(v: string | string[] | undefined): string {
  return Array.isArray(v) ? (v[0] ?? "") : (v ?? "");
}

type Lecture = { etape: number; t: number; lecture: boolean; attente: boolean };

const NOIR = "#0d0d0f";

export default function VideoScreen() {
  const params = useLocalSearchParams<{ id: string; auto?: string; plein?: string }>();
  const id = one(params.id);
  const { locale } = useTranslation();
  const ar = locale === "ar";
  const { user } = useSession();
  // Pas de capture ni d'enregistrement d'écran sur une vidéo (appli 1.0.4 et plus).
  useBlocageEcran("video");
  // Série du compte, ou gardée sur le téléphone sans compte.
  const { filiere } = useFiliere();
  const insets = useSafeAreaInsets();
  const { width: W, height: H } = useWindowDimensions();
  const t = telechargements();
  const Back = I18nManager.isRTL ? CaretRight : CaretLeft;
  const Fleche = I18nManager.isRTL ? CaretLeft : CaretRight;

  const [video, setVideo] = useState<Video | null>(null);
  const [introuvable, setIntrouvable] = useState(false);
  /** Refus du site (abonnement, appareil, version de l'appli…) : son message. */
  const [refus, setRefus] = useState<string | null>(null);
  const abo = useAbonnement();
  const [dl, setDl] = useState<EtatTelechargement | null>(() => t?.etat() ?? null);
  const [choix, setChoix] = useState<ChoixQualite>("auto");
  const [lecteur, setLecteur] = useState<string | null>(null);
  const [pret, setPret] = useState(false);
  const [lecture, setLecture] = useState<Lecture>({ etape: 0, t: 0, lecture: false, attente: false });
  const [demande, setDemande] = useState(false);
  const [lance, setLance] = useState(false);
  const [fini, setFini] = useState(false);
  const [suivi, setSuivi] = useState<Suivi | null>(null);
  const [liste, setListe] = useState<ResumeVideo[]>([]);
  const [plein, setPlein] = useState(one(params.plein) === "1");
  const [rotation, setRotation] = useState<Rotation>(90);
  // Le type public du WebView ne déclare pas sa référence : on ne garde que ce qui sert.
  const web = useRef<{ injectJavaScript: (js: string) => void } | null>(null);
  const position = useRef<Suivi | null>(null);
  const derniereNote = useRef(0);

  // La vidéo : la copie du téléphone d'abord (sans réseau), puis le site.
  useEffect(() => {
    if (!t) return;
    let off = false;
    t.detailGarde(id).then((v) => !off && v && setVideo((cur) => cur ?? v));
    t.position(id).then((p) => {
      position.current = p;
      if (!off) setSuivi(p);
    });
    loadAnnales<unknown>(`/api/videos/${id}`, (data) => {
      const v = lireVideo(data, API_URL);
      if (!off && v) setVideo(v);
    }).catch((e: unknown) => {
      if (off) return;
      const msg = e instanceof ApiError && [401, 403, 426, 503].includes(e.status) ? e.message : null;
      if (msg) setRefus(msg);
      // Refusée (pas d'abonnement, pas de compte) : la copie gardée sur le téléphone, faite quand
      // toutes les vidéos étaient ouvertes, part aussi, sinon elle se relirait sans le site.
      if (e instanceof ApiError && (e.status === 401 || e.status === 403)) void t?.oublier(id).catch(() => undefined);
      setVideo((cur) => (cur ? cur : (setIntrouvable(true), null)));
    });
    AsyncStorage.getItem(CLE_QUALITE).then((q) => {
      if (!off && (q === "auto" || QUALITES.includes(q as never))) setChoix(q as ChoixQualite);
    });
    AsyncStorage.getItem(CLE_ROTATION).then((r) => !off && setRotation(lireRotation(r)));
    return () => {
      off = true;
    };
  }, [id, t]);

  // La série du chapitre (place de la vidéo, la suivante) : même liste que la Bibliothèque.
  useEffect(() => {
    let off = false;
    loadAnnales<unknown>(VIDEOS_PATH, (data) => {
      if (!off) setListe(lireListe(data));
    }).catch(() => undefined);
    return () => {
      off = true;
    };
  }, []);
  const place = useMemo(() => placeDansSerie(pourSerie(liste, filiere), id), [liste, filiere, id]);

  // État des téléchargements, et page du lecteur écrite à côté des fichiers.
  useEffect(() => {
    if (!t) return;
    const stop = t.abonner(setDl);
    t.init().then(() => setDl(t.etat()));
    t.ecrireLecteur(lecteurHtml(ar ? "جارٍ تنزيل المرحلة {n}…" : "Téléchargement de l'étape {n}…")).then(setLecteur, () => setLecteur(null));
    return () => {
      stop();
    };
  }, [t, ar]);

  // La taille est choisie à l'ouverture (et au changement de l'élève), pas à chaque mesure : elle ne saute pas en cours de route.
  const debitOuverture = useRef<number | null | undefined>(undefined);
  if (debitOuverture.current === undefined && dl) debitOuverture.current = dl.debitKbps;
  const q = useMemo(() => (video ? choisirQualite(video.qualites, choix, debitOuverture.current ?? null) : "360p"), [video, choix]);

  const presents = dl?.presents ?? new Set<string>();
  // Un fichier de cette vidéo refusé par le site (réservée aux abonnés) : cadenas, et la copie gardée part.
  const refuseIci =
    !!video && !!dl?.refuses?.size && video.etapes.some((e) => [...Object.values(e.video.fichiers), e.voix].some((f) => !!f && dl.refuses.has(f.sha256)));
  useEffect(() => {
    if (refuseIci && video) void t?.oublier(video.id).catch(() => undefined);
  }, [refuseIci, video, t]);
  const etapesPretes = video ? video.etapes.filter((e) => etapePrete(e, q, presents)).length : 0;
  const toutLa = !!video && etapesPretes === video.etapes.length;
  const durees = useMemo(() => video?.etapes.map((e) => e.duree) ?? [], [video]);

  // Une nouvelle version arrivée du site : on garde le détail et on efface les fichiers devenus inutiles.
  const garde = useRef<string | null>(null);
  useEffect(() => {
    if (!t || !video || (!demande && !toutLa && etapesPretes === 0)) return;
    if (garde.current === video.version) return;
    garde.current = video.version;
    void t.garder(video);
  }, [t, video, demande, toutLa, etapesPretes]);

  const envoyer = useCallback((c: Commande) => web.current?.injectJavaScript(scriptCommande(c)), []);

  // La liste des étapes pour la page : chaque fichier déjà là, ou null (la page attend).
  const etapesLecteur: EtapeLecteur[] = useMemo(() => {
    if (!video) return [];
    return video.etapes.map((e) => {
      const v = videoLocale(e, q, presents);
      return {
        video: v ? `f/${v.sha256}.mp4` : null,
        voix: e.voix ? (presents.has(e.voix.sha256) ? `f/${e.voix.sha256}.m4a` : "") : null,
        duree: e.duree,
      };
    });
    // `presents` change d'objet à chaque nouvelle : on suit son contenu.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [video, q, [...presents].join(",")]);

  useEffect(() => {
    if (pret && etapesLecteur.length) envoyer({ cmd: "liste", etapes: etapesLecteur });
  }, [pret, etapesLecteur, envoyer]);

  // Plein écran : la page couche l'image (et la remet droite en sortant).
  useEffect(() => {
    if (pret) envoyer({ cmd: "tourner", rotation: plein ? rotation : 0 });
  }, [pret, plein, rotation, envoyer]);

  // Retour Android : sort d'abord du plein écran.
  useEffect(() => {
    if (!plein) return;
    const sub = BackHandler.addEventListener("hardwareBackPress", () => {
      setPlein(false);
      return true;
    });
    return () => sub.remove();
  }, [plein]);

  // Page prête : on se place à l'étape où l'élève s'était arrêté, sans lancer.
  const place0 = useRef(false);
  useEffect(() => {
    if (!pret || !video || place0.current) return;
    place0.current = true;
    const p = position.current;
    const etape = p && p.etape < video.etapes.length ? p.etape : 0;
    setLecture((l) => ({ ...l, etape, t: p?.t ?? 0 }));
    envoyer({ cmd: "aller", etape, t: p && p.etape === etape ? p.t : 0, jouer: false });
  }, [pret, video, envoyer]);

  function telecharger(depuis: number) {
    if (!t || !video) return;
    setDemande(true);
    void t.demander(aTelecharger(video, q, depuis, presents));
  }

  function regarder() {
    if (!video) return;
    setLance(true);
    setFini(false);
    telecharger(lecture.etape);
    envoyer(lecture.attente || lecture.t > 0 ? { cmd: "jouer" } : { cmd: "aller", etape: lecture.etape, t: lecture.t, jouer: true });
  }

  // Vidéo suivante lancée depuis la fin de la précédente : elle démarre seule, dans le même mode.
  const auto = useRef(one(params.auto) === "1");
  useEffect(() => {
    if (auto.current && pret && video && place0.current) {
      auto.current = false;
      regarder();
    }
  });

  function allerA(etape: number, temps = 0, jouer = true) {
    if (!video) return;
    setLance(true);
    setFini(false);
    telecharger(etape);
    setLecture((l) => ({ ...l, etape, t: temps }));
    envoyer({ cmd: "aller", etape, t: temps, jouer });
  }

  function onMessage(e: WebViewMessageEvent) {
    const m = lireMessageLecteur(e.nativeEvent.data);
    if (!m) return;
    if (m.type === "pret") setPret(true);
    else if (m.type === "etat") {
      setLecture({ etape: m.etape, t: m.t, lecture: m.lecture, attente: m.attente });
      if (m.lecture) setLance(true);
      const maintenant = Date.now();
      if (t && m.etape >= 0 && maintenant - derniereNote.current > 4000) {
        derniereNote.current = maintenant;
        void t.noterPosition(id, m.etape, m.t, { avance: avance(durees, m.etape, m.t), vue: position.current?.vue });
      }
    } else if (m.type === "fin") {
      setFini(true);
      const vue: Suivi = { etape: 0, t: 0, avance: 1, vue: true };
      position.current = vue;
      setSuivi(vue);
      if (t) void t.noterPosition(id, 0, 0, { avance: 1, vue: true });
    } else if (m.type === "erreur" && video && t) {
      // Fichier illisible : on le retire, il se retéléchargera.
      const fichiers = fichiersEtape(video, m.etape, q);
      void t.effacer(fichiers.map((f) => f.sha256)).then(() => telecharger(m.etape));
    }
  }

  async function changerQualite(c: ChoixQualite) {
    setChoix(c);
    await AsyncStorage.setItem(CLE_QUALITE, c).catch(() => undefined);
  }

  function tourner() {
    const r: Rotation = rotation === 90 ? -90 : 90;
    setRotation(r);
    void AsyncStorage.setItem(CLE_ROTATION, String(r)).catch(() => undefined);
  }

  function retirer() {
    if (!t || !video) return;
    Alert.alert(
      ar ? "حذف من الهاتف؟" : "Retirer du téléphone ?",
      ar ? "ستحتاج إلى الإنترنت لمشاهدتها مرة أخرى." : "Il faudra internet pour la regarder à nouveau.",
      [
        { text: ar ? "إلغاء" : "Annuler", style: "cancel" },
        {
          text: ar ? "حذف" : "Retirer",
          style: "destructive",
          onPress: () => {
            envoyer({ cmd: "pause" });
            t.arreter();
            garde.current = null;
            setDemande(false);
            void t.oublier(video.id);
          },
        },
      ],
    );
  }

  function ouvrir(autre: string, lancer: boolean) {
    router.replace({ pathname: "/video/[id]", params: { id: autre, ...(lancer ? { auto: "1" } : {}), ...(lancer && plein ? { plein: "1" } : {}) } });
  }

  function retour() {
    if (router.canGoBack()) router.back();
    else router.replace("/(tabs)/library");
  }

  const titre = video ? titreDe(video, ar) : "";
  const consignes = video ? consignesDe(video, ar) : null;
  // Vidéo payante : abonnement en cours et vérifié en ligne il y a moins de 7 jours (lib/videoAcces.ts).
  // Un refus du site passe avant une copie gardée sur le téléphone (gardée quand toutes les vidéos étaient ouvertes).
  const verrou: "ok" | "abonnement" | "verifier" | "refus" = refus || refuseIci ? "refus" : video ? acces(video.gratuite, abo.etat, abo.maintenant) : "ok";
  const enCours = dl?.enCours;
  const chapitre = video ? (CHAPTERS.find((c) => c.id === video.chapitre)?.label[locale] ?? "") : "";
  const rangTexte = place ? (ar ? `الفيديو ${place.rang} من ${place.total}` : `Vidéo ${place.rang} sur ${place.total}`) : "";
  const vue = etatDe(suivi) === "vue";
  const reprise = !!suivi && (suivi.t > 0 || suivi.etape > 0) && etapesPretes > 0;
  const affiche = !lance && !reprise;
  const preparation = demande && etapesPretes === 0 ? (enCours ? enCours.fait / Math.max(1, enCours.total) : 0) : null;
  const hauteurLecteur = Math.round((W * 9) / 16);
  const suivante = place?.suivante ?? null;

  return (
    <View style={{ flex: 1, backgroundColor: NOIR }}>
      <Stack.Screen options={{ gestureEnabled: !plein }} />
      <StatusBar style="light" hidden={plein} animated />

      {/* En-tête sombre */}
      <View className="flex-row items-center gap-3 px-3 pb-3" style={{ paddingTop: insets.top + 6 }}>
        <Pressable
          onPress={retour}
          accessibilityRole="button"
          accessibilityLabel={ar ? "رجوع" : "Retour"}
          className="h-10 w-10 items-center justify-center rounded-full active:scale-[0.94]"
          style={{ backgroundColor: "rgba(255,255,255,0.1)" }}
        >
          <Back size={19} weight="bold" color="#fff" />
        </Pressable>
        <View className="min-w-0 flex-1">
          {chapitre ? (
            <Text numberOfLines={1} className="text-[11px] font-bold uppercase tracking-wide" style={{ color: "rgba(255,255,255,0.55)" }}>
              {[chapitre, rangTexte].filter(Boolean).join(" · ")}
            </Text>
          ) : null}
          <Text numberOfLines={1} className="text-[15px] font-bold" style={{ color: "#fff" }}>
            {titre || (ar ? "فيديو" : "Vidéo")}
          </Text>
        </View>
      </View>

      {!t ? (
        <Message texte={ar ? "تُشاهد الفيديوهات في تطبيق BacUp على الهاتف." : "Les vidéos se regardent dans l'appli BacUp, sur le téléphone."} />
      ) : verrou !== "ok" ? (
        <Verrou raison={verrou} refus={refus} ar={ar} invite={!user} />
      ) : !video ? (
        introuvable ? (
          <Message texte={ar ? "تعذّر تحميل هذا الفيديو. تحقق من الاتصال ثم أعد المحاولة." : "Cette vidéo ne se charge pas. Vérifie ta connexion, puis réessaie."} />
        ) : (
          <View className="flex-1 items-center justify-center">
            <ActivityIndicator color="#fff" />
          </View>
        )
      ) : (
        <>
          {/* Lecteur : 16:9 sous l'en-tête, ou tout l'écran, couché */}
          <View
            style={
              plein
                ? { position: "absolute", top: 0, left: 0, width: W, height: H, zIndex: 50, elevation: 50, backgroundColor: "#000" }
                : { width: W, height: hauteurLecteur, backgroundColor: "#000" }
            }
          >
            {lecteur ? (
              <WebView
                {...({ ref: web } as object)}
                source={{ uri: lecteur }}
                originWhitelist={["file://*"]}
                allowingReadAccessToURL={t ? lecteur.replace(/lecteur\.html$/, "") : undefined}
                allowFileAccess
                allowFileAccessFromFileURLs
                javaScriptEnabled
                allowsInlineMediaPlayback
                mediaPlaybackRequiresUserAction={false}
                allowsFullscreenVideo={false}
                setSupportMultipleWindows={false}
                scrollEnabled={false}
                bounces={false}
                onMessage={onMessage}
                onShouldStartLoadWithRequest={(r: { url: string }) => r.url === lecteur || r.url === "about:blank"}
                style={{ flex: 1, backgroundColor: "#000" }}
              />
            ) : null}
            <View pointerEvents="box-none" style={plein ? cadreCouche(W, H, rotation) : StyleSheet.absoluteFill}>
              <Commandes
                plein={plein}
                marges={margesCouche(insets, rotation)}
                etapes={video.etapes.map((e) => ({ titre: e.titre, duree: e.duree }))}
                etape={lecture.etape}
                t={lecture.t}
                lecture={lecture.lecture}
                attente={lecture.attente}
                commence={!affiche}
                fini={fini}
                titre={titre}
                sousTitre={[chapitre, rangTexte].filter(Boolean).join(" · ")}
                preparation={preparation}
                suivante={suivante ? titreDe(suivante, ar) : null}
                ar={ar}
                onJouer={regarder}
                onPause={() => envoyer({ cmd: "pause" })}
                onAller={(k, temps) => allerA(k, temps, lecture.lecture || k !== lecture.etape)}
                onPlein={() => setPlein(true)}
                onQuitter={() => setPlein(false)}
                onTourner={tourner}
                onSuivante={() => suivante && ouvrir(suivante.id, true)}
                onRevoir={() => allerA(0, 0, true)}
              />
            </View>
          </View>

          {/* Feuille claire */}
          <ScrollView
            style={{ flex: 1, backgroundColor: colors.background, borderTopLeftRadius: 28, borderTopRightRadius: 28 }}
            contentContainerStyle={{ paddingTop: 20, paddingHorizontal: 16, paddingBottom: insets.bottom + 32 }}
          >
            {/* Titre */}
            <View className="px-1">
              <View className="flex-row flex-wrap items-center gap-2">
                {chapitre ? (
                  <View className="rounded-full px-2.5 py-1" style={{ backgroundColor: "rgba(194,65,12,0.1)" }}>
                    <Text className="text-[12px] font-bold" style={{ color: colors.brand }}>
                      {chapitre}
                    </Text>
                  </View>
                ) : null}
                {rangTexte ? <Text className="text-[12px] font-semibold text-muted">{rangTexte}</Text> : null}
              </View>
              <Text className="mt-2 text-[24px] font-extrabold leading-[30px] text-ink">{titre}</Text>
              <View className="mt-2 flex-row flex-wrap items-center gap-x-4 gap-y-1">
                <Info icone={<Clock size={15} weight="bold" color={colors.muted} />} texte={dureeCourte(video.duree, ar)} />
                <Info icone={<ListNumbers size={15} weight="bold" color={colors.muted} />} texte={ar ? `${video.etapes.length} مراحل` : `${video.etapes.length} étapes`} />
                {vue ? <Info icone={<CheckCircle size={15} weight="fill" color={colors.brand2} />} texte={ar ? "شوهد" : "Vue"} couleur={colors.brand2} /> : null}
                {toutLa ? <Info icone={<DownloadSimple size={15} weight="bold" color={colors.brand2} />} texte={ar ? "دون اتصال" : "Hors ligne"} couleur={colors.brand2} /> : null}
              </View>
            </View>

            {/* Consignes */}
            {consignes ? (
              <Surface className="mt-5 flex-row gap-3 p-4">
                <View className="h-10 w-10 items-center justify-center rounded-2xl" style={{ backgroundColor: "rgba(255,210,63,0.28)" }}>
                  <Lightbulb size={21} weight="duotone" color="#a16207" />
                </View>
                <View className="min-w-0 flex-1">
                  <Text className="text-[11px] font-bold uppercase tracking-wide text-muted">{ar ? "التعليمات" : "Consignes"}</Text>
                  <Text className="mt-1 text-[14px] leading-[21px] text-ink">{consignes}</Text>
                </View>
              </Surface>
            ) : null}

            {/* Étapes */}
            <Titre texte={ar ? "المراحل" : "Étapes"} aside={dureeCourte(video.duree, ar)} />
            <Etapes
              etapes={video.etapes.map((e, i) => ({
                titre: e.titre,
                duree: e.duree,
                prete: etapePrete(e, q, presents),
                charge: !!enCours && fichiersEtape(video, i, q).some((f) => f.sha256 === enCours.sha256),
              }))}
              etape={lecture.etape}
              t={lecture.t}
              vue={vue}
              onAller={(k) => allerA(k)}
              ar={ar}
            />

            {/* Vidéo suivante de la série */}
            {suivante && place ? (
              <>
                <Titre texte={ar ? "التالي" : "À suivre"} />
                <Pressable onPress={() => ouvrir(suivante.id, false)} accessibilityRole="button" className="active:scale-[0.98]">
                  <Surface className="flex-row items-center gap-3 p-2.5">
                    <VideoThumb rang={place.rang + 1} duree={suivante.duree} largeur={112} ar={ar} />
                    <View className="min-w-0 flex-1">
                      <Text className="text-[11px] font-bold uppercase tracking-wide text-muted">{ar ? `الفيديو ${place.rang + 1}` : `Vidéo ${place.rang + 1}`}</Text>
                      <Text numberOfLines={2} className="text-[14px] font-bold leading-[19px] text-ink">
                        {titreDe(suivante, ar)}
                      </Text>
                    </View>
                    <Fleche size={16} weight="bold" color={colors.muted} />
                  </Surface>
                </Pressable>
              </>
            ) : null}

            {/* Hors ligne */}
            <Titre texte={ar ? "دون اتصال" : "Hors ligne"} />
            <Surface className="gap-3.5 p-4">
              <View className="flex-row items-center gap-3">
                <View className="h-10 w-10 items-center justify-center rounded-2xl" style={{ backgroundColor: toutLa ? "rgba(21,127,59,0.12)" : "rgba(194,65,12,0.1)" }}>
                  {toutLa ? <CheckCircle size={21} weight="fill" color={colors.brand2} /> : <CloudArrowDown size={21} weight="duotone" color={colors.brand} />}
                </View>
                <View className="min-w-0 flex-1">
                  <Text className="text-[14px] font-bold text-ink">
                    {toutLa
                      ? ar
                        ? "على الهاتف"
                        : "Sur le téléphone"
                      : ar
                        ? `${etapesPretes} من ${video.etapes.length} مراحل على الهاتف`
                        : `${etapesPretes} étape${etapesPretes > 1 ? "s" : ""} sur ${video.etapes.length} sur le téléphone`}
                  </Text>
                  <Text className="text-[12px] text-muted">
                    {toutLa
                      ? ar
                        ? `تُشاهد دون اتصال · ${mo(t.octetsGardes(video), true)}`
                        : `Se regarde sans connexion · ${mo(t.octetsGardes(video))}`
                      : ar
                        ? `${mo(poidsTotal(video, q), true)} في ${q}`
                        : `${mo(poidsTotal(video, q))} en ${q}`}
                  </Text>
                </View>
              </View>
              {enCours && demande ? (
                <View className="h-1.5 overflow-hidden rounded-full" style={{ backgroundColor: colors.field }}>
                  <View className="h-full rounded-full" style={{ backgroundColor: colors.brand, width: `${Math.round((100 * enCours.fait) / Math.max(1, enCours.total))}%` }} />
                </View>
              ) : null}
              {dl?.bloque ? (
                <Pressable onPress={() => telecharger(lecture.etape)} className="flex-row items-center gap-2 self-start rounded-full px-4 py-2 active:scale-[0.97]" style={{ backgroundColor: colors.field }}>
                  <ArrowClockwise size={15} weight="bold" color={colors.ink} />
                  <Text className="text-[13px] font-semibold text-ink">{ar ? "لا اتصال · إعادة المحاولة" : "Pas de connexion · Réessayer"}</Text>
                </Pressable>
              ) : null}

              {/* Taille, comme les onglets de la Bibliothèque */}
              <View className="flex-row gap-1 rounded-[18px] p-1" style={{ backgroundColor: colors.field }}>
                {(["auto", ...video.qualites] as ChoixQualite[]).map((c) => {
                  const actif = choix === c;
                  return (
                    <Pressable
                      key={c}
                      onPress={() => void changerQualite(c)}
                      accessibilityRole="button"
                      accessibilityState={{ selected: actif }}
                      className="flex-1 items-center rounded-[14px] px-1 py-2 active:scale-[0.97]"
                      style={actif ? { backgroundColor: "#fff", ...shadowSoft } : undefined}
                    >
                      <Text numberOfLines={1} className="text-[12px] font-bold" style={{ color: actif ? colors.ink : colors.muted }}>
                        {c === "auto" ? (ar ? `تلقائي · ${q}` : `Auto · ${q}`) : c}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>

              <View className="flex-row flex-wrap gap-2">
                {!toutLa ? (
                  <Pressable onPress={() => telecharger(lecture.etape)} className="flex-row items-center gap-1.5 rounded-full px-4 py-2.5 active:scale-[0.97]" style={{ backgroundColor: colors.ink }}>
                    <DownloadSimple size={15} weight="bold" color="#fff" />
                    <Text className="text-[13px] font-semibold" style={{ color: "#fff" }}>
                      {ar ? "تنزيل للمشاهدة لاحقاً" : "Télécharger pour plus tard"}
                    </Text>
                  </Pressable>
                ) : null}
                {etapesPretes > 0 ? (
                  <Pressable onPress={retirer} className="flex-row items-center gap-1.5 rounded-full px-4 py-2.5 active:scale-[0.97]" style={{ backgroundColor: colors.field }}>
                    <Trash size={15} weight="bold" color={colors.rose} />
                    <Text className="text-[13px] font-semibold" style={{ color: colors.rose }}>
                      {ar ? "حذف من الهاتف" : "Retirer du téléphone"}
                    </Text>
                  </Pressable>
                ) : null}
              </View>
            </Surface>

            {Platform.OS === "ios" ? (
              <Text className="mt-4 px-2 text-center text-[11px] leading-4 text-muted">
                {ar ? "لا صوت؟ أوقف الوضع الصامت في الهاتف." : "Pas de son ? Enlève le mode silencieux du téléphone."}
              </Text>
            ) : null}
          </ScrollView>
        </>
      )}
    </View>
  );
}

function Titre({ texte, aside }: { texte: string; aside?: string }) {
  return (
    <View className="mb-2 mt-6 flex-row items-end px-1">
      <Text className="flex-1 text-[17px] font-extrabold text-ink">{texte}</Text>
      {aside ? <Text className="text-[12px] font-semibold text-muted">{aside}</Text> : null}
    </View>
  );
}

function Info({ icone, texte, couleur }: { icone: ReactNode; texte: string; couleur?: string }) {
  return (
    <View className="flex-row items-center gap-1.5">
      {icone}
      <Text className="text-[13px] font-semibold" style={{ color: couleur ?? colors.muted }}>
        {texte}
      </Text>
    </View>
  );
}

/**
 * Vidéo payante fermée. Sur iPhone : aucun prix ni renvoi vers un paiement
 * (règle App Store 3.1.1), seulement « réservée aux abonnés ».
 */
function Verrou({
  raison,
  refus,
  ar,
  invite,
}: {
  raison: "abonnement" | "verifier" | "refus";
  refus: string | null;
  ar: boolean;
  /** Sans compte : on propose d'abord le compte (gratuit), l'abonnement vient ensuite. */
  invite: boolean;
}) {
  if (invite) {
    return (
      <View className="flex-1 justify-center px-5" style={{ backgroundColor: colors.background, borderTopLeftRadius: 28, borderTopRightRadius: 28 }}>
        <Surface className="items-center gap-3 p-5">
          <WarningCircle size={30} weight="duotone" color={colors.brand} />
          <Text className="text-center text-[14px] leading-5 text-ink">
            {ar ? "هذا الفيديو مخصص للمشتركين. أنشئ حسابك المجاني أولًا." : "Cette vidéo est réservée aux abonnés. Crée d'abord ton compte gratuit."}
          </Text>
          <Text className="text-center text-[13px] leading-5 text-muted">
            {ar ? "الفيديو الأول من كل فصل مجاني بدون حساب." : "La première vidéo de chaque chapitre se regarde sans compte."}
          </Text>
          <Pressable
            onPress={() => router.push("/(auth)/register")}
            className="rounded-full px-5 py-2.5"
            style={{ backgroundColor: colors.brand }}
            accessibilityRole="button"
          >
            <Text className="text-[14px] font-bold text-white">{ar ? "أنشئ حسابي" : "Créer mon compte"}</Text>
          </Pressable>
        </Surface>
      </View>
    );
  }
  const texte =
    raison === "verifier"
      ? ar
        ? "اتصل بالإنترنت للتحقق من اشتراكك."
        : "Connecte-toi à internet pour vérifier ton abonnement."
      : raison === "refus" && refus
        ? refus
        : ar
          ? "هذا الفيديو مخصص للمشتركين."
          : "Cette vidéo est réservée aux abonnés.";
  const offre = raison !== "verifier" && Platform.OS !== "ios" && (raison === "abonnement" || /abonn/i.test(refus ?? ""));
  return (
    <View className="flex-1 justify-center px-5" style={{ backgroundColor: colors.background, borderTopLeftRadius: 28, borderTopRightRadius: 28 }}>
      <Surface className="items-center gap-3 p-5">
        <WarningCircle size={30} weight="duotone" color={colors.brand} />
        <Text className="text-center text-[14px] leading-5 text-ink">{texte}</Text>
        {offre ? (
          <>
            <Text className="text-center text-[13px] leading-5 text-muted">
              {ar ? "الاشتراك: 100 أوقية جديدة شهريًا، يُدفع عبر واتساب." : "Abonnement : 100 MRU par mois, à régler sur WhatsApp."}
            </Text>
            <Pressable
              onPress={() => void Linking.openURL(whatsappContactUrl("Bonjour, je veux m'abonner aux vidéos BacUp (100 MRU par mois)."))}
              className="rounded-full px-5 py-2.5"
              style={{ backgroundColor: "#128C4B" }}
              accessibilityRole="link"
            >
              <Text className="text-[14px] font-bold text-white">{ar ? "اشترك عبر واتساب" : "S'abonner sur WhatsApp"}</Text>
            </Pressable>
          </>
        ) : null}
      </Surface>
    </View>
  );
}

function Message({ texte }: { texte: string }) {
  return (
    <View className="flex-1 justify-center px-5" style={{ backgroundColor: colors.background, borderTopLeftRadius: 28, borderTopRightRadius: 28 }}>
      <Surface className="items-center gap-3 p-5">
        <WarningCircle size={30} weight="duotone" color={colors.brand} />
        <Text className="text-center text-[14px] leading-5 text-ink">{texte}</Text>
      </Surface>
    </View>
  );
}
