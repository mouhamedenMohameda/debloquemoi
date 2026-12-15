import type { ChapitreBanque } from "../../lib/bac-blanc";
import { ARITHMETIQUE } from "./arithmetique";
import { COMPLEXES } from "./complexes";

/** Chapitres du bac blanc quotidien, dans l'ordre d'affichage. */
export const CHAPITRES: ChapitreBanque[] = [ARITHMETIQUE, COMPLEXES];

export function chapitreParId(id: string): ChapitreBanque | undefined {
  return CHAPITRES.find((c) => c.id === id);
}
