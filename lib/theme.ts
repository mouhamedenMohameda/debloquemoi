import { Platform } from "react-native";

/** Palette BacUp « Énergie », la même que le site (src/app/globals.css). À garder synchronisée. */
export const colors = {
  background: "#fff8ef",
  ink: "#1b1b1f",
  muted: "#5d6168",
  brand: "#c2410c",
  brand2: "#157f3b",
  sun: "#ffd23f",
  rose: "#b42318",
  line: "rgba(27,27,31,0.07)",
  field: "#f6eee3",
  fieldIcon: "#8a857c",
  placeholder: "#8a857c",
  whatsapp: "#25D366",
} as const;

/** Dégradé de marque (--grad-brand, 135°). */
export const gradBrand = {
  colors: ["#c2410c", "#b53a0b", "#9a3412"] as const,
  locations: [0, 0.5, 1] as const,
  start: { x: 0, y: 0 },
  end: { x: 1, y: 1 },
};

/**
 * Dégradé des boutons (.btn-brand) : le CSS l'étire à 160 %, seule la partie
 * orange vif et le début de l'orange foncé sont visibles.
 */
export const gradButton = {
  colors: ["#c2410c", "#b53a0b", "#a8380d"] as const,
  locations: [0, 0.72, 1] as const,
  start: { x: 0, y: 0 },
  end: { x: 1, y: 1 },
};

/** --shadow-soft */
export const shadowSoft = {
  shadowColor: "#1b1b1f",
  shadowOpacity: 0.08,
  shadowRadius: 16,
  shadowOffset: { width: 0, height: 6 },
  elevation: 2,
} as const;

/** Ombre colorée des boutons / tuiles de marque. */
export const shadowBrand = {
  shadowColor: "#c2410c",
  shadowOpacity: 0.45,
  shadowRadius: 14,
  shadowOffset: { width: 0, height: 8 },
  elevation: 6,
} as const;

/** Police à chasse fixe (font-mono du site). */
export const MONO = Platform.select({ ios: "Menlo", android: "monospace", default: "ui-monospace, SFMono-Regular, Menlo, monospace" });
