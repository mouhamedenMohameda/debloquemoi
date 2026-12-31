/**
 * Filigrane « BacUp · 42535400 » qui se déplace sur l'écran (lib/filigrane.ts).
 * Posé au-dessus de toute l'appli, sans capter les touchers ; absent de
 * l'onglet Cours et des vidéos, où les captures sont bloquées.
 */
import { usePathname } from "expo-router";
import { useEffect, useRef } from "react";
import { Animated, Easing, StyleSheet, Text, useWindowDimensions } from "react-native";

import { avecFiligrane, PAS_MS, PLACES, TEXTE_FILIGRANE } from "@/lib/filigrane";

export function Filigrane() {
  const chemin = usePathname();
  const { width, height } = useWindowDimensions();
  const k = useRef(new Animated.Value(0)).current;
  const visible = avecFiligrane(chemin);

  useEffect(() => {
    if (!visible) return;
    k.setValue(0);
    const anim = Animated.loop(
      Animated.timing(k, { toValue: PLACES.length, duration: PAS_MS * PLACES.length, easing: Easing.linear, useNativeDriver: true }),
    );
    anim.start();
    return () => anim.stop();
  }, [visible, k]);

  if (!visible) return null;
  const etapes = [...PLACES, PLACES[0]];
  const entree = etapes.map((_, i) => i);
  const x = k.interpolate({ inputRange: entree, outputRange: etapes.map((p) => p.x * width) });
  const y = k.interpolate({ inputRange: entree, outputRange: etapes.map((p) => p.y * height) });

  return (
    <Animated.View pointerEvents="none" style={[styles.boite, { transform: [{ translateX: x }, { translateY: y }, { rotate: "-18deg" }] }]}>
      <Text style={styles.texte} accessible={false}>
        {TEXTE_FILIGRANE}
      </Text>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  boite: { position: "absolute", top: 0, left: 0, zIndex: 9999, elevation: 9999 },
  texte: { fontSize: 22, fontWeight: "800", color: "rgba(120, 53, 15, 0.13)", letterSpacing: 1 },
});
