/**
 * Une vidéo par notion (publiée depuis /admin/videos du site) : les consignes
 * de l'admin, le lecteur, puis les étapes avec leur téléchargement.
 *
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
import { router, useLocalSearchParams } from "expo-router";
import {
  ArrowClockwise,
  CaretLeft,
  CaretRight,
  CheckCircle,
  CloudArrowDown,
  DownloadSimple,
  Pause,
  Play,
  SkipBack,
  SkipForward,
  Trash,
  WarningCircle,
} from "phosphor-react-native";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ActivityIndicator, Alert, I18nManager, Platform, Pressable, ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { WebView, type WebViewMessageEvent } from "react-native-webview";

import { Surface, Text } from "@/components/ui";
import { loadAnnales } from "@/lib/annalesCache";
import { API_URL } from "@/lib/config";
import { useTranslation } from "@/lib/i18n";
import { colors, shadowSoft } from "@/lib/theme";
import { CLE_QUALITE, type EtatTelechargement } from "@/lib/videoDownloads";
import { telechargements } from "@/lib/videoFs";
import { lecteurHtml, lireMessageLecteur, scriptCommande, type Commande, type EtapeLecteur } from "@/lib/videoPlayer";
import {
  aTelecharger,
  choisirQualite,
  consignesDe,
  dureeTexte,
  etapePrete,
  fichiersEtape,
  horloge,
  lireVideo,
  mo,
  poidsTotal,
  QUALITES,
  titreDe,
  videoLocale,
  type ChoixQualite,
  type Video,
} from "@/lib/videos";

function one(v: string | string[] | undefined): string {
  return Array.isArray(v) ? (v[0] ?? "") : (v ?? "");
}

type Lecture = { etape: number; t: number; lecture: boolean; attente: boolean };

export default function VideoScreen() {
  const id = one(useLocalSearchParams<{ id: string }>().id);
  const { locale } = useTranslation();
  const ar = locale === "ar";
  const insets = useSafeAreaInsets();
  const t = telechargements();
  const Back = I18nManager.isRTL ? CaretRight : CaretLeft;

  const [video, setVideo] = useState<Video | null>(null);
  const [introuvable, setIntrouvable] = useState(false);
  const [dl, setDl] = useState<EtatTelechargement | null>(() => t?.etat() ?? null);
  const [choix, setChoix] = useState<ChoixQualite>("auto");
  const [lecteur, setLecteur] = useState<string | null>(null);
  const [pret, setPret] = useState(false);
  const [lecture, setLecture] = useState<Lecture>({ etape: 0, t: 0, lecture: false, attente: false });
  const [demande, setDemande] = useState(false);
  // Le type public du WebView ne déclare pas sa référence : on ne garde que ce qui sert.
  const web = useRef<{ injectJavaScript: (js: string) => void } | null>(null);
  const position = useRef<{ etape: number; t: number } | null>(null);
  const derniereNote = useRef(0);

  // La vidéo : la copie du téléphone d'abord (sans réseau), puis le site.
  useEffect(() => {
    if (!t) return;
    let off = false;
    t.detailGarde(id).then((v) => !off && v && setVideo((cur) => cur ?? v));
    t.position(id).then((p) => (position.current = p));
    loadAnnales<unknown>(`/api/videos/${id}`, (data) => {
      const v = lireVideo(data, API_URL);
      if (!off && v) setVideo(v);
    }).catch(() => {
      if (!off) setVideo((cur) => (cur ? cur : (setIntrouvable(true), null)));
    });
    AsyncStorage.getItem(CLE_QUALITE).then((q) => {
      if (!off && (q === "auto" || QUALITES.includes(q as never))) setChoix(q as ChoixQualite);
    });
    return () => {
      off = true;
    };
  }, [id, t]);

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
  const etapesPretes = video ? video.etapes.filter((e) => etapePrete(e, q, presents)).length : 0;
  const toutLa = !!video && etapesPretes === video.etapes.length;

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
  const liste: EtapeLecteur[] = useMemo(() => {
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
    if (pret && liste.length) envoyer({ cmd: "liste", etapes: liste });
  }, [pret, liste, envoyer]);

  // Page prête : on se place à l'étape où l'élève s'était arrêté, sans lancer.
  const place = useRef(false);
  useEffect(() => {
    if (!pret || !video || place.current) return;
    place.current = true;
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
    telecharger(lecture.etape);
    envoyer(lecture.attente || lecture.t > 0 ? { cmd: "jouer" } : { cmd: "aller", etape: lecture.etape, t: lecture.t, jouer: true });
  }

  function allerA(etape: number) {
    if (!video) return;
    telecharger(etape);
    envoyer({ cmd: "aller", etape, t: 0, jouer: true });
  }

  function onMessage(e: WebViewMessageEvent) {
    const m = lireMessageLecteur(e.nativeEvent.data);
    if (!m) return;
    if (m.type === "pret") setPret(true);
    else if (m.type === "etat") {
      setLecture({ etape: m.etape, t: m.t, lecture: m.lecture, attente: m.attente });
      const maintenant = Date.now();
      if (t && m.etape >= 0 && maintenant - derniereNote.current > 4000) {
        derniereNote.current = maintenant;
        void t.noterPosition(id, m.etape, m.t);
      }
    } else if (m.type === "fin") {
      if (t) void t.noterPosition(id, 0, 0);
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

  const titre = video ? titreDe(video, ar) : "";
  const consignes = video ? consignesDe(video, ar) : null;
  const etapeCourante = video?.etapes[lecture.etape];
  const enCours = dl?.enCours;

  return (
    <View className="flex-1" style={{ backgroundColor: colors.background, paddingTop: insets.top }}>
      <View className="flex-row items-center gap-2 px-3 pb-2 pt-1">
        <Pressable
          onPress={() => (router.canGoBack() ? router.back() : router.replace("/(tabs)/library"))}
          accessibilityRole="button"
          accessibilityLabel={ar ? "رجوع" : "Retour"}
          className="h-11 w-11 items-center justify-center rounded-full bg-white/90 active:scale-[0.95]"
          style={shadowSoft}
        >
          <Back size={20} weight="bold" color={colors.ink} />
        </Pressable>
        <Text numberOfLines={2} className="min-w-0 flex-1 px-1 text-[15px] font-bold text-ink">
          {titre || (ar ? "فيديو" : "Vidéo")}
        </Text>
      </View>

      {!t ? (
        <Message texte={ar ? "تُشاهد الفيديوهات في تطبيق BacUp على الهاتف." : "Les vidéos se regardent dans l'appli BacUp, sur le téléphone."} />
      ) : !video ? (
        introuvable ? (
          <Message texte={ar ? "تعذّر تحميل هذا الفيديو. تحقق من الاتصال ثم أعد المحاولة." : "Cette vidéo ne se charge pas. Vérifie ta connexion, puis réessaie."} />
        ) : (
          <View className="flex-1 items-center justify-center">
            <ActivityIndicator color={colors.brand} />
          </View>
        )
      ) : (
        <ScrollView contentContainerStyle={{ paddingBottom: insets.bottom + 32 }}>
          {consignes ? (
            <View className="px-4 pb-3">
              <Surface className="p-4">
                <Text className="text-[11px] font-bold uppercase tracking-wide text-muted">{ar ? "التعليمات" : "Consignes"}</Text>
                <Text className="mt-1.5 text-[14px] leading-[21px] text-ink">{consignes}</Text>
              </Surface>
            </View>
          ) : null}

          {/* Lecteur 16:9 */}
          <View style={{ width: "100%", aspectRatio: 16 / 9, backgroundColor: "#000" }}>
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
            {etapesPretes === 0 && !lecture.lecture ? (
              <Pressable onPress={regarder} className="absolute inset-0 items-center justify-center" accessibilityRole="button" accessibilityLabel={ar ? "مشاهدة" : "Regarder"}>
                <View className="flex-row items-center gap-2 rounded-full px-5 py-3" style={{ backgroundColor: colors.brand }}>
                  {demande && enCours ? <ActivityIndicator size="small" color="#fff" /> : <Play size={18} weight="fill" color="#fff" />}
                  <Text className="text-[15px] font-bold" style={{ color: "#fff" }}>
                    {demande ? (ar ? "جارٍ التنزيل…" : "Téléchargement…") : ar ? "مشاهدة" : "Regarder"}
                  </Text>
                </View>
              </Pressable>
            ) : null}
          </View>

          {/* Commandes */}
          <View className="flex-row items-center gap-2 px-4 pt-3">
            <RondBouton label={ar ? "المرحلة السابقة" : "Étape précédente"} onPress={() => allerA(Math.max(0, lecture.etape - 1))} disabled={lecture.etape === 0}>
              {I18nManager.isRTL ? <SkipForward size={18} weight="fill" color={colors.ink} /> : <SkipBack size={18} weight="fill" color={colors.ink} />}
            </RondBouton>
            <RondBouton
              plein
              label={lecture.lecture ? (ar ? "إيقاف مؤقت" : "Pause") : ar ? "تشغيل" : "Lecture"}
              onPress={() => (lecture.lecture ? envoyer({ cmd: "pause" }) : regarder())}
            >
              {lecture.lecture ? <Pause size={20} weight="fill" color="#fff" /> : <Play size={20} weight="fill" color="#fff" />}
            </RondBouton>
            <RondBouton
              label={ar ? "المرحلة التالية" : "Étape suivante"}
              onPress={() => allerA(Math.min(video.etapes.length - 1, lecture.etape + 1))}
              disabled={lecture.etape >= video.etapes.length - 1}
            >
              {I18nManager.isRTL ? <SkipBack size={18} weight="fill" color={colors.ink} /> : <SkipForward size={18} weight="fill" color={colors.ink} />}
            </RondBouton>
            <View className="min-w-0 flex-1 ps-1">
              <Text numberOfLines={1} className="text-[13px] font-bold text-ink">
                {ar ? `المرحلة ${lecture.etape + 1}/${video.etapes.length}` : `Étape ${lecture.etape + 1}/${video.etapes.length}`}
                {etapeCourante ? ` · ${horloge(lecture.t)} / ${horloge(etapeCourante.duree)}` : ""}
              </Text>
              {lecture.attente ? (
                <Text numberOfLines={1} className="text-xs text-muted">
                  {ar ? "في انتظار التنزيل…" : "En attente du téléchargement…"}
                </Text>
              ) : etapeCourante ? (
                <Text numberOfLines={1} className="text-xs text-muted">
                  {etapeCourante.titre}
                </Text>
              ) : null}
            </View>
          </View>

          {/* Téléchargement */}
          <View className="px-4 pt-4">
            <Surface className="gap-3 p-4">
              <View className="flex-row items-center gap-2">
                {toutLa ? <CheckCircle size={20} weight="fill" color={colors.brand2} /> : <CloudArrowDown size={20} weight="duotone" color={colors.brand} />}
                <Text className="min-w-0 flex-1 text-[13px] font-semibold text-ink">
                  {toutLa
                    ? ar
                      ? `على الهاتف · تُشاهد دون اتصال · ${mo(t.octetsGardes(video), true)}`
                      : `Sur le téléphone · se regarde sans connexion · ${mo(t.octetsGardes(video))}`
                    : ar
                      ? `${etapesPretes}/${video.etapes.length} مراحل على الهاتف · ${mo(poidsTotal(video, q), true)} في ${q}`
                      : `${etapesPretes}/${video.etapes.length} étapes sur le téléphone · ${mo(poidsTotal(video, q))} en ${q}`}
                </Text>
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
              <View className="flex-row flex-wrap items-center gap-2">
                {(["auto", ...video.qualites] as ChoixQualite[]).map((c) => (
                  <Pressable
                    key={c}
                    onPress={() => void changerQualite(c)}
                    accessibilityRole="button"
                    accessibilityState={{ selected: choix === c }}
                    className="rounded-full px-3 py-1.5 active:scale-[0.96]"
                    style={{ backgroundColor: choix === c ? colors.ink : "rgba(255,255,255,0.9)", borderWidth: 1, borderColor: choix === c ? colors.ink : colors.line }}
                  >
                    <Text className="text-[12px] font-semibold" style={{ color: choix === c ? "#fff" : colors.ink }}>
                      {c === "auto" ? (ar ? `تلقائي (${q})` : `Auto (${q})`) : c}
                    </Text>
                  </Pressable>
                ))}
              </View>
              <View className="flex-row flex-wrap gap-2">
                {!toutLa ? (
                  <Pressable onPress={() => telecharger(lecture.etape)} className="flex-row items-center gap-1.5 rounded-full px-4 py-2 active:scale-[0.97]" style={{ backgroundColor: colors.ink }}>
                    <DownloadSimple size={15} weight="bold" color="#fff" />
                    <Text className="text-[13px] font-semibold" style={{ color: "#fff" }}>
                      {ar ? "تنزيل للمشاهدة لاحقاً" : "Télécharger pour plus tard"}
                    </Text>
                  </Pressable>
                ) : null}
                {etapesPretes > 0 ? (
                  <Pressable onPress={retirer} className="flex-row items-center gap-1.5 rounded-full px-4 py-2 active:scale-[0.97]" style={{ backgroundColor: colors.field }}>
                    <Trash size={15} weight="bold" color={colors.rose} />
                    <Text className="text-[13px] font-semibold" style={{ color: colors.rose }}>
                      {ar ? "حذف من الهاتف" : "Retirer du téléphone"}
                    </Text>
                  </Pressable>
                ) : null}
              </View>
              {Platform.OS === "ios" ? (
                <Text className="text-[11px] leading-4 text-muted">
                  {ar ? "لا صوت؟ أوقف الوضع الصامت في الهاتف." : "Pas de son ? Enlève le mode silencieux du téléphone."}
                </Text>
              ) : null}
            </Surface>
          </View>

          {/* Étapes */}
          <View className="gap-2 px-4 pt-4">
            {video.etapes.map((e, i) => {
              const ok = etapePrete(e, q, presents);
              const charge = enCours && fichiersEtape(video, i, q).some((f) => f.sha256 === enCours.sha256);
              const actuelle = i === lecture.etape;
              return (
                <Pressable key={e.numero} onPress={() => allerA(i)} accessibilityRole="button" className="active:scale-[0.99]">
                  <Surface className="flex-row items-center gap-3 px-4 py-3" style={actuelle ? { borderWidth: 1.5, borderColor: colors.brand } : undefined}>
                    <Text className="w-6 text-center text-[13px] font-bold" style={{ color: actuelle ? colors.brand : colors.muted, fontVariant: ["tabular-nums"] }}>
                      {i + 1}
                    </Text>
                    <View className="min-w-0 flex-1">
                      <Text numberOfLines={2} className="text-[14px] font-semibold text-ink">
                        {e.titre}
                      </Text>
                      <Text className="text-xs text-muted">{dureeTexte(e.duree, ar)}</Text>
                    </View>
                    {ok ? (
                      <CheckCircle size={18} weight="fill" color={colors.brand2} />
                    ) : charge ? (
                      <ActivityIndicator size="small" color={colors.brand} />
                    ) : (
                      <CloudArrowDown size={18} weight="regular" color={colors.muted} />
                    )}
                  </Surface>
                </Pressable>
              );
            })}
          </View>
        </ScrollView>
      )}
    </View>
  );
}

function RondBouton({ children, onPress, label, plein, disabled }: { children: React.ReactNode; onPress: () => void; label: string; plein?: boolean; disabled?: boolean }) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={label}
      className="h-11 w-11 items-center justify-center rounded-full active:scale-[0.94]"
      style={[{ backgroundColor: plein ? colors.brand : "rgba(255,255,255,0.95)", opacity: disabled ? 0.4 : 1 }, plein ? undefined : shadowSoft]}
    >
      {children}
    </Pressable>
  );
}

function Message({ texte }: { texte: string }) {
  return (
    <View className="flex-1 justify-center px-5">
      <Surface className="items-center gap-3 p-5">
        <WarningCircle size={30} weight="duotone" color={colors.brand} />
        <Text className="text-center text-[14px] leading-5 text-ink">{texte}</Text>
      </Surface>
    </View>
  );
}
