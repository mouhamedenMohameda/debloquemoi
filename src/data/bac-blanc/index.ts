import type { ChapitreBanque } from "../../lib/bac-blanc";
import { ARITHMETIQUE } from "./arithmetique";
import { COMPLEXES } from "./complexes";

/** Chapitres de départ du bac blanc quotidien (voir src/lib/bac-blanc-store.ts). */
export const CHAPITRES: ChapitreBanque[] = [ARITHMETIQUE, COMPLEXES];

export function chapitreParId(id: string): ChapitreBanque | undefined {
  return CHAPITRES.find((c) => c.id === id);
}
