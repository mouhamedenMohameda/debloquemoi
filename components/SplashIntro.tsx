import { useEffect, useMemo, useRef, useState } from "react";
import { AccessibilityInfo, Animated, Easing, Platform, StyleSheet, Text, useWindowDimensions } from "react-native";
import Svg, { Defs, Path, Pattern, Rect } from "react-native-svg";
import { BrandMark } from "@/components/BrandMark";
import { BrandWordmark } from "@/components/BrandWordmark";

/**
 * Intro de lancement BacUp, « Cahier » : fond crème quadrillé comme une copie,
 * logo orange (même image et même place que l'écran natif), symboles maths
 * orange pâle qui montent, une courbe qui se trace vers le haut, le mot BacUp,
 * puis l'image finie reste un instant et s'efface vers l'app. Environ 2,5 s,
 * une étape après l'autre pour qu'on voie chacune.
 * Sans mouvement si « Réduire les animations » est actif (image fixe 1,2 s, puis fondu).
 */

const BG = "#FFF8EF";
const BRAND = "#C2410C";
const INK = "#1B1B1F";
// Le logo natif occupe 62 % d'une boîte de 200 pt : le b fait 0,76 × 124 pt de haut.
const MARK = 94;
const LIFT = 44;
const WORD_H = 40;
const GRID = 22;
const USE_NATIVE = Platform.OS !== "web";
const AnimatedPath = Animated.createAnimatedComponent(Path);

// Déroulé (ms) : quadrillé 0-500, courbe 200-1300, symboles 450-1450,
// logo qui monte 1000-1600, mot BacUp 1150-1750, pause, fondu 2100-2500.
// Chaque étape a sa propre valeur et sa propre courbe d'accélération dans
// Animated.timing : le module natif refuse `easing` dans interpolate().
const HOLD_UNTIL = 2100;
const FADE = 400;
const EASE_OUT = Easing.out(Easing.cubic);
const EASE_IN_OUT = Easing.inOut(Easing.cubic);
const symbolDelay = (i: number) => 450 + (i % 6) * 70;

const SYMBOLS = [
  { g: "∫", x: 0.15, y: 0.12, size: 50, o: 0.38 },
  { g: "π", x: 0.8, y: 0.1, size: 34, o: 0.29 },
  { g: "Σ", x: 0.5, y: 0.19, size: 26, o: 0.19 },
  { g: "√x", x: 0.84, y: 0.27, size: 26, o: 0.32 },
  { g: "Δ", x: 0.12, y: 0.33, size: 30, o: 0.22 },
  { g: "∞", x: 0.88, y: 0.47, size: 36, o: 0.26 },
  { g: "θ", x: 0.1, y: 0.56, size: 30, o: 0.32 },
  { g: "∂", x: 0.86, y: 0.66, size: 32, o: 0.35 },
  { g: "x²", x: 0.2, y: 0.74, size: 30, o: 0.26 },
  { g: "f(x)", x: 0.56, y: 0.81, size: 24, o: 0.22 },
  { g: "λ", x: 0.87, y: 0.87, size: 28, o: 0.19 },
  { g: "ℝ", x: 0.15, y: 0.9, size: 30, o: 0.29 },
];

const SERIF = Platform.select({ ios: "Georgia", android: "serif", default: "Georgia, serif" });

/** Courbe exponentielle qui monte vers la droite, dans le bas de l'écran. */
function risingCurve(W: number, H: number) {
  const k = 2.6;
  const pts: [number, number][] = [];
  for (let i = 0; i <= 40; i++) {
    const u = i / 40;
    const x = ((-10 + u * 410) / 390) * W;
    const y = ((760 - (170 * (Math.exp(k * u) - 1)) / (Math.exp(k) - 1)) / 844) * H;
    pts.push([x, y]);
  }
  let len = 0;
  for (let i = 1; i < pts.length; i++) len += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
  const d = pts.map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`).join("");
  return { d, len: Math.ceil(len) };
}

export function SplashIntro({ ready, onDone }: { ready: boolean; onDone: () => void }) {
  const { width: W, height: H } = useWindowDimensions();
  const [reduce, setReduce] = useState<boolean | null>(null);
  const [shown, setShown] = useState(false);
  const grid = useRef(new Animated.Value(0)).current;
  const symbols = useRef(SYMBOLS.map(() => new Animated.Value(0))).current;
  const mark = useRef(new Animated.Value(0)).current;
  const word = useRef(new Animated.Value(0)).current;
  const draw = useRef(new Animated.Value(0)).current; // tracé de la courbe (propriété SVG, pilotée en JS)
  const fade = useRef(new Animated.Value(1)).current;
  const start = useRef(Date.now()).current;
  const curve = useMemo(() => risingCurve(W, H), [W, H]);

  useEffect(() => {
    let alive = true;
    AccessibilityInfo.isReduceMotionEnabled()
      .then((v) => alive && setReduce(v))
      .catch(() => alive && setReduce(false));
    return () => {
      alive = false;
    };
  }, []);

  // 1. Apparition (symboles, courbe, mot) une fois la préférence connue.
  useEffect(() => {
    if (reduce === null) return;
    const all = [grid, ...symbols, mark, word, draw];
    if (reduce) {
      all.forEach((v) => v.setValue(1));
      setShown(true);
      return;
    }
    const step = (value: Animated.Value, delay: number, duration: number, easing = EASE_OUT) =>
      Animated.timing(value, { toValue: 1, delay, duration, easing, useNativeDriver: USE_NATIVE });
    Animated.parallel([
      step(grid, 0, 500),
      ...symbols.map((v, i) => step(v, symbolDelay(i), 650)),
      step(mark, 1000, 600, EASE_IN_OUT),
      step(word, 1150, 600),
      Animated.timing(draw, {
        toValue: 1,
        delay: 200,
        duration: 1100,
        easing: EASE_IN_OUT,
        useNativeDriver: false,
      }),
    ]).start(() => setShown(true));
  }, [reduce, grid, symbols, mark, word, draw]);

  // 2. Disparition vers l'app quand tout est prêt.
  useEffect(() => {
    if (!shown || !ready) return;
    const wait = Math.max(0, (reduce ? 1200 : HOLD_UNTIL) - (Date.now() - start));
    const t = setTimeout(() => {
      Animated.timing(fade, {
        toValue: 0,
        duration: reduce ? 300 : FADE,
        easing: Easing.in(Easing.quad),
        useNativeDriver: USE_NATIVE,
      }).start(() => onDone());
    }, wait);
    return () => clearTimeout(t);
  }, [shown, ready, reduce, fade, onDone, start]);

  const lift = reduce ? 0 : LIFT;
  const markY = mark.interpolate({ inputRange: [0, 1], outputRange: [0, -lift] });
  const wordOpacity = word;
  const wordY = word.interpolate({ inputRange: [0, 1], outputRange: [reduce ? 0 : 10, 0] });
  const dashOffset = draw.interpolate({ inputRange: [0, 1], outputRange: [curve.len, 0] });
  const gridOpacity = grid;
  const cy = H / 2;

  return (
    <Animated.View
      pointerEvents="none"
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={[StyleSheet.absoluteFill, { backgroundColor: BG, opacity: fade }]}
    >
      <Animated.View style={[StyleSheet.absoluteFill, { opacity: gridOpacity }]}>
        <Svg width={W} height={H}>
          <Defs>
            <Pattern id="cahier" width={GRID} height={GRID} patternUnits="userSpaceOnUse">
              <Path d={`M${GRID} 0V${GRID}M0 ${GRID}H${GRID}`} stroke={BRAND} strokeOpacity={0.06} strokeWidth={1} />
            </Pattern>
          </Defs>
          <Rect width={W} height={H} fill="url(#cahier)" />
        </Svg>
      </Animated.View>
      <Svg width={W} height={H} style={StyleSheet.absoluteFill}>
        <AnimatedPath
          d={curve.d}
          stroke={BRAND}
          strokeOpacity={0.18}
          strokeWidth={2.2}
          strokeLinecap="round"
          fill="none"
          strokeDasharray={[curve.len, curve.len]}
          strokeDashoffset={dashOffset}
        />
      </Svg>
      {SYMBOLS.map((s, i) => {
        const opacity = symbols[i].interpolate({ inputRange: [0, 1], outputRange: [0, s.o] });
        const translateY = symbols[i].interpolate({ inputRange: [0, 1], outputRange: reduce ? [0, 0] : [16, 0] });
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
        <BrandMark size={MARK} body={BRAND} arrow={BRAND} />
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
        <BrandWordmark height={WORD_H} bac={INK} up={BRAND} />
      </Animated.View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  sym: { color: BRAND, textAlign: "center", includeFontPadding: false },
});
