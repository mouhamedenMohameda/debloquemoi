/**
 * Abonnement vidéos vu par l'appli (sans React, testé par lib/videoAcces.test.ts).
 *
 * Choix du 31 décembre 2026 :
 *   - une vidéo d'essai par chapitre se regarde sans abonnement (le site dit
 *     laquelle : champ « gratuite ») ;
 *   - une vidéo payante gardée sur le téléphone se regarde hors ligne tant que
 *     l'abonnement court ET que l'appli a pu le vérifier en ligne dans les
 *     7 derniers jours ; au-delà, une connexion suffit à tout rouvrir ;
 *   - si l'heure du téléphone recule (pour tricher sur la date), il faut une
 *     nouvelle vérification en ligne ;
 *   - 15 jours après la fin de l'abonnement, les vidéos payantes gardées sont
 *     retirées du téléphone (un renouvellement avant ne retélécharge rien).
 */

export const VERIF_MAX_MS = 7 * 24 * 3600 * 1000;
export const GARDE_APRES_FIN_MS = 15 * 24 * 3600 * 1000;
/** Bannière de rappel : 7 jours avant la fin. */
export const RAPPEL_MS = 7 * 24 * 3600 * 1000;

export const CLE_ABO = "bacup.abonnement.v1";

/** Ce que l'appli garde entre deux ouvertures. */
export type EtatAbo = {
  /** Fin de l'abonnement selon le serveur (ms), null : pas d'abonnement connu. */
  jusqua: number | null;
  /** Dernière réponse du serveur (ms). */
  verifie_le: number | null;
  /** Heure la plus tardive vue par l'appli (ms) : une heure plus ancienne = heure reculée. */
  vu_max: number;
};

export const ABO_VIDE: EtatAbo = { jusqua: null, verifie_le: null, vu_max: 0 };

export function lireEtatAbo(json: string | null): EtatAbo {
  try {
    const v = json ? (JSON.parse(json) as Partial<EtatAbo>) : null;
    if (!v || typeof v !== "object") return ABO_VIDE;
    const n = (x: unknown) => (typeof x === "number" && Number.isFinite(x) ? x : null);
    return { jusqua: n(v.jusqua), verifie_le: n(v.verifie_le), vu_max: n(v.vu_max) ?? 0 };
  } catch {
    return ABO_VIDE;
  }
}

/** Le serveur vient de répondre (profil reçu) : on note la date de fin et l'heure. */
export function apresVerification(e: EtatAbo, videoSubUntil: string | null | undefined, maintenant: number): EtatAbo {
  const t = videoSubUntil ? Date.parse(videoSubUntil) : NaN;
  return { jusqua: Number.isFinite(t) ? t : null, verifie_le: maintenant, vu_max: Math.max(e.vu_max, maintenant) };
}

/** Garde l'heure la plus tardive vue (à appeler à chaque ouverture). */
export function vu(e: EtatAbo, maintenant: number): EtatAbo {
  return maintenant > e.vu_max ? { ...e, vu_max: maintenant } : e;
}

export type Acces = "ok" | "abonnement" | "verifier";

/**
 * Peut-on lire cette vidéo ?
 *   - « abonnement » : pas d'abonnement en cours ;
 *   - « verifier » : abonnement en cours mais pas vérifié depuis 7 jours, ou heure reculée.
 */
export function acces(gratuite: boolean, e: EtatAbo, maintenant: number): Acces {
  if (gratuite) return "ok";
  if (e.jusqua === null || e.jusqua <= maintenant) return "abonnement";
  // Une heure plus ancienne que celle déjà vue (marge d'une heure pour les changements de fuseau).
  if (maintenant + 3600_000 < e.vu_max) return "verifier";
  if (e.verifie_le === null || maintenant - e.verifie_le > VERIF_MAX_MS || e.verifie_le > maintenant + 3600_000) return "verifier";
  return "ok";
}

/** Abonnement en cours (pour l'affichage). */
export function abonne(e: EtatAbo, maintenant: number): boolean {
  return e.jusqua !== null && e.jusqua > maintenant;
}

/** Faut-il retirer du téléphone les vidéos payantes gardées (15 jours après la fin) ? */
export function aEffacer(e: EtatAbo, maintenant: number): boolean {
  return e.verifie_le !== null && (e.jusqua === null || maintenant - e.jusqua > GARDE_APRES_FIN_MS);
}

/** Bannière « ton abonnement se termine le … » : null, ou la date de fin. */
export function rappelFin(e: EtatAbo, maintenant: number): number | null {
  if (e.jusqua === null || e.jusqua <= maintenant) return null;
  return e.jusqua - maintenant <= RAPPEL_MS ? e.jusqua : null;
}
