import type { ChapitreBanque } from "../../lib/bac-blanc";
import { ARITHMETIQUE } from "./arithmetique";
import { COMPLEXES } from "./complexes";
import { LN_EXP } from "./ln-exp";
import { PROBABILITES } from "./probabilites";
import { SUITES } from "./suites";

/** Chapitres de départ du bac blanc quotidien (voir src/lib/bac-blanc-store.ts). */
export const CHAPITRES: ChapitreBanque[] = [ARITHMETIQUE, COMPLEXES, LN_EXP, SUITES, PROBABILITES];

export function chapitreParId(id: string): ChapitreBanque | undefined {
  return CHAPITRES.find((c) => c.id === id);
}
