/**
 * Progression du bac blanc gardée dans le navigateur (localStorage), par
 * compte : états des chapitres et chapitre choisi. Côté client seulement.
 */
import type { EtatChapitre } from "@/lib/bac-blanc";

export type Etats = Record<string, EtatChapitre>;

const cle = (userId: number) => `bacup.bacblanc.v1.${userId}`;
const cleChapitre = (userId: number) => `bacup.bacblanc.v1.${userId}.chapitre`;

export function chargerEtats(userId: number): Etats {
  try {
    const brut = window.localStorage.getItem(cle(userId));
    return brut ? (JSON.parse(brut) as Etats) : {};
  } catch {
    return {};
  }
}

export function sauverEtats(userId: number, etats: Etats) {
  try {
    window.localStorage.setItem(cle(userId), JSON.stringify(etats));
  } catch {
    /* stockage plein ou indisponible : la séance reste en mémoire */
  }
}

export function chargerChapitre(userId: number): string | null {
  try {
    return window.localStorage.getItem(cleChapitre(userId));
  } catch {
    return null;
  }
}

export function sauverChapitre(userId: number, id: string) {
  try {
    window.localStorage.setItem(cleChapitre(userId), id);
  } catch {
    /* sans stockage, le choix vaut pour la visite en cours */
  }
}
