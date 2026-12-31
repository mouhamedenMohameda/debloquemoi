/**
 * Vidéos par notion, côté serveur du site : réglages du stockage, lecture du
 * catalogue (relu seulement quand catalogue.json change) et listes publiques.
 *
 * Stockage :
 *   - « stockage objet » (conseillé) quand VIDEOS_S3_ENDPOINT, VIDEOS_S3_BUCKET,
 *     VIDEOS_S3_ACCESS_KEY, VIDEOS_S3_SECRET_KEY et VIDEOS_URL_PUBLIQUE sont
 *     remplis (Cloudflare R2 : sortie gratuite). Les élèves téléchargent là-bas.
 *   - sinon « local » : les fichiers restent sur le serveur et le site les sert
 *     (/api/videos/fichier/…). Bien pour un essai, pas pour beaucoup d'élèves.
 */
import "server-only";

import { adressesSignees, DUREE_ADRESSE_S, jetonLocal, secretJeton, videosPayantes } from "./acces";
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
 * L'adresse de chaque fichier selon l'endroit où il est rangé. Avec
 * VIDEOS_ADRESSES_SIGNEES=on : adresses valables DUREE_ADRESSE_S seulement
 * (signées pour le stockage objet, avec un jeton pour le stockage local).
 */
function adresses(c: Catalogue, stockage: Stockage, signer = adressesSignees()) {
  const secret = signer ? secretJeton() : "";
  const now = new Date();
  return (f: RefFichier) => {
    if (stockage && c.fichiers[f.sha256]?.ou === "stockage") {
      const cle = cleObjet(f);
      return signer ? adresseSignee(stockage.s3, cle, DUREE_ADRESSE_S, now) : `${stockage.urlPublique}/${cle}`;
    }
    const a = adresseLocale(f);
    return signer ? `${a}?${jetonLocal(`${f.sha256}.${f.ext}`, secret, now.getTime())}` : a;
  };
}

/** La liste (sans adresses de fichiers utiles à l'élève : seulement les poids), avec les vidéos d'essai. */
export async function listeVideos(): Promise<(ResumeVideo & { gratuite: boolean })[]> {
  const c = await catalogueVideos();
  const gratuites = videosGratuites(c.videos);
  const payantes = videosPayantes();
  // La liste ne sert qu'aux tailles : adresses jamais signées ici.
  const a = adresses(c, stockageVideos(), false);
  // Vidéos payantes éteintes : tout est ouvert (l'appli ne met aucun cadenas).
  return videosPubliees(c.videos).map((v) => ({ ...resumeVideo(v, a), gratuite: !payantes || gratuites.has(v.id) }));
}

/** Une vidéo publiée, avec l'adresse de chaque fichier (`brouillon` : l'admin voit aussi les brouillons). */
export async function videoPourEleve(id: string, brouillon = false): Promise<VideoEleve | null> {
  const c = await catalogueVideos();
  const v = c.videos.find((x) => x.id === id && (brouillon || x.etat === "publie"));
  return v ? videoEleve(v, adresses(c, stockageVideos())) : null;
}

/** La vidéo est-elle une vidéo d'essai (gratuite même sans abonnement) ? null : inconnue ou pas publiée. */
export async function estGratuite(id: string): Promise<boolean | null> {
  const c = await catalogueVideos();
  if (!c.videos.some((x) => x.id === id && x.etat === "publie")) return null;
  return !videosPayantes() || videosGratuites(c.videos).has(id);
}
