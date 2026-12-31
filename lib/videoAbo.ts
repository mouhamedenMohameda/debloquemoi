/**
 * Abonnement vidéos : état gardé sur le téléphone (AsyncStorage) et ménage des
 * vidéos payantes. La logique est dans lib/videoAcces.ts.
 */
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";

import { abonne, aEffacer, ABO_VIDE, apresVerification, CLE_ABO, lireEtatAbo, vu, type EtatAbo } from "./videoAcces";
import { telechargements } from "./videoFs";

let memoire: EtatAbo | null = null;
const abonnes = new Set<(e: EtatAbo) => void>();

async function charger(): Promise<EtatAbo> {
  if (memoire) return memoire;
  memoire = lireEtatAbo(await AsyncStorage.getItem(CLE_ABO).catch(() => null));
  return memoire;
}

async function ecrire(e: EtatAbo): Promise<void> {
  memoire = e;
  for (const f of abonnes) f(e);
  await AsyncStorage.setItem(CLE_ABO, JSON.stringify(e)).catch(() => undefined);
}

/** Le profil vient du serveur : on note la fin d'abonnement et l'heure de la vérification. */
export async function noterVerification(videoSubUntil: string | null | undefined): Promise<void> {
  const e = apresVerification(await charger(), videoSubUntil, Date.now());
  await ecrire(e);
  // 15 jours après la fin : les vidéos payantes gardées quittent le téléphone.
  if (aEffacer(e, Date.now())) await effacerVideosPayantes();
}

/** Retire du téléphone les vidéos payantes gardées (déconnexion, session remplacée, fin d'abonnement). */
export async function effacerVideosPayantes(): Promise<number> {
  const t = telechargements();
  if (!t) return 0;
  let n = 0;
  for (const id of await t.gardees()) {
    const v = await t.detailGarde(id);
    if (v && v.gratuite === false) n += await t.oublier(id);
  }
  return n;
}

/** À la déconnexion : l'abonnement connu part avec le compte. */
export async function oublierAbonnement(): Promise<void> {
  await ecrire(ABO_VIDE);
  await effacerVideosPayantes();
}

/** L'état de l'abonnement, relu à chaque retour sur l'écran, avec l'heure du moment. */
export function useAbonnement(): { etat: EtatAbo; maintenant: number } {
  const [etat, setEtat] = useState<EtatAbo>(memoire ?? ABO_VIDE);
  const [maintenant, setMaintenant] = useState(() => Date.now());
  useFocusEffect(
    useCallback(() => {
      let off = false;
      const now = Date.now();
      setMaintenant(now);
      void charger().then(async (e) => {
        const e2 = vu(e, now);
        if (e2 !== e) await ecrire(e2);
        if (!off) setEtat(e2);
      });
      const f = (e: EtatAbo) => !off && setEtat(e);
      abonnes.add(f);
      return () => {
        off = true;
        abonnes.delete(f);
      };
    }, []),
  );
  return { etat, maintenant };
}

/** Abonnement en cours, pour les listes (cadenas sur les vidéos payantes). */
export function useEstAbonne(): boolean {
  const { etat, maintenant } = useAbonnement();
  return abonne(etat, maintenant);
}
