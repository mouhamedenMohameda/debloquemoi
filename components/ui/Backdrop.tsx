import { StyleSheet, View } from "react-native";
import Svg, { Defs, RadialGradient, Rect, Stop } from "react-native-svg";

import { colors } from "@/lib/theme";

/**
 * Fond d'app du site (.app-bg) : halos teal (haut droite), violet (haut
 * gauche) et ambre (bas) très doux sur #f6f5fb.
 */
export function Backdrop({ variant = "app" }: { variant?: "app" | "auth" }) {
  const strong = variant === "auth";
  return (
    <View pointerEvents="none" style={[StyleSheet.absoluteFill, { backgroundColor: colors.background }]}>
      <Svg width="100%" height="100%">
        <Defs>
          <RadialGradient id="teal" cx="105%" cy="-5%" r="75%">
            <Stop offset="0" stopColor="#00c2a8" stopOpacity={strong ? 0.22 : 0.14} />
            <Stop offset="1" stopColor="#00c2a8" stopOpacity={0} />
          </RadialGradient>
          <RadialGradient id="violet" cx="-5%" cy="0%" r="70%">
            <Stop offset="0" stopColor="#5b4dff" stopOpacity={strong ? 0.24 : 0.15} />
            <Stop offset="1" stopColor="#5b4dff" stopOpacity={0} />
          </RadialGradient>
          <RadialGradient id="sun" cx="50%" cy="115%" r="60%">
            <Stop offset="0" stopColor="#ffb547" stopOpacity={0.12} />
            <Stop offset="1" stopColor="#ffb547" stopOpacity={0} />
          </RadialGradient>
        </Defs>
        <Rect width="100%" height="100%" fill="url(#violet)" />
        <Rect width="100%" height="100%" fill="url(#teal)" />
        <Rect width="100%" height="100%" fill="url(#sun)" />
      </Svg>
    </View>
  );
}
