/**
 * Blocage des captures et enregistrements d'écran (sans React, testé par
 * lib/blocageEcran.test.ts).
 *
 * Choix du 31 décembre 2026 : l'onglet Cours et les vidéos ne se capturent ni
 * ne s'enregistrent. Partout ailleurs (annales, PDF, réponses de l'IA), les
 * captures restent permises.
 *
 * Le module natif expo-screen-capture n'existe qu'à partir de la version 1.0.4
 * de l'appli. Une version plus ancienne qui recevrait ce code par une mise à
 * jour ne doit pas planter : sans module, bloquer et libérer ne font rien.
 */

/** Ce qu'on utilise d'expo-screen-capture. */
export type ModuleCapture = {
  preventScreenCaptureAsync(key?: string): Promise<void>;
  allowScreenCaptureAsync(key?: string): Promise<void>;
};

export type Blocage = {
  /** true si le module est là (appli 1.0.4 ou plus). */
  disponible: boolean;
  /** Bloque tant que `liberer(cle)` n'est pas appelé avec la même clé. */
  bloquer(cle: string): Promise<void>;
  liberer(cle: string): Promise<void>;
};

export function creerBlocage(mod: ModuleCapture | null): Blocage {
  if (!mod) {
    return { disponible: false, bloquer: async () => undefined, liberer: async () => undefined };
  }
  return {
    disponible: true,
    // Une erreur du système ne doit jamais empêcher d'afficher l'écran.
    bloquer: (cle) => mod.preventScreenCaptureAsync(cle).catch(() => undefined),
    liberer: (cle) => mod.allowScreenCaptureAsync(cle).catch(() => undefined),
  };
}
