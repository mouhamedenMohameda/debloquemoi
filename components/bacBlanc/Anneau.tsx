/**
 * Anneau de progression d'un chapitre (Bac blanc du jour) : il se remplit
 * en douceur à l'affichage, sauf si « Réduire les animations » est activé.
 */
import { useEffect, useRef, useState } from "react";
import { AccessibilityInfo, Animated, Easing, View } from "react-native";
import Svg, { Circle } from "react-native-svg";

import { Text } from "@/components/ui";

const CercleAnime = Animated.createAnimatedComponent(Circle);

/** true quand l'élève a demandé moins d'animations dans les réglages du téléphone. */
export function useMoinsDAnimations(): boolean {
  const [moins, setMoins] = useState(false);
  useEffect(() => {
    let actif = true;
    AccessibilityInfo.isReduceMotionEnabled()
      .then((v) => {
        if (actif) setMoins(v);
      })
      .catch(() => {
        /* réglage illisible : animations normales */
      });
    const sub = AccessibilityInfo.addEventListener("reduceMotionChanged", setMoins);
    return () => {
      actif = false;
      sub.remove();
    };
  }, []);
  return moins;
}

export function Anneau({
  taille,
  epaisseur,
  part,
  couleur,
  fond,
  texte,
  texteCouleur,
  texteTaille,
}: {
  taille: number;
  epaisseur: number;
  /** Part remplie, de 0 à 1. */
  part: number;
  couleur: string;
  fond: string;
  texte: string;
  texteCouleur: string;
  texteTaille: number;
}) {
  const moins = useMoinsDAnimations();
  const r = (taille - epaisseur) / 2;
  const tour = 2 * Math.PI * r;
  const cible = tour * (1 - Math.max(0, Math.min(1, part)));
  const decalage = useRef(new Animated.Value(tour)).current;

  useEffect(() => {
    if (moins) {
      decalage.setValue(cible);
      return;
    }
    const a = Animated.timing(decalage, {
      toValue: cible,
      duration: 800,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: false,
    });
    a.start();
    return () => a.stop();
  }, [cible, moins, decalage]);

  return (
    <View style={{ width: taille, height: taille, alignItems: "center", justifyContent: "center" }}>
      <Svg width={taille} height={taille} style={{ position: "absolute", transform: [{ rotate: "-90deg" }] }}>
        <Circle cx={taille / 2} cy={taille / 2} r={r} stroke={fond} strokeWidth={epaisseur} fill="none" />
        {part > 0 ? (
          <CercleAnime
            cx={taille / 2}
            cy={taille / 2}
            r={r}
            stroke={couleur}
            strokeWidth={epaisseur}
            strokeLinecap="round"
            fill="none"
            strokeDasharray={`${tour} ${tour}`}
            strokeDashoffset={decalage}
          />
        ) : null}
      </Svg>
      <Text style={{ fontSize: texteTaille, color: texteCouleur }} className="font-extrabold text-center">
        {texte}
      </Text>
    </View>
  );
}
