/**
 * Rangement sur le serveur des ajouts de l'admin (cours, olympiades, annales) :
 *
 *   BIBLIOTHEQUE_DIR (défaut /opt/debloquemoi-data/bibliotheque), hors du dépôt
 *   pour que `git pull` n'y touche jamais, sauvegardé par scripts/backup.sh :
 *     catalogue.json        la liste des ajouts (brouillons et publiés)
 *     fichiers/<id>.pdf     les PDF
 *     envois/               les morceaux d'un envoi en cours
 *     corbeille/            ce qui a été supprimé ou remplacé, pour pouvoir le récupérer
 *
 * Un PDF arrive en morceaux de 512 Ko (MORCEAU_OCTETS) : un gros fichier passe
 * ainsi la limite de taille des requêtes du serveur web, sans réglage.
 *
 * Ce module n'importe que node:fs et ses voisins : les tests le chargent avec
 * `node`, sur un dossier temporaire.
 */
import { randomBytes } from "node:crypto";
import { promises as fs } from "node:fs";
import path from "node:path";

import {
  CATALOGUE_VIDE,
  estPdf,
  fichiersDe,
  ID_ENVOI,
  ID_FICHIER,
  MAX_OCTETS,
  MIN_OCTETS,
  MORCEAU_OCTETS,
  type Ajout,
  type Catalogue,
  type FichierAjout,
} from "./ajouts";

export function dossierBibliotheque(env: Record<string, string | undefined> = process.env): string {
  return env.BIBLIOTHEQUE_DIR?.trim() || "/opt/debloquemoi-data/bibliotheque";
}

/** Un envoi non terminé au bout d'un jour est effacé. */
const ENVOI_TTL_MS = 24 * 60 * 60 * 1000;

const hex = (n: number) => randomBytes(n).toString("hex");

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

/** Lit la liste. Absente : vide. Illisible : erreur (on n'écrase jamais une liste qu'on n'a pas su lire). */
export async function lireCatalogue(dossier = dossierBibliotheque()): Promise<Catalogue> {
  let brut: string;
  try {
    brut = await fs.readFile(path.join(dossier, "catalogue.json"), "utf8");
  } catch (e) {
    if ((e as NodeJS.ErrnoException).code === "ENOENT") return structuredClone(CATALOGUE_VIDE);
    throw e;
  }
  const c = JSON.parse(brut) as Catalogue;
  if (!c || !Array.isArray(c.entrees)) throw new Error("catalogue.json illisible");
  return c;
}

/** Date de la dernière écriture de la liste (0 si absente) : sert de clé au cache de lecture. */
export async function versionCatalogue(dossier = dossierBibliotheque()): Promise<number> {
  try {
    return (await fs.stat(path.join(dossier, "catalogue.json"))).mtimeMs;
  } catch {
    return 0;
  }
}

// Les modifications passent l'une après l'autre (lecture, changement, écriture).
let file: Promise<unknown> = Promise.resolve();

/**
 * Change la liste : `fn` reçoit une copie et renvoie le résultat voulu.
 * Les fichiers qu'il retire (`aJeter`) partent à la corbeille après l'écriture.
 */
export function modifierCatalogue<T>(
  fn: (c: Catalogue) => Promise<{ catalogue: Catalogue; resultat: T; aJeter?: FichierAjout[] }> | { catalogue: Catalogue; resultat: T; aJeter?: FichierAjout[] },
  dossier = dossierBibliotheque(),
): Promise<T> {
  const suite = file.then(async () => {
    const avant = await lireCatalogue(dossier);
    const { catalogue, resultat, aJeter } = await fn(structuredClone(avant));
    await ecrireAtomique(path.join(dossier, "catalogue.json"), JSON.stringify(catalogue, null, 2) + "\n");
    for (const f of aJeter ?? []) await jeterFichier(f.id, dossier);
    return resultat;
  });
  file = suite.catch(() => undefined);
  return suite;
}

// ── Fichiers ────────────────────────────────────────────────────────────────

export function cheminPdf(id: string, dossier = dossierBibliotheque()): string {
  if (!ID_FICHIER.test(id)) throw new Error(`Identifiant de fichier invalide : ${id}`);
  return path.join(dossier, "fichiers", `${id}.pdf`);
}

/** Le PDF existe-t-il, et quel est son poids ? */
export async function statPdf(id: string, dossier = dossierBibliotheque()): Promise<{ octets: number; chemin: string } | null> {
  if (!ID_FICHIER.test(id)) return null;
  const chemin = cheminPdf(id, dossier);
  try {
    const st = await fs.stat(chemin);
    return st.isFile() ? { octets: st.size, chemin } : null;
  } catch {
    return null;
  }
}

/** Met un PDF à la corbeille (il reste récupérable à la main). */
export async function jeterFichier(id: string, dossier = dossierBibliotheque()): Promise<void> {
  if (!ID_FICHIER.test(id)) return;
  const source = cheminPdf(id, dossier);
  if (!(await existe(source))) return;
  const corbeille = path.join(dossier, "corbeille");
  await fs.mkdir(corbeille, { recursive: true });
  await fs.rename(source, path.join(corbeille, `${id}-${Date.now()}.pdf`));
}

/** Garde une copie d'une entrée supprimée, à côté de ses fichiers dans la corbeille. */
export async function archiverEntree(e: Ajout, dossier = dossierBibliotheque()): Promise<void> {
  await ecrireAtomique(path.join(dossier, "corbeille", `${e.id}-${Date.now()}.json`), JSON.stringify(e, null, 2) + "\n");
}

/** Les identifiants de fichiers déjà attachés à une entrée. */
export function fichiersUtilises(c: Catalogue): Set<string> {
  return new Set(c.entrees.flatMap((e) => fichiersDe(e).map((f) => f.id)));
}

// ── Envoi en morceaux ───────────────────────────────────────────────────────

type EnvoiMeta = { octets: number; nom: string; morceaux: number; cree: number };

export class ErreurEnvoi extends Error {
  readonly status: number;
  constructor(message: string, status = 400) {
    super(message);
    this.status = status;
  }
}

function nomPropre(nom: unknown): string {
  const n = typeof nom === "string" ? nom.replace(/[\u0000-\u001f/\\]/g, "").trim() : "";
  return (n || "document.pdf").slice(0, 120);
}

const dossierEnvois = (dossier: string) => path.join(dossier, "envois");

async function lireEnvoi(dossier: string, envoi: string): Promise<EnvoiMeta> {
  if (!ID_ENVOI.test(envoi)) throw new ErreurEnvoi("Envoi inconnu.", 404);
  try {
    return JSON.parse(await fs.readFile(path.join(dossierEnvois(dossier), `${envoi}.json`), "utf8")) as EnvoiMeta;
  } catch {
    throw new ErreurEnvoi("Envoi inconnu ou expiré : recommence l'envoi du fichier.", 404);
  }
}

/** Efface les envois abandonnés depuis plus d'un jour. */
export async function nettoyerEnvois(dossier = dossierBibliotheque(), now = Date.now()): Promise<void> {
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

/** Ouvre un envoi : renvoie son identifiant et le nombre de morceaux attendus. */
export async function commencerEnvoi(
  demande: { octets: unknown; nom?: unknown },
  dossier = dossierBibliotheque(),
): Promise<{ envoi: string; morceaux: number; taille_morceau: number }> {
  const octets = Number(demande.octets);
  if (!Number.isInteger(octets) || octets <= 0) throw new ErreurEnvoi("Fichier vide.");
  if (octets < MIN_OCTETS) throw new ErreurEnvoi("Fichier trop petit pour être un PDF lisible.");
  if (octets > MAX_OCTETS) throw new ErreurEnvoi(`Fichier trop lourd : ${Math.round(MAX_OCTETS / 1024 / 1024)} Mo au plus.`, 413);
  const nom = nomPropre(demande.nom);
  if (!/\.pdf$/i.test(nom)) throw new ErreurEnvoi("Seuls les fichiers PDF sont acceptés.");
  await nettoyerEnvois(dossier);
  const envoi = hex(12);
  const morceaux = Math.ceil(octets / MORCEAU_OCTETS);
  const meta: EnvoiMeta = { octets, nom, morceaux, cree: Date.now() };
  await ecrireAtomique(path.join(dossierEnvois(dossier), `${envoi}.json`), JSON.stringify(meta));
  return { envoi, morceaux, taille_morceau: MORCEAU_OCTETS };
}

/** Range le morceau n° `n` (à partir de 0). Le premier doit être le début d'un PDF. */
export async function ajouterMorceau(envoi: string, n: number, data: Uint8Array, dossier = dossierBibliotheque()): Promise<void> {
  const meta = await lireEnvoi(dossier, envoi);
  if (!Number.isInteger(n) || n < 0 || n >= meta.morceaux) throw new ErreurEnvoi("Morceau hors du fichier.");
  const attendu = n === meta.morceaux - 1 ? meta.octets - n * MORCEAU_OCTETS : MORCEAU_OCTETS;
  if (data.byteLength !== attendu) throw new ErreurEnvoi(`Morceau ${n + 1} incomplet : renvoie-le.`);
  if (n === 0 && !estPdf(data)) throw new ErreurEnvoi("Ce fichier n'est pas un PDF.", 415);
  await fs.writeFile(path.join(dossierEnvois(dossier), `${envoi}.${n}.part`), data);
}

/** Assemble les morceaux : le PDF rejoint fichiers/ et reçoit son identifiant. */
export async function terminerEnvoi(envoi: string, dossier = dossierBibliotheque()): Promise<FichierAjout> {
  const meta = await lireEnvoi(dossier, envoi);
  const parts = Array.from({ length: meta.morceaux }, (_, n) => path.join(dossierEnvois(dossier), `${envoi}.${n}.part`));
  for (const [n, p] of parts.entries()) {
    if (!(await existe(p))) throw new ErreurEnvoi(`Morceau ${n + 1} manquant : recommence l'envoi.`);
  }
  const id = hex(12);
  const cible = cheminPdf(id, dossier);
  await fs.mkdir(path.dirname(cible), { recursive: true });
  const tmp = `${cible}.tmp`;
  const h = await fs.open(tmp, "w");
  try {
    for (const p of parts) await h.write(await fs.readFile(p));
  } finally {
    await h.close();
  }
  const taille = (await fs.stat(tmp)).size;
  const debut = Buffer.alloc(Math.min(1029, taille));
  const r = await fs.open(tmp, "r");
  try {
    await r.read(debut, 0, debut.length, 0);
  } finally {
    await r.close();
  }
  if (taille !== meta.octets || !estPdf(debut)) {
    await fs.rm(tmp, { force: true });
    throw new ErreurEnvoi("Le fichier reçu n'est pas le PDF attendu : recommence l'envoi.");
  }
  await fs.rename(tmp, cible);
  for (const p of [...parts, path.join(dossierEnvois(dossier), `${envoi}.json`)]) await fs.rm(p, { force: true });
  return { id, octets: taille, nom: meta.nom };
}

/**
 * Met à la corbeille les PDF envoyés depuis plus d'un jour mais jamais attachés
 * à un ajout (formulaire abandonné). Un PDF d'un ajout n'est jamais touché.
 */
export async function rangerOrphelins(dossier = dossierBibliotheque(), now = Date.now()): Promise<number> {
  let noms: string[];
  try {
    noms = await fs.readdir(path.join(dossier, "fichiers"));
  } catch {
    return 0;
  }
  const utilises = fichiersUtilises(await lireCatalogue(dossier));
  let n = 0;
  for (const nom of noms) {
    const id = /^([0-9a-f]{24})\.pdf$/.exec(nom)?.[1];
    if (!id || utilises.has(id)) continue;
    try {
      if (now - (await fs.stat(path.join(dossier, "fichiers", nom))).mtimeMs > ENVOI_TTL_MS) {
        await jeterFichier(id, dossier);
        n++;
      }
    } catch {
      /* déjà parti */
    }
  }
  return n;
}
