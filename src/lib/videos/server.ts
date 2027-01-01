/**
 * Vidéos par notion, côté serveur du site : réglages du stockage, lecture du
 * catalogue (relu seulement quand catalogue.json change) et listes publiques.
 *
 * Stockage :
 *   - « stockage objet » (conseillé) quand VIDEOS_S3_ENDPOINT, VIDEOS_S3_BUCKET,
 *     VIDEOS_S3_ACCESS_KEY, VIDEOS_S3_SECRET_KEY et VIDEOS_URL_PUBLIQUE sont
 *     remplis (Cloudflare R2 : sortie gratuite). L'appli demande chaque fichier
 *     au site (/api/videos/fichier/…), qui vérifie l'accès puis la renvoie vers
 *     une adresse signée du stockage, valable quelques heures : l'accès public
 *     du compartiment peut être coupé.
 *   - sinon « local » : les fichiers restent sur le serveur et le site les sert
 *     (/api/videos/fichier/…). Bien pour un essai, pas pour beaucoup d'élèves.
 */
import "server-only";

import { DUREE_ADRESSE_S, jetonLocal, secretJeton, videosPayantes } from "./acces";
import { adresseSignee, type ConfigS3 } from "./s3";
import {
  adresseLocale,
  resumeVideo,
  videoEleve,
  videosGratuites,
  videosPubliees,
  type Catalogue,
  type RefFichier,
  type ResumeVideo,
  type VideoEleve,
} from "./sommaire";
import { cleObjet, dossierVideos, lireCatalogue, versionCatalogue } from "./store";

export type Stockage = { s3: ConfigS3; urlPublique: string } | null;

export function stockageVideos(env: Record<string, string | undefined> = process.env): Stockage {
  const v = (k: string) => env[k]?.trim() || "";
  const endpoint = v("VIDEOS_S3_ENDPOINT");
  const bucket = v("VIDEOS_S3_BUCKET");
  const accessKey = v("VIDEOS_S3_ACCESS_KEY");
  const secretKey = v("VIDEOS_S3_SECRET_KEY");
  const urlPublique = v("VIDEOS_URL_PUBLIQUE").replace(/\/+$/, "");
  if (!endpoint || !bucket || !accessKey || !secretKey || !/^https:\/\//.test(urlPublique)) return null;
  return { s3: { endpoint, bucket, accessKey, secretKey, region: v("VIDEOS_S3_REGION") || "auto" }, urlPublique };
}

let cache: { version: number; catalogue: Catalogue } | null = null;

/** Le catalogue (brouillons compris). Illisible : la dernière copie lue, et un message dans les journaux. */
export async function catalogueVideos(): Promise<Catalogue> {
  const dossier = dossierVideos();
  const version = await versionCatalogue(dossier);
  if (cache && cache.version === version) return cache.catalogue;
  try {
    const catalogue = await lireCatalogue(dossier);
    cache = { version, catalogue };
    return catalogue;
  } catch (e) {
    console.error("[videos] catalogue.json illisible :", e instanceof Error ? e.message : e);
    return cache?.catalogue ?? { version: 1, videos: [], fichiers: {} };
  }
}

/**
 * L'adresse de chaque fichier : toujours le site (/api/videos/fichier/…), qui
 * vérifie l'accès. `jeton` : vidéo payante donnée à un abonné, l'adresse porte
 * un jeton valable DUREE_ADRESSE_S (les fichiers des vidéos d'essai n'en ont
 * pas besoin, l'appli 1.0.3 ne lit pas les adresses avec « ? »).
 */
function adresses(jeton: boolean) {
  const secret = jeton ? secretJeton() : "";
  const now = Date.now();
  return (f: RefFichier) => {
    const a = adresseLocale(f);
    return jeton ? `${a}?${jetonLocal(`${f.sha256}.${f.ext}`, secret, now)}` : a;
  };
}

/** La liste (sans adresses de fichiers utiles à l'élève : seulement les poids), avec les vidéos d'essai. */
export async function listeVideos(): Promise<(ResumeVideo & { gratuite: boolean })[]> {
  const c = await catalogueVideos();
  const gratuites = videosGratuites(c.videos);
  const payantes = videosPayantes();
  // La liste ne sert qu'aux tailles : adresses sans jeton.
  const a = adresses(false);
  // Vidéos payantes éteintes : tout est ouvert (l'appli ne met aucun cadenas).
  return videosPubliees(c.videos).map((v) => ({ ...resumeVideo(v, a), gratuite: !payantes || gratuites.has(v.id) }));
}

/** Une vidéo publiée, avec l'adresse de chaque fichier (`brouillon` : l'admin voit aussi les brouillons). */
export async function videoPourEleve(id: string, brouillon = false): Promise<VideoEleve | null> {
  const c = await catalogueVideos();
  const v = c.videos.find((x) => x.id === id && (brouillon || x.etat === "publie"));
  // Jeton pour une vidéo payante (le site n'arrive ici qu'après avoir vérifié l'abonnement).
  const jeton = !!v && videosPayantes() && !videosGratuites(c.videos).has(v.id);
  return v ? videoEleve(v, adresses(jeton)) : null;
}

/** Empreintes des fichiers des vidéos d'essai : lisibles sans jeton. */
export async function fichierOuvertATous(sha256: string): Promise<boolean> {
  if (!videosPayantes()) return true;
  const c = await catalogueVideos();
  const gratuites = videosGratuites(c.videos);
  let trouve = false;
  for (const v of videosPubliees(c.videos)) {
    if (!gratuites.has(v.id)) continue;
    videoEleve(v, (f) => {
      if (f.sha256 === sha256) trouve = true;
      return "";
    });
    if (trouve) return true;
  }
  return false;
}

/** Fichier rangé dans le stockage objet : son adresse signée (quelques heures), sinon null. */
export async function adresseDansStockage(sha256: string, ext: string): Promise<string | null> {
  const stockage = stockageVideos();
  if (!stockage) return null;
  const c = await catalogueVideos();
  if (c.fichiers[sha256]?.ou !== "stockage") return null;
  return adresseSignee(stockage.s3, cleObjet({ sha256, ext: ext as RefFichier["ext"] }), DUREE_ADRESSE_S, new Date());
}

/** La vidéo est-elle une vidéo d'essai (gratuite même sans abonnement) ? null : inconnue ou pas publiée. */
export async function estGratuite(id: string): Promise<boolean | null> {
  const c = await catalogueVideos();
  if (!c.videos.some((x) => x.id === id && x.etat === "publie")) return null;
  return !videosPayantes() || videosGratuites(c.videos).has(id);
}
