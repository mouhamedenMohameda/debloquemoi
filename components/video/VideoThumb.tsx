/**
 * Vignette d'une vidéo (le site ne donne pas d'image) : un fond sombre chaud,
 * le numéro de la vidéo dans sa série en grand, la durée, et où l'élève en est
 * (barre d'avance, « Vue », copie sur le téléphone), et un cadenas sur une
 * vidéo réservée aux abonnés.
 */
import { LinearGradient } from "expo-linear-gradient";
import { Check, DownloadSimple, LockSimple, Play } from "phosphor-react-native";
import { View } from "react-native";

import { Text } from "@/components/ui";
import { chrono, numero, type EtatSerie } from "@/lib/videoUi";

const FOND = ["#a3360b", "#4a1f10", "#1b1b1f"] as const;
const LIEUX = [0, 0.5, 1] as const;

export function VideoThumb({
  rang,
  duree,
  etat = "nouvelle",
  avance = 0,
  horsLigne = false,
  largeur,
  ar = false,
  ferme = false,
}: {
  rang: number;
  duree: number;
  etat?: EtatSerie;
  avance?: number;
  horsLigne?: boolean;
  largeur: number;
  ar?: boolean;
  ferme?: boolean;
}) {
  const hauteur = Math.round((largeur * 9) / 16);
  const petit = largeur < 150;
  const rayon = petit ? 14 : 20;
  return (
    <View style={{ width: largeur, height: hauteur, borderRadius: rayon, overflow: "hidden", backgroundColor: "#1b1b1f" }}>
      <LinearGradient colors={FOND as unknown as [string, string, string]} locations={LIEUX as unknown as [number, number, number]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={{ position: "absolute", inset: 0 }} />
      {/* Halo orange, comme une lumière de plateau */}
      <View
        style={{
          position: "absolute",
          width: hauteur * 1.4,
          height: hauteur * 1.4,
          borderRadius: hauteur,
          top: -hauteur * 0.7,
          right: -hauteur * 0.35,
          backgroundColor: "rgba(251,146,60,0.18)",
        }}
      />
      <Text
        className="font-black"
        style={{
          position: "absolute",
          left: petit ? 10 : 14,
          top: petit ? 4 : 8,
          color: "rgba(255,255,255,0.94)",
          fontSize: Math.round(hauteur * (petit ? 0.42 : 0.38)),
          lineHeight: Math.round(hauteur * (petit ? 0.52 : 0.46)),
          letterSpacing: -1,
          fontVariant: ["tabular-nums"],
        }}
      >
        {numero(rang)}
      </Text>

      {/* Bouton de lecture discret, au centre à droite */}
      {!petit ? (
        <View
          style={{
            position: "absolute",
            right: 14,
            top: hauteur / 2 - 20,
            width: 40,
            height: 40,
            borderRadius: 20,
            alignItems: "center",
            justifyContent: "center",
            backgroundColor: "rgba(255,255,255,0.16)",
            borderWidth: 1,
            borderColor: "rgba(255,255,255,0.22)",
          }}
        >
          {ferme ? <LockSimple size={18} weight="fill" color="#fff" /> : <Play size={16} weight="fill" color="#fff" />}
        </View>
      ) : ferme ? (
        <View
          style={{
            position: "absolute",
            right: 8,
            top: hauteur / 2 - 14,
            width: 28,
            height: 28,
            borderRadius: 14,
            alignItems: "center",
            justifyContent: "center",
            backgroundColor: "rgba(0,0,0,0.5)",
          }}
        >
          <LockSimple size={14} weight="fill" color="#fff" />
        </View>
      ) : null}

      {/* Vue / sur le téléphone */}
      <View style={{ position: "absolute", top: petit ? 6 : 10, right: petit ? 6 : 10, flexDirection: "row", gap: 4 }}>
        {etat === "vue" ? (
          <View className="flex-row items-center gap-1 rounded-full px-1.5 py-0.5" style={{ backgroundColor: "rgba(21,127,59,0.92)" }}>
            <Check size={petit ? 10 : 11} weight="bold" color="#fff" />
            {petit ? null : (
              <Text className="text-[10px] font-bold" style={{ color: "#fff" }}>
                {ar ? "شوهد" : "Vue"}
              </Text>
            )}
          </View>
        ) : null}
        {horsLigne && !petit ? (
          <View className="h-[18px] w-[18px] items-center justify-center rounded-full" style={{ backgroundColor: "rgba(0,0,0,0.45)" }}>
            <DownloadSimple size={11} weight="bold" color="#fff" />
          </View>
        ) : null}
      </View>

      {/* Réservée aux abonnés */}
      {ferme && !petit ? (
        <View className="flex-row items-center gap-1 rounded-full px-2 py-0.5" style={{ position: "absolute", bottom: etat === "commencee" ? 9 : 6, left: 10, backgroundColor: "rgba(0,0,0,0.62)" }}>
          <LockSimple size={11} weight="fill" color="#fff" />
          <Text className="text-[10px] font-bold" style={{ color: "#fff" }}>
            {ar ? "للمشتركين" : "Abonnés"}
          </Text>
        </View>
      ) : null}

      {/* Durée */}
      <View
        className="rounded-md px-1.5 py-0.5"
        style={{ position: "absolute", bottom: etat === "commencee" ? 9 : 6, right: petit ? 6 : 10, backgroundColor: "rgba(0,0,0,0.62)" }}
      >
        <Text className="text-[10px] font-bold" style={{ color: "#fff", fontVariant: ["tabular-nums"] }}>
          {chrono(duree)}
        </Text>
      </View>

      {/* Avance */}
      {etat === "commencee" ? (
        <View style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 3, backgroundColor: "rgba(255,255,255,0.22)" }}>
          <View style={{ height: 3, width: `${Math.round(Math.max(0.04, avance) * 100)}%`, backgroundColor: "#fb923c" }} />
        </View>
      ) : null}
    </View>
  );
}
