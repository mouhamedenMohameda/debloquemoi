import { Platform } from "react-native";

/** Palette du site web (app/src/app/globals.css), à garder synchronisée. */
export const colors = {
  background: "#f6f5fb",
  ink: "#14132b",
  muted: "#6b6a85",
  brand: "#5b4dff",
  brand2: "#00c2a8",
  sun: "#ffb547",
  rose: "#ff6b8b",
  line: "rgba(20,19,43,0.07)",
  field: "#f1f0f8",
  fieldIcon: "#9b9ab3",
  placeholder: "#a3a2b8",
  whatsapp: "#25D366",
} as const;

/** Dégradé de marque (--grad-brand, 135°). */
export const gradBrand = {
  colors: ["#5b4dff", "#7c5cff", "#00c2a8"] as const,
  locations: [0, 0.45, 1] as const,
  start: { x: 0, y: 0 },
  end: { x: 1, y: 1 },
};

/**
 * Dégradé des boutons (.btn-brand) : le CSS l'étire à 160 %, seule la partie
 * violette et le début du bleu sont visibles.
 */
export const gradButton = {
  colors: ["#5b4dff", "#7c5cff", "#557ce3"] as const,
  locations: [0, 0.72, 1] as const,
  start: { x: 0, y: 0 },
  end: { x: 1, y: 1 },
};

/** --shadow-soft */
export const shadowSoft = {
  shadowColor: "#14132b",
  shadowOpacity: 0.08,
  shadowRadius: 16,
  shadowOffset: { width: 0, height: 6 },
  elevation: 2,
} as const;

/** Ombre colorée des boutons / tuiles de marque. */
export const shadowBrand = {
  shadowColor: "#5b4dff",
  shadowOpacity: 0.45,
  shadowRadius: 14,
  shadowOffset: { width: 0, height: 8 },
  elevation: 6,
} as const;

/** Police à chasse fixe (font-mono du site). */
export const MONO = Platform.select({ ios: "Menlo", android: "monospace", default: "ui-monospace, SFMono-Regular, Menlo, monospace" });
