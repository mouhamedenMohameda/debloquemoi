import { StyleSheet, View } from "react-native";
import Svg, { Defs, RadialGradient, Rect, Stop } from "react-native-svg";

import { colors } from "@/lib/theme";

/**
 * Fond d'app du site (.app-bg) : halos jaune (haut droite), orange (haut
 * gauche et bas) très doux sur le fond crème #fff8ef.
 */
export function Backdrop({ variant = "app" }: { variant?: "app" | "auth" }) {
  const strong = variant === "auth";
  return (
    <View pointerEvents="none" style={[StyleSheet.absoluteFill, { backgroundColor: colors.background }]}>
      <Svg width="100%" height="100%">
        <Defs>
          <RadialGradient id="teal" cx="105%" cy="-5%" r="75%">
            <Stop offset="0" stopColor="#ffd23f" stopOpacity={strong ? 0.26 : 0.18} />
            <Stop offset="1" stopColor="#ffd23f" stopOpacity={0} />
          </RadialGradient>
          <RadialGradient id="violet" cx="-5%" cy="0%" r="70%">
            <Stop offset="0" stopColor="#c2410c" stopOpacity={strong ? 0.2 : 0.13} />
            <Stop offset="1" stopColor="#c2410c" stopOpacity={0} />
          </RadialGradient>
          <RadialGradient id="sun" cx="50%" cy="115%" r="60%">
            <Stop offset="0" stopColor="#c2410c" stopOpacity={0.06} />
            <Stop offset="1" stopColor="#c2410c" stopOpacity={0} />
          </RadialGradient>
        </Defs>
        <Rect width="100%" height="100%" fill="url(#violet)" />
        <Rect width="100%" height="100%" fill="url(#teal)" />
        <Rect width="100%" height="100%" fill="url(#sun)" />
      </Svg>
    </View>
  );
}
