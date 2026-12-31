/**
 * Qui peut lire une vidéo payante, et adresses de fichiers à durée limitée.
 *
 * Choix du 31 décembre 2026 (plan « abonnement vidéos et session unique ») :
 *   - une vidéo d'essai par chapitre reste gratuite (sommaire.videosGratuites) ;
 *   - les autres demandent un abonnement actif, sur le téléphone lié de
 *     l'élève (jamais une session du site), dans une appli qui bloque les
 *     captures d'écran (1.0.4 et plus) ;
 *   - les adresses des fichiers ne valent que quelques heures.
 *
 * Allumé par défaut (choix du 31 décembre au soir : cacher les vidéos sans
 * réglage à faire) : VIDEOS_PAYANTES=off rouvre toutes les vidéos.
 * Adresses à durée limitée : seulement avec VIDEOS_ADRESSES_SIGNEES=on, une
 * fois l'accès public du stockage coupé. Sans ça, les fichiers gardent leur
 * adresse publique : l'appli 1.0.3, qui ne lit pas les adresses signées,
 * continue de lire les vidéos d'essai. Ce module n'importe que node:crypto :
 * les tests le chargent avec `node`.
 */
import { createHmac, timingSafeEqual } from "node:crypto";

/** Durée de validité d'une adresse de fichier (6 heures). */
export const DUREE_ADRESSE_S = 6 * 60 * 60;

export function videosPayantes(env: Record<string, string | undefined> = process.env): boolean {
  return (env.VIDEOS_PAYANTES ?? "").trim().toLowerCase() !== "off";
}

/** Adresses de fichiers signées (quelques heures) : à allumer une fois l'accès public du stockage coupé. */
export function adressesSignees(env: Record<string, string | undefined> = process.env): boolean {
  return (env.VIDEOS_ADRESSES_SIGNEES ?? "").trim().toLowerCase() === "on";
}

export function versionMinimale(env: Record<string, string | undefined> = process.env): string {
  return (env.VIDEOS_VERSION_MIN ?? "").trim() || "1.0.4";
}

/** « 1.0.10 » ≥ « 1.0.4 ». Une version illisible ou absente ne passe pas. */
export function versionAuMoins(v: string | null | undefined, min: string): boolean {
  const lire = (x: string) => (/^\d+(\.\d+){0,3}$/.test(x) ? x.split(".").map(Number) : null);
  const a = v ? lire(v.trim()) : null;
  const b = lire(min);
  if (!a || !b) return false;
  for (let i = 0; i < Math.max(a.length, b.length); i++) {
    const d = (a[i] ?? 0) - (b[i] ?? 0);
    if (d !== 0) return d > 0;
  }
  return true;
}

export type EtatSession = {
  valid: boolean;
  client: "app" | "web" | null;
  is_bound_device: boolean;
  video_sub_active: boolean;
};

export type Decision =
  | { ok: true }
  | { ok: false; status: 401 | 403 | 426 | 503; raison: "connexion" | "indisponible" | "abonnement" | "appareil" | "version"; message: string };

/**
 * Une vidéo peut-elle être donnée (détail et adresses) ?
 * `session` null : auth-api n'a pas répondu (on refuse alors une vidéo payante, sans déconnecter).
 */
export function decisionVideo(p: {
  payantes: boolean;
  gratuite: boolean;
  connecte: boolean;
  session: EtatSession | null;
  version: string | null;
  versionMin: string;
}): Decision {
  if (!p.payantes || p.gratuite) return { ok: true };
  if (!p.connecte || (p.session && !p.session.valid)) {
    return { ok: false, status: 401, raison: "connexion", message: "Connecte-toi pour regarder cette vidéo." };
  }
  // auth-api muet : on refuse sans déconnecter (un 401 ferait sortir l'élève de l'appli).
  if (!p.session) {
    return { ok: false, status: 503, raison: "indisponible", message: "Vérification de l'abonnement impossible pour l'instant. Réessaie dans un moment." };
  }
  // Pas abonné : « réservée aux abonnés », même dans une ancienne appli.
  if (!p.session.video_sub_active) {
    return { ok: false, status: 403, raison: "abonnement", message: "Vidéo réservée aux abonnés." };
  }
  if (!versionAuMoins(p.version, p.versionMin)) {
    return { ok: false, status: 426, raison: "version", message: "Mets à jour BacUp pour regarder les vidéos." };
  }
  if (p.session.client !== "app" || !p.session.is_bound_device) {
    return { ok: false, status: 403, raison: "appareil", message: "Les vidéos se regardent sur ton téléphone BacUp." };
  }
  return { ok: true };
}

// ── Fichiers gardés sur le serveur (stockage « local ») ───────────────────────

function signature(nom: string, exp: number, secret: string): string {
  return createHmac("sha256", secret).update(`video:${nom}:${exp}`).digest("hex");
}

/** Suffixe d'adresse « ?exp=…&sig=… » pour /api/videos/fichier/<nom>. */
export function jetonLocal(nom: string, secret: string, now = Date.now(), duree = DUREE_ADRESSE_S): string {
  const exp = Math.floor(now / 1000) + duree;
  return `exp=${exp}&sig=${signature(nom, exp, secret)}`;
}

export function jetonLocalValide(nom: string, exp: string | null, sig: string | null, secret: string, now = Date.now()): boolean {
  const e = Number(exp);
  if (!secret || !sig || !Number.isInteger(e) || e * 1000 < now || !/^[0-9a-f]{64}$/.test(sig)) return false;
  const attendu = Buffer.from(signature(nom, e, secret), "hex");
  return timingSafeEqual(attendu, Buffer.from(sig, "hex"));
}

/** Secret des jetons locaux : VIDEOS_JETON_SECRET, sinon AUTH_JWT_SECRET (déjà sur le serveur). */
export function secretJeton(env: Record<string, string | undefined> = process.env): string {
  const s = (env.VIDEOS_JETON_SECRET ?? "").trim() || (env.AUTH_JWT_SECRET ?? "").trim();
  return s.length >= 16 ? s : "";
}
