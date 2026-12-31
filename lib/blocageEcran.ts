/**
 * Écran protégé : captures et enregistrements d'écran bloqués tant que l'écran
 * qui appelle `useBlocageEcran` est affiché (onglet Cours, page d'une vidéo).
 *
 * Android : l'écran sort noir dans une capture, un enregistrement et la liste
 * des applis récentes. iPhone : le contenu est masqué dans les captures
 * (iOS 13 et plus) et les enregistrements (iOS 11 et plus).
 */
import { useFocusEffect } from "expo-router";
import { useCallback } from "react";

import { creerBlocage, type Blocage, type ModuleCapture } from "./blocageEcranCore";

let blocage: Blocage | undefined;

function charger(): Blocage {
  if (blocage === undefined) {
    let mod: ModuleCapture | null;
    try {
      // eslint-disable-next-line @typescript-eslint/no-require-imports
      mod = require("expo-screen-capture") as ModuleCapture;
    } catch {
      mod = null;
    }
    blocage = creerBlocage(mod);
  }
  return blocage;
}

/** Bloque les captures pendant que l'écran est au premier plan. `cle` : un nom propre à l'écran. */
export function useBlocageEcran(cle: string): void {
  useFocusEffect(
    useCallback(() => {
      const b = charger();
      void b.bloquer(cle);
      return () => void b.liberer(cle);
    }, [cle]),
  );
}
