import type { ChapitreBanque } from "../../lib/bac-blanc";
import { ACIDES_BASES } from "./acides-bases";
import { ARITHMETIQUE } from "./arithmetique";
import { CHAMPS_UNIFORMES } from "./champs-uniformes";
import { CHIMIE_ORGANIQUE } from "./chimie-organique";
import { CINEMATIQUE_NEWTON } from "./cinematique-newton";
import { CINETIQUE } from "./cinetique";
import { CIRCUITS_RLC } from "./circuits-rlc";
import { COMPLEXES } from "./complexes";
import { CONIQUES } from "./coniques";
import { EQUATIONS_DIFFERENTIELLES } from "./equations-differentielles";
import { GRAVITATION } from "./gravitation";
import { INTEGRATION } from "./integration";
import { LIMITES } from "./limites";
import { LN_EXP } from "./ln-exp";
import { MAGNETISME_INDUCTION } from "./magnetisme-induction";
import { NUCLEAIRE } from "./nucleaire";
import { ONDES } from "./ondes";
import { OSCILLATIONS_MECANIQUES } from "./oscillations-mecaniques";
import { PHOTOELECTRIQUE } from "./photoelectrique";
import { PROBABILITES } from "./probabilites";
import { SIMILITUDES } from "./similitudes";
import { SUITES } from "./suites";

/** Chapitres de départ du bac blanc quotidien (voir src/lib/bac-blanc-store.ts). */
export const CHAPITRES: ChapitreBanque[] = [ARITHMETIQUE, COMPLEXES, LN_EXP, LIMITES, INTEGRATION, SUITES, EQUATIONS_DIFFERENTIELLES, PROBABILITES, SIMILITUDES, CONIQUES, CINETIQUE, ACIDES_BASES, CHIMIE_ORGANIQUE, CINEMATIQUE_NEWTON, CHAMPS_UNIFORMES, GRAVITATION, OSCILLATIONS_MECANIQUES, MAGNETISME_INDUCTION, CIRCUITS_RLC, ONDES, PHOTOELECTRIQUE, NUCLEAIRE];

export function chapitreParId(id: string): ChapitreBanque | undefined {
  return CHAPITRES.find((c) => c.id === id);
}
