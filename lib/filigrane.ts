/**
 * Filigrane « BacUp · 42535400 » (sans React, testé par lib/filigrane.test.ts).
 *
 * Choix du 31 décembre 2026 : l'onglet Cours et les vidéos bloquent les
 * captures et enregistrements d'écran (lib/blocageEcran.ts). Partout ailleurs
 * (annales, PDF, réponses de l'IA), les captures restent permises, avec ce
 * filigrane qui se déplace sur l'écran : une capture partagée porte le nom de
 * l'appli et le numéro.
 */
export const TEXTE_FILIGRANE = "BacUp · 42535400";

/** Écrans sans filigrane : ceux qui bloquent déjà les captures, et ceux d'avant la connexion. */
const SANS = [/^\/library$/, /^\/video\//, /^\/(login|register|forgot-password|change-password)$/, /^\/?$/];

export function avecFiligrane(chemin: string | null | undefined): boolean {
  if (!chemin) return false;
  return !SANS.some((r) => r.test(chemin));
}

/**
 * Les places successives du filigrane, en fraction de l'écran (0 à 1) : il
 * passe d'un coin à l'autre pour ne jamais rester sur le même texte.
 */
export const PLACES: readonly { x: number; y: number }[] = [
  { x: 0.08, y: 0.18 },
  { x: 0.52, y: 0.42 },
  { x: 0.12, y: 0.7 },
  { x: 0.48, y: 0.86 },
  { x: 0.3, y: 0.3 },
  { x: 0.55, y: 0.62 },
];

/** Durée d'un déplacement (ms). */
export const PAS_MS = 6_000;
