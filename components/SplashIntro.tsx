import { useEffect, useRef, useState } from "react";
import { AccessibilityInfo, Animated, Easing, Platform, StyleSheet, Text, View, useWindowDimensions } from "react-native";
import { BrandMark } from "@/components/BrandMark";
import { BrandWordmark } from "@/components/BrandWordmark";

/**
 * Intro de lancement BacUp, « Constellation » : le logo blanc sur orange
 * (même image et même place que l'écran natif), des symboles maths qui
 * montent doucement, puis le mot BacUp, et tout s'efface vers l'app.
 * Environ 1,2 s. Sans animation de mouvement si « Réduire les animations » est actif.
 */

const BG = "#C2410C";
// Le logo natif occupe 62 % d'une boîte de 200 pt : le b fait 0,76 × 124 pt de haut.
const MARK = 94;
const LIFT = 44;
const WORD_H = 40;
const USE_NATIVE = Platform.OS !== "web";

const SYMBOLS = [
  { g: "∫", x: 0.15, y: 0.12, size: 50, o: 0.24 },
  { g: "π", x: 0.8, y: 0.1, size: 34, o: 0.18 },
  { g: "Σ", x: 0.5, y: 0.19, size: 26, o: 0.12 },
  { g: "√x", x: 0.84, y: 0.27, size: 26, o: 0.2 },
  { g: "Δ", x: 0.12, y: 0.33, size: 30, o: 0.14 },
  { g: "∞", x: 0.88, y: 0.47, size: 36, o: 0.16 },
  { g: "θ", x: 0.1, y: 0.56, size: 30, o: 0.2 },
  { g: "∂", x: 0.86, y: 0.66, size: 32, o: 0.22 },
  { g: "x²", x: 0.2, y: 0.74, size: 30, o: 0.16 },
  { g: "f(x)", x: 0.56, y: 0.81, size: 24, o: 0.14 },
  { g: "λ", x: 0.87, y: 0.87, size: 28, o: 0.12 },
  { g: "ℝ", x: 0.15, y: 0.9, size: 30, o: 0.18 },
];

const SERIF = Platform.select({ ios: "Georgia", android: "serif", default: "Georgia, serif" });

export function SplashIntro({ ready, onDone }: { ready: boolean; onDone: () => void }) {
  const { width: W, height: H } = useWindowDimensions();
  const [reduce, setReduce] = useState<boolean | null>(null);
  const [shown, setShown] = useState(false);
  const progress = useRef(new Animated.Value(0)).current;
  const fade = useRef(new Animated.Value(1)).current;
  const start = useRef(Date.now()).current;

  useEffect(() => {
    let alive = true;
    AccessibilityInfo.isReduceMotionEnabled()
      .then((v) => alive && setReduce(v))
      .catch(() => alive && setReduce(false));
    return () => {
      alive = false;
    };
  }, []);

  // 1. Apparition (symboles, mot) une fois la préférence connue.
  useEffect(() => {
    if (reduce === null) return;
    if (reduce) {
      progress.setValue(1);
      setShown(true);
      return;
    }
    Animated.timing(progress, {
      toValue: 1,
      duration: 650,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: USE_NATIVE,
    }).start(() => setShown(true));
  }, [reduce, progress]);

  // 2. Disparition vers l'app quand tout est prêt.
  useEffect(() => {
    if (!shown || !ready) return;
    const wait = Math.max(0, (reduce ? 600 : 850) - (Date.now() - start));
    const t = setTimeout(() => {
      Animated.timing(fade, {
        toValue: 0,
        duration: reduce ? 200 : 320,
        easing: Easing.in(Easing.quad),
        useNativeDriver: USE_NATIVE,
      }).start(() => onDone());
    }, wait);
    return () => clearTimeout(t);
  }, [shown, ready, reduce, fade, onDone, start]);

  const lift = reduce ? 0 : LIFT;
  const markY = progress.interpolate({ inputRange: [0, 0.15, 1], outputRange: [0, 0, -lift] });
  const wordOpacity = progress.interpolate({ inputRange: [0, 0.35, 1], outputRange: [0, 0, 1] });
  const wordY = progress.interpolate({ inputRange: [0, 0.35, 1], outputRange: [reduce ? 0 : 8, reduce ? 0 : 8, 0] });
  const cy = H / 2;

  return (
    <Animated.View
      pointerEvents="none"
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={[StyleSheet.absoluteFill, { backgroundColor: BG, opacity: fade }]}
    >
      {SYMBOLS.map((s, i) => {
        const d = (i % 6) * 0.06;
        const opacity = progress.interpolate({ inputRange: [0, d, Math.min(d + 0.6, 1), 1], outputRange: [0, 0, s.o, s.o] });
        const translateY = progress.interpolate({ inputRange: [0, d, 1], outputRange: reduce ? [0, 0, 0] : [12, 12, 0] });
        return (
          <Animated.View
            key={s.g}
            style={{ position: "absolute", left: s.x * W - 60, top: s.y * H - s.size * 0.7, width: 120, opacity, transform: [{ translateY }] }}
          >
            <Text style={[styles.sym, { fontSize: s.size, lineHeight: s.size * 1.4, fontFamily: SERIF }]}>{s.g}</Text>
          </Animated.View>
        );
      })}
      <Animated.View style={{ position: "absolute", left: W / 2 - MARK / 2, top: cy - MARK / 2, transform: [{ translateY: markY }] }}>
        <BrandMark size={MARK} />
      </Animated.View>
      <Animated.View
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          alignItems: "center",
          top: cy - lift + MARK / 2 + 14,
          opacity: wordOpacity,
          transform: [{ translateY: wordY }],
        }}
      >
        <BrandWordmark height={WORD_H} bac="#FFFFFF" up="#FFD23F" />
      </Animated.View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  sym: { color: "#FFFFFF", textAlign: "center", includeFontPadding: false },
});
