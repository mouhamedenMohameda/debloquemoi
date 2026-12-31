/**
 * Commandes du lecteur, dessinées par l'appli au-dessus de l'image (la page du
 * WebView ne montre que la vidéo) :
 *
 *   - affiche avant la première lecture (titre, durée, « Regarder »), avec la
 *     préparation de la première étape ;
 *   - lecture/pause, étape précédente/suivante, ±10 s (double toucher sur les
 *     côtés, ou boutons en plein écran), frise des étapes ;
 *   - elles s'effacent après 3 s de lecture et reviennent au toucher ;
 *   - plein écran couché : barre du haut (sortir, tourner dans l'autre sens,
 *     liste des étapes), grandes commandes, marges de l'encoche ;
 *   - fin de la vidéo : revoir, ou passer à la vidéo suivante de la série.
 */
import { LinearGradient } from "expo-linear-gradient";
import {
  ArrowClockwise,
  ArrowCounterClockwise,
  CaretDown,
  CheckCircle,
  CornersIn,
  CornersOut,
  DeviceRotate,
  ListNumbers,
  Pause,
  Play,
  SkipBack,
  SkipForward,
  X,
} from "phosphor-react-native";
import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { ActivityIndicator, Animated, I18nManager, Pressable, ScrollView, StyleSheet, View, type GestureResponderEvent, type LayoutChangeEvent } from "react-native";

import { Text } from "@/components/ui";
import { Frise } from "@/components/video/Frise";
import { colors, shadowBrand } from "@/lib/theme";
import { chrono, dureeCourte, dureeTotale, ecoule, numero, sauter } from "@/lib/videoUi";

const BLANC = "#fff";
const ORANGE = "#fb923c";
const ATTENTE_MS = 3200;
const DOUBLE_MS = 280;

export type Marges = { gauche: number; droite: number; haut: number; bas: number };

export type CommandesProps = {
  plein: boolean;
  marges?: Marges;
  etapes: { titre: string; duree: number }[];
  etape: number;
  t: number;
  lecture: boolean;
  attente: boolean;
  /** La vidéo a déjà été lancée (ou l'élève reprend là où il s'était arrêté). */
  commence: boolean;
  fini: boolean;
  titre: string;
  sousTitre: string;
  /** Préparation de la première étape (0 à 1), ou null. */
  preparation: number | null;
  suivante: string | null;
  ar: boolean;
  onJouer: () => void;
  onPause: () => void;
  onAller: (etape: number, t: number) => void;
  onPlein: () => void;
  onQuitter: () => void;
  onTourner: () => void;
  onSuivante: () => void;
  onRevoir: () => void;
};

export function Commandes(p: CommandesProps) {
  const { plein, ar, etapes } = p;
  const durees = etapes.map((e) => e.duree);
  const [visible, setVisible] = useState(true);
  const [panneau, setPanneau] = useState(false);
  const [bulle, setBulle] = useState<{ cote: -1 | 1; n: number } | null>(null);
  const opacite = useRef(new Animated.Value(1)).current;
  const opaciteBulle = useRef(new Animated.Value(0)).current;
  const largeur = useRef(0);
  const minuterie = useRef<ReturnType<typeof setTimeout> | null>(null);
  const simple = useRef<ReturnType<typeof setTimeout> | null>(null);
  const dernierToucher = useRef<{ quand: number; cote: -1 | 0 | 1 }>({ quand: 0, cote: 0 });

  const toujours = !p.lecture || p.attente || p.fini || panneau;

  const montrer = useCallback(
    (v: boolean) => {
      setVisible(v);
      Animated.timing(opacite, { toValue: v ? 1 : 0, duration: v ? 160 : 320, useNativeDriver: true }).start();
    },
    [opacite],
  );

  // Effacement après 3 s de lecture ; toujours visibles à l'arrêt.
  const relancer = useCallback(() => {
    if (minuterie.current) clearTimeout(minuterie.current);
    minuterie.current = setTimeout(() => montrer(false), ATTENTE_MS);
  }, [montrer]);

  useEffect(() => {
    if (toujours) {
      if (minuterie.current) clearTimeout(minuterie.current);
      if (!visible) montrer(true);
    } else if (visible) relancer();
  }, [toujours, visible, montrer, relancer]);

  useEffect(
    () => () => {
      if (minuterie.current) clearTimeout(minuterie.current);
      if (simple.current) clearTimeout(simple.current);
    },
    [],
  );

  /** Chaque bouton garde les commandes affichées un moment de plus. */
  const avec = (f: () => void) => () => {
    f();
    if (!toujours) relancer();
  };

  function sauterDe(cote: -1 | 1) {
    const cible = sauter(durees, p.etape, p.t, cote * 10);
    p.onAller(cible.etape, cible.t);
    setBulle((b) => ({ cote, n: b && b.cote === cote ? b.n + 1 : 1 }));
    opaciteBulle.setValue(1);
    Animated.timing(opaciteBulle, { toValue: 0, duration: 700, delay: 350, useNativeDriver: true }).start(({ finished }) => finished && setBulle(null));
  }

  // Un toucher montre ou cache les commandes ; deux touchers rapides sur un côté font ±10 s.
  function toucher(e: GestureResponderEvent) {
    const x = e.nativeEvent.locationX;
    const w = largeur.current || 1;
    const physique: -1 | 0 | 1 = x < w * 0.36 ? -1 : x > w * 0.64 ? 1 : 0;
    const cote = (I18nManager.isRTL ? -physique : physique) as -1 | 0 | 1;
    const maintenant = Date.now();
    const avant = dernierToucher.current;
    if (p.commence && cote !== 0 && avant.cote === cote && maintenant - avant.quand < DOUBLE_MS) {
      if (simple.current) clearTimeout(simple.current);
      dernierToucher.current = { quand: maintenant, cote };
      sauterDe(cote);
      return;
    }
    dernierToucher.current = { quand: maintenant, cote };
    const basculer = () => (visible ? (toujours ? undefined : montrer(false)) : (montrer(true), relancer()));
    if (p.commence && cote !== 0) {
      if (simple.current) clearTimeout(simple.current);
      simple.current = setTimeout(basculer, DOUBLE_MS);
    } else basculer();
  }

  const total = dureeTotale(durees);
  const ecouleS = ecoule(durees, p.etape, p.t);
  const etapeCourante = etapes[p.etape];
  const m = plein ? (p.marges ?? { gauche: 16, droite: 16, haut: 12, bas: 12 }) : { gauche: 12, droite: 12, haut: 10, bas: 6 };
  const Precedente = I18nManager.isRTL ? SkipForward : SkipBack;
  const Suivante = I18nManager.isRTL ? SkipBack : SkipForward;
  const Moins = I18nManager.isRTL ? ArrowClockwise : ArrowCounterClockwise;
  const Plus = I18nManager.isRTL ? ArrowCounterClockwise : ArrowClockwise;
  const grand = plein ? 72 : 60;
  const moyen = plein ? 50 : 44;

  const affiche = !p.commence && !p.lecture && !p.fini;

  return (
    <View style={StyleSheet.absoluteFill} onLayout={(e: LayoutChangeEvent) => (largeur.current = e.nativeEvent.layout.width)}>
      {/* Zone de toucher, sous les commandes */}
      <Pressable style={StyleSheet.absoluteFill} onPress={toucher} accessibilityLabel={ar ? "إظهار أدوات التحكم" : "Afficher les commandes"} />

      {/* ±10 s */}
      {bulle ? (
        <Animated.View
          pointerEvents="none"
          style={{
            position: "absolute",
            top: 0,
            bottom: 0,
            width: "34%",
            ...(bulle.cote === (I18nManager.isRTL ? 1 : -1) ? { left: 0 } : { right: 0 }),
            alignItems: "center",
            justifyContent: "center",
            opacity: opaciteBulle,
          }}
        >
          <View className="items-center justify-center rounded-full" style={{ width: 86, height: 86, backgroundColor: "rgba(255,255,255,0.16)" }}>
            {bulle.cote === -1 ? <Moins size={22} weight="bold" color={BLANC} /> : <Plus size={22} weight="bold" color={BLANC} />}
            <Text className="mt-0.5 text-[12px] font-bold" style={{ color: BLANC }}>
              {`${bulle.cote === -1 ? "−" : "+"}${bulle.n * 10} s`}
            </Text>
          </View>
        </Animated.View>
      ) : null}

      {!affiche ? (
        <Animated.View pointerEvents={visible ? "box-none" : "none"} style={[StyleSheet.absoluteFill, { opacity: opacite }]}>
          <LinearGradient pointerEvents="none" colors={["rgba(0,0,0,0.62)", "rgba(0,0,0,0)"]} style={{ position: "absolute", top: 0, left: 0, right: 0, height: plein ? 120 : 64 }} />
          <LinearGradient pointerEvents="none" colors={["rgba(0,0,0,0)", "rgba(0,0,0,0.72)"]} style={{ position: "absolute", bottom: 0, left: 0, right: 0, height: plein ? 150 : 84 }} />
          <View pointerEvents="none" style={[StyleSheet.absoluteFill, { backgroundColor: p.lecture ? "rgba(0,0,0,0.08)" : "rgba(0,0,0,0.22)" }]} />

          {/* Haut */}
          {plein ? (
            <View className="flex-row items-center gap-3" style={{ position: "absolute", top: m.haut, left: m.gauche, right: m.droite }}>
              <BoutonVerre label={ar ? "الخروج من ملء الشاشة" : "Quitter le plein écran"} onPress={avec(p.onQuitter)} taille={42}>
                <CaretDown size={20} weight="bold" color={BLANC} />
              </BoutonVerre>
              <View className="min-w-0 flex-1">
                <Text numberOfLines={1} className="text-[16px] font-extrabold" style={{ color: BLANC }}>
                  {p.titre}
                </Text>
                <Text numberOfLines={1} className="text-[12px] font-semibold" style={{ color: "rgba(255,255,255,0.72)" }}>
                  {p.sousTitre}
                </Text>
              </View>
              <BoutonVerre label={ar ? "تدوير في الاتجاه الآخر" : "Tourner dans l'autre sens"} onPress={avec(p.onTourner)} taille={42}>
                <DeviceRotate size={20} weight="bold" color={BLANC} />
              </BoutonVerre>
              <BoutonVerre label={ar ? "المراحل" : "Étapes"} onPress={avec(() => setPanneau(true))} taille={42}>
                <ListNumbers size={20} weight="bold" color={BLANC} />
              </BoutonVerre>
            </View>
          ) : etapeCourante ? (
            <View pointerEvents="none" className="flex-row items-center gap-2" style={{ position: "absolute", top: m.haut, left: m.gauche, right: m.droite }}>
              <View className="rounded-full px-2 py-0.5" style={{ backgroundColor: "rgba(255,255,255,0.18)" }}>
                <Text className="text-[11px] font-bold" style={{ color: BLANC, fontVariant: ["tabular-nums"] }}>
                  {`${p.etape + 1}/${etapes.length}`}
                </Text>
              </View>
              <Text numberOfLines={1} className="min-w-0 flex-1 text-[12px] font-semibold" style={{ color: "rgba(255,255,255,0.9)" }}>
                {etapeCourante.titre}
              </Text>
            </View>
          ) : null}

          {/* Centre */}
          <View pointerEvents="box-none" className="flex-row items-center justify-center" style={[StyleSheet.absoluteFill, { gap: plein ? 28 : 22 }]}>
            {plein ? (
              <BoutonVerre label={ar ? "رجوع 10 ثوان" : "Reculer de 10 s"} onPress={avec(() => sauterDe(-1))} taille={moyen} nu>
                <Moins size={24} weight="bold" color={BLANC} />
              </BoutonVerre>
            ) : null}
            <BoutonVerre label={ar ? "المرحلة السابقة" : "Étape précédente"} onPress={avec(() => p.onAller(p.t > 3 ? p.etape : Math.max(0, p.etape - 1), 0))} taille={moyen} desactive={p.etape === 0 && p.t < 3}>
              <Precedente size={plein ? 22 : 20} weight="fill" color={BLANC} />
            </BoutonVerre>
            {p.attente ? (
              <View className="items-center justify-center rounded-full" style={{ width: grand, height: grand, backgroundColor: "rgba(0,0,0,0.35)" }}>
                <ActivityIndicator color={BLANC} />
              </View>
            ) : (
              <Pressable
                onPress={avec(p.lecture ? p.onPause : p.onJouer)}
                accessibilityRole="button"
                accessibilityLabel={p.lecture ? (ar ? "إيقاف مؤقت" : "Pause") : ar ? "تشغيل" : "Lecture"}
                className="items-center justify-center rounded-full active:scale-[0.94]"
                style={[{ width: grand, height: grand, backgroundColor: colors.brand }, shadowBrand]}
              >
                {p.lecture ? <Pause size={plein ? 30 : 26} weight="fill" color={BLANC} /> : <Play size={plein ? 30 : 26} weight="fill" color={BLANC} style={{ marginStart: 3 }} />}
              </Pressable>
            )}
            <BoutonVerre label={ar ? "المرحلة التالية" : "Étape suivante"} onPress={avec(() => p.onAller(Math.min(etapes.length - 1, p.etape + 1), 0))} taille={moyen} desactive={p.etape >= etapes.length - 1}>
              <Suivante size={plein ? 22 : 20} weight="fill" color={BLANC} />
            </BoutonVerre>
            {plein ? (
              <BoutonVerre label={ar ? "تقديم 10 ثوان" : "Avancer de 10 s"} onPress={avec(() => sauterDe(1))} taille={moyen} nu>
                <Plus size={24} weight="bold" color={BLANC} />
              </BoutonVerre>
            ) : null}
          </View>
          {p.attente ? (
            <View pointerEvents="none" className="items-center" style={{ position: "absolute", left: 0, right: 0, top: "50%", marginTop: grand / 2 + 10 }}>
              <Text className="text-[12px] font-semibold" style={{ color: "rgba(255,255,255,0.85)" }}>
                {ar ? `جارٍ تحضير المرحلة ${p.etape + 1}…` : `Préparation de l'étape ${p.etape + 1}…`}
              </Text>
            </View>
          ) : null}

          {/* Bas */}
          <View pointerEvents="box-none" style={{ position: "absolute", left: m.gauche, right: m.droite, bottom: m.bas }}>
            <View pointerEvents="box-none" className="flex-row items-center gap-2">
              <Text className={plein ? "text-[13px] font-bold" : "text-[12px] font-bold"} style={{ color: BLANC, fontVariant: ["tabular-nums"] }}>
                {`${chrono(ecouleS)} / ${chrono(total)}`}
              </Text>
              {plein && etapeCourante ? (
                <Text numberOfLines={1} className="min-w-0 flex-1 text-[13px] font-semibold" style={{ color: "rgba(255,255,255,0.78)" }}>
                  {`·  ${ar ? "المرحلة" : "Étape"} ${p.etape + 1} · ${etapeCourante.titre}`}
                </Text>
              ) : (
                <View className="flex-1" />
              )}
              {plein ? null : (
                <BoutonVerre label={ar ? "ملء الشاشة" : "Plein écran"} onPress={avec(p.onPlein)} taille={34} nu>
                  <CornersOut size={20} weight="bold" color={BLANC} />
                </BoutonVerre>
              )}
              {plein ? (
                <BoutonVerre label={ar ? "الخروج من ملء الشاشة" : "Quitter le plein écran"} onPress={avec(p.onQuitter)} taille={38} nu>
                  <CornersIn size={22} weight="bold" color={BLANC} />
                </BoutonVerre>
              ) : null}
            </View>
            <Frise durees={durees} etape={p.etape} t={p.t} onAller={(e, t) => (p.onAller(e, t), relancer())} grande={plein} />
          </View>
        </Animated.View>
      ) : null}

      {/* Fin de la vidéo */}
      {p.fini ? (
        <View className="items-center justify-center" style={[StyleSheet.absoluteFill, { backgroundColor: "rgba(10,10,12,0.78)", paddingHorizontal: 20 }]}>
          <View className="flex-row items-center gap-2">
            <CheckCircle size={plein ? 30 : 24} weight="fill" color="#4ade80" />
            <Text className={plein ? "text-[20px] font-extrabold" : "text-[16px] font-extrabold"} style={{ color: BLANC }}>
              {ar ? "انتهى الفيديو، أحسنت!" : "Vidéo terminée, bravo !"}
            </Text>
          </View>
          <View className="mt-4 flex-row flex-wrap items-center justify-center gap-2.5">
            <Pressable onPress={p.onRevoir} accessibilityRole="button" className="flex-row items-center gap-1.5 rounded-full px-4 py-2.5 active:scale-[0.97]" style={{ backgroundColor: "rgba(255,255,255,0.16)" }}>
              <ArrowCounterClockwise size={16} weight="bold" color={BLANC} />
              <Text className="text-[14px] font-bold" style={{ color: BLANC }}>
                {ar ? "إعادة" : "Revoir"}
              </Text>
            </Pressable>
            {p.suivante ? (
              <Pressable onPress={p.onSuivante} accessibilityRole="button" className="max-w-[300px] flex-row items-center gap-2 rounded-full py-2.5 ps-3 pe-4 active:scale-[0.97]" style={[{ backgroundColor: colors.brand }, shadowBrand]}>
                <Play size={15} weight="fill" color={BLANC} />
                <View className="min-w-0 shrink">
                  <Text className="text-[11px] font-bold uppercase tracking-wide" style={{ color: "rgba(255,255,255,0.8)" }}>
                    {ar ? "الفيديو التالي" : "Vidéo suivante"}
                  </Text>
                  <Text numberOfLines={1} className="text-[14px] font-bold" style={{ color: BLANC }}>
                    {p.suivante}
                  </Text>
                </View>
              </Pressable>
            ) : null}
          </View>
          {plein ? (
            <View style={{ position: "absolute", top: m.haut, left: m.gauche }}>
              <BoutonVerre label={ar ? "الخروج من ملء الشاشة" : "Quitter le plein écran"} onPress={p.onQuitter} taille={42}>
                <CaretDown size={20} weight="bold" color={BLANC} />
              </BoutonVerre>
            </View>
          ) : null}
        </View>
      ) : null}

      {/* Affiche avant la première lecture */}
      {affiche ? (
        <Pressable onPress={p.onJouer} accessibilityRole="button" accessibilityLabel={ar ? "مشاهدة" : "Regarder"} style={StyleSheet.absoluteFill}>
          <LinearGradient colors={["#a3360b", "#4a1f10", "#141416"]} locations={[0, 0.48, 1]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={StyleSheet.absoluteFill} />
          <View pointerEvents="none" style={{ position: "absolute", width: 320, height: 320, borderRadius: 160, top: -170, right: -90, backgroundColor: "rgba(251,146,60,0.16)" }} />
          <View pointerEvents="none" className="flex-1 items-center justify-center px-6">
            <View className="items-center justify-center rounded-full" style={[{ width: grand + 6, height: grand + 6, backgroundColor: colors.brand }, shadowBrand]}>
              {p.preparation !== null ? <ActivityIndicator color={BLANC} /> : <Play size={plein ? 32 : 28} weight="fill" color={BLANC} style={{ marginStart: 3 }} />}
            </View>
            <Text className="mt-3 text-[15px] font-extrabold" style={{ color: BLANC }}>
              {p.preparation !== null
                ? ar
                  ? `جارٍ التحضير… ${Math.round(p.preparation * 100)}٪`
                  : `Préparation… ${Math.round(p.preparation * 100)} %`
                : ar
                  ? "مشاهدة"
                  : "Regarder"}
            </Text>
            <Text className="mt-0.5 text-[12px] font-semibold" style={{ color: "rgba(255,255,255,0.7)" }}>
              {[dureeCourte(total, ar), ar ? `${etapes.length} مراحل` : `${etapes.length} étapes`].join(" · ")}
            </Text>
          </View>
        </Pressable>
      ) : null}

      {/* Plein écran : la liste des étapes, à droite */}
      {plein && panneau ? (
        <View style={[StyleSheet.absoluteFill, { flexDirection: "row" }]}>
          <Pressable style={{ flex: 1 }} onPress={() => setPanneau(false)} accessibilityLabel={ar ? "إغلاق" : "Fermer"} />
          <View style={{ width: 320, marginTop: m.haut, marginBottom: m.bas, marginEnd: m.droite, borderRadius: 24, backgroundColor: "rgba(20,20,24,0.94)", overflow: "hidden" }}>
            <View className="flex-row items-center px-4 pb-2 pt-3">
              <Text className="flex-1 text-[15px] font-extrabold" style={{ color: BLANC }}>
                {ar ? `المراحل · ${etapes.length}` : `Étapes · ${etapes.length}`}
              </Text>
              <BoutonVerre label={ar ? "إغلاق" : "Fermer"} onPress={() => setPanneau(false)} taille={34} nu>
                <X size={18} weight="bold" color={BLANC} />
              </BoutonVerre>
            </View>
            <ScrollView contentContainerStyle={{ paddingHorizontal: 8, paddingBottom: 10 }}>
              {etapes.map((e, k) => {
                const actuelle = k === p.etape;
                return (
                  <Pressable
                    key={k}
                    onPress={() => {
                      p.onAller(k, 0);
                      setPanneau(false);
                    }}
                    accessibilityRole="button"
                    className="flex-row items-center gap-3 rounded-2xl px-2.5 py-2.5 active:bg-white/10"
                    style={actuelle ? { backgroundColor: "rgba(251,146,60,0.16)" } : undefined}
                  >
                    <Text className="w-7 text-[13px] font-black" style={{ color: actuelle ? ORANGE : "rgba(255,255,255,0.5)", fontVariant: ["tabular-nums"] }}>
                      {numero(k + 1)}
                    </Text>
                    <Text numberOfLines={2} className="min-w-0 flex-1 text-[14px] font-semibold" style={{ color: BLANC }}>
                      {e.titre}
                    </Text>
                    <Text className="text-[12px]" style={{ color: "rgba(255,255,255,0.55)", fontVariant: ["tabular-nums"] }}>
                      {chrono(e.duree)}
                    </Text>
                  </Pressable>
                );
              })}
            </ScrollView>
          </View>
        </View>
      ) : null}
    </View>
  );
}

function BoutonVerre({ children, onPress, label, taille, nu, desactive }: { children: ReactNode; onPress: () => void; label: string; taille: number; nu?: boolean; desactive?: boolean }) {
  return (
    <Pressable
      onPress={onPress}
      disabled={desactive}
      accessibilityRole="button"
      accessibilityLabel={label}
      hitSlop={6}
      className="items-center justify-center rounded-full active:scale-[0.92]"
      style={{
        width: taille,
        height: taille,
        opacity: desactive ? 0.35 : 1,
        backgroundColor: nu ? "transparent" : "rgba(255,255,255,0.16)",
        borderWidth: nu ? 0 : StyleSheet.hairlineWidth,
        borderColor: "rgba(255,255,255,0.25)",
      }}
    >
      {children}
    </Pressable>
  );
}
