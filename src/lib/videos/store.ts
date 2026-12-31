/**
 * Rangement des vidéos de l'admin sur le serveur :
 *
 *   VIDEOS_DIR (défaut /opt/debloquemoi-data/videos), hors du dépôt pour que
 *   `git pull` n'y touche jamais, sauvegardé par scripts/backup.sh :
 *     catalogue.json          les vidéos (brouillons et publiées) et la liste des fichiers reçus
 *     fichiers/<sha256>.mp4   les fichiers gardés sur le serveur (stockage « local »)
 *     envois/                 les morceaux d'un envoi en cours
 *     corbeille/              les vidéos supprimées (leur fiche), pour pouvoir les récupérer
 *
 * Un fichier arrive en morceaux de 512 Ko, puis son sha256 est recalculé : il
 * doit être celui que donne le sommaire de l'outil vidéo. Avec un stockage
 * objet configuré (R2), il y est envoyé puis vérifié, et le serveur n'en garde
 * pas de copie : ce sont les élèves qui le lisent là-bas, pas le site.
 *
 * Ce module n'importe que node:fs, node:crypto et ses voisins : les tests le
 * chargent avec `node`, sur un dossier temporaire.
 */
import { createHash, randomBytes } from "node:crypto";
import { promises as fs } from "node:fs";
import path from "node:path";

import { envoyerObjet, poidsObjet, type ConfigS3 } from "./s3";
import {
  CATALOGUE_VIDE,
  differences,
  fichiersDuSommaire,
  ID_ENVOI,
  ID_VIDEO,
  lireMeta,
  lireSommaire,
  metaVideo,
  MAX_OCTETS_FICHIER,
  MIN_OCTETS_FICHIER,
  MORCEAU_OCTETS,
  SHA256,
  TYPE_MIME,
  type Catalogue,
  type Etat,
  type Extension,
  type FichierRange,
  type RefFichier,
  type Resultat,
  type Sommaire,
  type VideoEntree,
} from "./sommaire";

export function dossierVideos(env: Record<string, string | undefined> = process.env): string {
  return env.VIDEOS_DIR?.trim() || "/opt/debloquemoi-data/videos";
}

/** Ce que le stockage objet doit savoir d'un fichier : jamais modifié, donc gardé un an par les caches. */
export const CACHE_FICHIER = "public, max-age=31536000, immutable";
export const cleObjet = (f: Pick<RefFichier, "sha256" | "ext">) => `v/${f.sha256}.${f.ext}`;

const ENVOI_TTL_MS = 24 * 60 * 60 * 1000;
const hex = (n: number) => randomBytes(n).toString("hex");

export class ErreurVideo extends Error {
  readonly status: number;
  constructor(message: string, status = 400) {
    super(message);
    this.status = status;
  }
}

async function existe(p: string): Promise<boolean> {
  try {
    await fs.access(p);
    return true;
  } catch {
    return false;
  }
}

async function ecrireAtomique(cible: string, contenu: string): Promise<void> {
  await fs.mkdir(path.dirname(cible), { recursive: true });
  const tmp = `${cible}.${process.pid}.${Date.now()}.${hex(3)}.tmp`;
  await fs.writeFile(tmp, contenu, "utf8");
  await fs.rename(tmp, cible);
}

// ── Catalogue ───────────────────────────────────────────────────────────────

/** Lit le catalogue. Absent : vide. Illisible : erreur (on n'écrase jamais ce qu'on n'a pas su lire). */
export async function lireCatalogue(dossier = dossierVideos()): Promise<Catalogue> {
  let brut: string;
  try {
    brut = await fs.readFile(path.join(dossier, "catalogue.json"), "utf8");
  } catch (e) {
    if ((e as NodeJS.ErrnoException).code === "ENOENT") return structuredClone(CATALOGUE_VIDE);
    throw e;
  }
  const c = JSON.parse(brut) as Catalogue;
  if (!c || !Array.isArray(c.videos) || !c.fichiers || typeof c.fichiers !== "object") throw new Error("catalogue.json illisible");
  return c;
}

export async function versionCatalogue(dossier = dossierVideos()): Promise<number> {
  try {
    return (await fs.stat(path.join(dossier, "catalogue.json"))).mtimeMs;
  } catch {
    return 0;
  }
}

let file: Promise<unknown> = Promise.resolve();

/** Change le catalogue, une modification après l'autre (lecture, changement, écriture). */
export function modifierCatalogue<T>(
  fn: (c: Catalogue) => Promise<{ catalogue: Catalogue; resultat: T }> | { catalogue: Catalogue; resultat: T },
  dossier = dossierVideos(),
): Promise<T> {
  const suite = file.then(async () => {
    const { catalogue, resultat } = await fn(await lireCatalogue(dossier));
    await ecrireAtomique(path.join(dossier, "catalogue.json"), JSON.stringify(catalogue, null, 2) + "\n");
    return resultat;
  });
  file = suite.catch(() => undefined);
  return suite;
}

// ── Fichiers ────────────────────────────────────────────────────────────────

export function cheminFichier(f: Pick<RefFichier, "sha256" | "ext">, dossier = dossierVideos()): string {
  if (!SHA256.test(f.sha256) || (f.ext !== "mp4" && f.ext !== "m4a")) throw new Error("Fichier vidéo invalide.");
  return path.join(dossier, "fichiers", `${f.sha256}.${f.ext}`);
}

/** Un MP4 ou M4A a sa boîte « ftyp » au début. */
export function estMp4(debut: Uint8Array): boolean {
  return debut.length >= 12 && debut[4] === 0x66 && debut[5] === 0x74 && debut[6] === 0x79 && debut[7] === 0x70;
}

/** Les fichiers d'un sommaire qui ne sont pas encore reçus (à envoyer par l'admin). */
export async function fichiersManquants(refs: RefFichier[], dossier = dossierVideos()): Promise<RefFichier[]> {
  const c = await lireCatalogue(dossier);
  const out: RefFichier[] = [];
  for (const f of refs) {
    const r = c.fichiers[f.sha256];
    if (!r || r.octets !== f.octets || r.ext !== f.ext) out.push(f);
    else if (r.ou === "local" && !(await existe(cheminFichier(r, dossier)))) out.push(f);
  }
  return out;
}

// ── Envoi en morceaux ───────────────────────────────────────────────────────

type EnvoiMeta = RefFichier & { morceaux: number; cree: number };

const dossierEnvois = (dossier: string) => path.join(dossier, "envois");

async function lireEnvoi(dossier: string, envoi: string): Promise<EnvoiMeta> {
  if (!ID_ENVOI.test(envoi)) throw new ErreurVideo("Envoi inconnu.", 404);
  try {
    return JSON.parse(await fs.readFile(path.join(dossierEnvois(dossier), `${envoi}.json`), "utf8")) as EnvoiMeta;
  } catch {
    throw new ErreurVideo("Envoi inconnu ou expiré : recommence l'envoi.", 404);
  }
}

export async function nettoyerEnvois(dossier = dossierVideos(), now = Date.now()): Promise<void> {
  let noms: string[];
  try {
    noms = await fs.readdir(dossierEnvois(dossier));
  } catch {
    return;
  }
  for (const nom of noms) {
    const p = path.join(dossierEnvois(dossier), nom);
    try {
      if (now - (await fs.stat(p)).mtimeMs > ENVOI_TTL_MS) await fs.rm(p, { force: true });
    } catch {
      /* déjà parti */
    }
  }
}

function lireRef(v: { sha256?: unknown; octets?: unknown; ext?: unknown }): RefFichier {
  const sha256 = typeof v.sha256 === "string" ? v.sha256.toLowerCase() : "";
  const octets = Number(v.octets);
  const ext = v.ext as Extension;
  if (!SHA256.test(sha256)) throw new ErreurVideo("Empreinte sha256 invalide.");
  if (ext !== "mp4" && ext !== "m4a") throw new ErreurVideo("Seuls les fichiers .mp4 et .m4a de l'outil vidéo sont acceptés.");
  if (!Number.isInteger(octets) || octets < MIN_OCTETS_FICHIER) throw new ErreurVideo("Fichier vide ou trop petit.");
  if (octets > MAX_OCTETS_FICHIER) throw new ErreurVideo(`Fichier trop lourd : ${MAX_OCTETS_FICHIER / 1024 / 1024} Mo au plus par étape.`, 413);
  return { sha256, octets, ext };
}

/** Ouvre un envoi. `deja` : ce fichier est déjà reçu, rien à envoyer. */
export async function commencerEnvoi(
  demande: { sha256?: unknown; octets?: unknown; ext?: unknown },
  dossier = dossierVideos(),
): Promise<{ deja: true } | { deja: false; envoi: string; morceaux: number; taille_morceau: number }> {
  const ref = lireRef(demande);
  if ((await fichiersManquants([ref], dossier)).length === 0) return { deja: true };
  await nettoyerEnvois(dossier);
  const envoi = hex(12);
  const morceaux = Math.ceil(ref.octets / MORCEAU_OCTETS);
  await ecrireAtomique(path.join(dossierEnvois(dossier), `${envoi}.json`), JSON.stringify({ ...ref, morceaux, cree: Date.now() }));
  return { deja: false, envoi, morceaux, taille_morceau: MORCEAU_OCTETS };
}

export async function ajouterMorceau(envoi: string, n: number, data: Uint8Array, dossier = dossierVideos()): Promise<void> {
  const meta = await lireEnvoi(dossier, envoi);
  if (!Number.isInteger(n) || n < 0 || n >= meta.morceaux) throw new ErreurVideo("Morceau hors du fichier.");
  const attendu = n === meta.morceaux - 1 ? meta.octets - n * MORCEAU_OCTETS : MORCEAU_OCTETS;
  if (data.byteLength !== attendu) throw new ErreurVideo(`Morceau ${n + 1} incomplet : renvoie-le.`);
  if (n === 0 && !estMp4(data)) throw new ErreurVideo("Ce fichier n'est pas une vidéo ou un son MP4.", 415);
  await fs.writeFile(path.join(dossierEnvois(dossier), `${envoi}.${n}.part`), data);
}

/** Envoie un fichier reçu vers le stockage objet, vérifie qu'il y est, puis efface la copie du serveur. */
async function versStockage(f: RefFichier, s3: ConfigS3, dossier: string): Promise<void> {
  const chemin = cheminFichier(f, dossier);
  const corps = new Uint8Array(await fs.readFile(chemin));
  if (corps.byteLength !== f.octets || createHash("sha256").update(corps).digest("hex") !== f.sha256) {
    throw new ErreurVideo("Copie du serveur abîmée : renvoie ce fichier.", 409);
  }
  const deja = await poidsObjet(s3, cleObjet(f));
  if (deja !== f.octets) {
    await envoyerObjet(s3, cleObjet(f), corps, { sha256: f.sha256, type: TYPE_MIME[f.ext], cache: CACHE_FICHIER });
    const recu = await poidsObjet(s3, cleObjet(f));
    if (recu !== f.octets) throw new ErreurVideo("Le stockage n'a pas gardé le fichier entier : réessaie.", 502);
  }
  await fs.rm(chemin, { force: true });
}

/** Assemble les morceaux, contrôle le sha256, puis range le fichier (sur le serveur ou dans le stockage). */
export async function terminerEnvoi(
  envoi: string,
  opts: { s3?: ConfigS3 | null; dossier?: string; now?: Date } = {},
): Promise<FichierRange> {
  const dossier = opts.dossier ?? dossierVideos();
  const meta = await lireEnvoi(dossier, envoi);
  const parts = Array.from({ length: meta.morceaux }, (_, n) => path.join(dossierEnvois(dossier), `${envoi}.${n}.part`));
  for (const [n, p] of parts.entries()) {
    if (!(await existe(p))) throw new ErreurVideo(`Morceau ${n + 1} manquant : recommence l'envoi.`);
  }
  const ref: RefFichier = { sha256: meta.sha256, octets: meta.octets, ext: meta.ext };
  const cible = cheminFichier(ref, dossier);
  await fs.mkdir(path.dirname(cible), { recursive: true });
  const tmp = `${cible}.${hex(3)}.tmp`;
  const h = createHash("sha256");
  let taille = 0;
  const w = await fs.open(tmp, "w");
  try {
    for (const p of parts) {
      const b = await fs.readFile(p);
      h.update(b);
      taille += b.byteLength;
      await w.write(b);
    }
  } finally {
    await w.close();
  }
  if (taille !== meta.octets || h.digest("hex") !== meta.sha256) {
    await fs.rm(tmp, { force: true });
    throw new ErreurVideo("Le fichier reçu ne correspond pas au sommaire (empreinte différente) : recommence l'envoi.");
  }
  await fs.rename(tmp, cible);
  for (const p of [...parts, path.join(dossierEnvois(dossier), `${envoi}.json`)]) await fs.rm(p, { force: true });
  if (opts.s3) await versStockage(ref, opts.s3, dossier);
  const range: FichierRange = { ...ref, ou: opts.s3 ? "stockage" : "local", recu_le: (opts.now ?? new Date()).toISOString() };
  await modifierCatalogue((c) => {
    c.fichiers[ref.sha256] = range;
    return { catalogue: c, resultat: null };
  }, dossier);
  return range;
}

/** Envoie au stockage objet les fichiers encore gardés sur le serveur (après avoir configuré R2). */
export async function migrerVersStockage(s3: ConfigS3, dossier = dossierVideos(), max = 200): Promise<{ envoyes: number; restants: number }> {
  const locaux = Object.values((await lireCatalogue(dossier)).fichiers).filter((f) => f.ou === "local");
  let envoyes = 0;
  for (const f of locaux.slice(0, max)) {
    if (!(await existe(cheminFichier(f, dossier)))) continue;
    await versStockage(f, s3, dossier);
    await modifierCatalogue((c) => {
      if (c.fichiers[f.sha256]) c.fichiers[f.sha256] = { ...c.fichiers[f.sha256], ou: "stockage" };
      return { catalogue: c, resultat: null };
    }, dossier);
    envoyes++;
  }
  return { envoyes, restants: locaux.length - envoyes };
}

// ── Vidéos ──────────────────────────────────────────────────────────────────

export type DemandeVideo = { meta?: unknown; etat?: unknown; sommaire?: unknown; qualites?: unknown };

function etatValide(v: unknown, defaut: Etat): Etat {
  return v === "publie" || v === "brouillon" ? v : defaut;
}

function lireQualites(v: unknown): string[] | undefined {
  return Array.isArray(v) ? v.filter((q): q is string => typeof q === "string") : undefined;
}

/** Les fichiers du sommaire absents du catalogue : un sommaire ne se publie qu'avec tous ses fichiers reçus. */
function absents(c: Catalogue, s: Sommaire): RefFichier[] {
  return fichiersDuSommaire(s).filter((f) => {
    const r = c.fichiers[f.sha256];
    return !r || r.octets !== f.octets || r.ext !== f.ext;
  });
}

function absentsErreur(n: number): string {
  return `${n} fichier${n > 1 ? "s" : ""} de cette vidéo pas encore reçu${n > 1 ? "s" : ""} : renvoie le dossier.`;
}

export async function creerVideo(d: DemandeVideo, dossier = dossierVideos(), now = new Date()): Promise<Resultat<VideoEntree>> {
  const m = lireMeta(d.meta);
  const s = lireSommaire(d.sommaire, lireQualites(d.qualites));
  const erreurs = [...(m.ok ? [] : m.erreurs), ...(s.ok ? [] : s.erreurs)];
  if (!m.ok || !s.ok) return { ok: false, erreurs };
  return modifierCatalogue((c) => {
    const manque = absents(c, s.valeur);
    if (manque.length) return { catalogue: c, resultat: { ok: false, erreurs: [absentsErreur(manque.length)] } as Resultat<VideoEntree> };
    const etat = etatValide(d.etat, "brouillon");
    const le = now.toISOString();
    const v: VideoEntree = {
      id: `v${hex(6)}`,
      ...m.valeur,
      etat,
      cree_le: le,
      modifie_le: le,
      ...(etat === "publie" ? { publie_le: le } : {}),
      sommaire: s.valeur,
    };
    c.videos.push(v);
    return { catalogue: c, resultat: { ok: true, valeur: v } as Resultat<VideoEntree> };
  }, dossier);
}

/** Change les champs, l'état, ou le sommaire (nouvelle voix d'une étape, image refaite…). */
export async function modifierVideo(
  id: string,
  d: DemandeVideo,
  dossier = dossierVideos(),
  now = new Date(),
): Promise<Resultat<VideoEntree & { changements?: { image: number[]; voix: number[] } }>> {
  if (!ID_VIDEO.test(id)) return { ok: false, erreurs: ["Vidéo inconnue."] };
  const m = d.meta === undefined ? null : lireMeta(d.meta);
  const s = d.sommaire === undefined ? null : lireSommaire(d.sommaire, lireQualites(d.qualites));
  const erreurs = [...(m && !m.ok ? m.erreurs : []), ...(s && !s.ok ? s.erreurs : [])];
  if (erreurs.length) return { ok: false, erreurs };
  return modifierCatalogue((c) => {
    const i = c.videos.findIndex((v) => v.id === id);
    type R = Resultat<VideoEntree & { changements?: { image: number[]; voix: number[] } }>;
    if (i < 0) return { catalogue: c, resultat: { ok: false, erreurs: ["Vidéo inconnue."] } as R };
    const avant = c.videos[i];
    const sommaire = s && s.ok ? s.valeur : avant.sommaire;
    const manque = absents(c, sommaire);
    if (manque.length) return { catalogue: c, resultat: { ok: false, erreurs: [absentsErreur(manque.length)] } as R };
    const etat = etatValide(d.etat, avant.etat);
    const le = now.toISOString();
    const apres: VideoEntree = {
      id: avant.id,
      ...(m && m.ok
        ? { ...m.valeur, ...(m.valeur.essai === undefined && avant.essai !== undefined ? { essai: avant.essai } : {}) }
        : metaVideo(avant)),
      etat,
      cree_le: avant.cree_le,
      modifie_le: le,
      ...(etat === "publie" ? { publie_le: avant.etat === "publie" && avant.publie_le ? avant.publie_le : le } : {}),
      sommaire,
    };
    c.videos[i] = apres;
    const changements = s && s.ok ? differences(avant.sommaire, sommaire) : undefined;
    return { catalogue: c, resultat: { ok: true, valeur: { ...apres, ...(changements ? { changements } : {}) } } as R };
  }, dossier);
}

/** Retire une vidéo du catalogue ; sa fiche est gardée dans corbeille/. Les fichiers restent (une autre version peut les utiliser). */
export async function supprimerVideo(id: string, dossier = dossierVideos()): Promise<boolean> {
  if (!ID_VIDEO.test(id)) return false;
  return modifierCatalogue(async (c) => {
    const v = c.videos.find((x) => x.id === id);
    if (!v) return { catalogue: c, resultat: false };
    await ecrireAtomique(path.join(dossier, "corbeille", `${v.id}-${Date.now()}.json`), JSON.stringify(v, null, 2) + "\n");
    c.videos = c.videos.filter((x) => x.id !== id);
    return { catalogue: c, resultat: true };
  }, dossier);
}

/** Le fichier gardé sur le serveur (stockage « local »), pour la route qui le sert. */
export async function fichierLocal(sha256: string, ext: string, dossier = dossierVideos()): Promise<{ chemin: string; octets: number; ext: Extension } | null> {
  if (!SHA256.test(sha256) || (ext !== "mp4" && ext !== "m4a")) return null;
  const c = await lireCatalogue(dossier);
  const r = c.fichiers[sha256];
  if (!r || r.ext !== ext || r.ou !== "local") return null;
  const chemin = cheminFichier(r, dossier);
  try {
    const st = await fs.stat(chemin);
    return st.isFile() ? { chemin, octets: st.size, ext: r.ext } : null;
  } catch {
    return null;
  }
}
