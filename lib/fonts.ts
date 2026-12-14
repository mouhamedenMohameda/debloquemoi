import { useFonts } from "expo-font";

/** Thmanyah Sans (avec l'accord de Thmanyah), une famille par graisse. */
export const FONT = {
  regular: "Thmanyah-Regular",
  medium: "Thmanyah-Medium",
  bold: "Thmanyah-Bold",
  black: "Thmanyah-Black",
} as const;

export function useAppFonts(): boolean {
  const [loaded, error] = useFonts({
    [FONT.regular]: require("../assets/fonts/Thmanyah-Regular.ttf"),
    [FONT.medium]: require("../assets/fonts/Thmanyah-Medium.ttf"),
    [FONT.bold]: require("../assets/fonts/Thmanyah-Bold.ttf"),
    [FONT.black]: require("../assets/fonts/Thmanyah-Black.ttf"),
  });
  // En cas d'échec, on continue avec la police système plutôt que bloquer l'app.
  return loaded || !!error;
}

/** Famille correspondant aux classes de graisse Tailwind. */
export function familyFor(className = ""): string {
  if (/\bfont-(black|extrabold)\b/.test(className)) return FONT.black;
  if (/\bfont-(bold|semibold)\b/.test(className)) return FONT.bold;
  if (/\bfont-medium\b/.test(className)) return FONT.medium;
  return FONT.regular;
}
