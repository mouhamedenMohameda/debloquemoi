/**
 * Banque du « bac blanc du jour » enregistrée sur le serveur, modifiable
 * depuis /admin/qcm : un fichier JSON par chapitre dans BAC_BLANC_DIR
 * (par défaut /opt/debloquemoi-data/bac-blanc, hors du dépôt pour que
 * `git pull` n'y touche jamais).
 *
 * Tant que le dossier n'a jamais servi, les chapitres de départ
 * (src/data/bac-blanc) sont montrés tels quels. Au premier enregistrement
 * depuis l'admin, ils sont recopiés dans le dossier, puis le dossier compte :
 * un fichier « .initialise » le marque. Un chapitre de départ ajouté plus
 * tard (nouvelle version de l'app) et absent du dossier est montré tel quel,
 * sauf s'il a été supprimé depuis l'admin (il est alors dans corbeille/).
 *
 * Ce module n'importe que des types (et node:fs) pour que les tests le
 * chargent directement. Les chapitres de départ sont passés en paramètre.
 */
import { promises as fs } from "node:fs";
import path from "node:path";

import type { ChapitreBanque } from "./bac-blanc";

export type ChapitreStocke = ChapitreBanque & {
  /** Visible par les élèves. Un nouveau chapitre reste en brouillon tant qu'il n'est pas publié. */
  publie: boolean;
  /** Ordre d'affichage (croissant). */
  ordre: number;
};

export type Banque = {
  chapitres: ChapitreStocke[];
  /** « depart » : rien n'a encore été enregistré, ce sont les chapitres livrés avec l'app. */
  source: "fichiers" | "depart";
  dossier: string;
};

const MARQUE = ".initialise";
const ID_FICHIER = /^[a-z0-9][a-z0-9-]{1,59}$/;

export function dossierBanque(env: Record<string, string | undefined> = process.env): string {
  return env.BAC_BLANC_DIR?.trim() || "/opt/debloquemoi-data/bac-blanc";
}

function depuisDepart(depart: ChapitreBanque[]): ChapitreStocke[] {
  return depart.map((ch, i) => ({ ...structuredClone(ch), publie: true, ordre: i + 1 }));
}

function trier(chs: ChapitreStocke[]): ChapitreStocke[] {
  return [...chs].sort((a, b) => a.ordre - b.ordre || a.nom.localeCompare(b.nom, "fr"));
}

async function existe(p: string): Promise<boolean> {
  try {
    await fs.access(p);
    return true;
  } catch {
    return false;
  }
}

/** Lit la banque. Ne plante jamais pour un élève : un fichier illisible est ignoré (et signalé dans les journaux). */
export async function lireBanque(depart: ChapitreBanque[], dossier = dossierBanque()): Promise<Banque> {
  if (!(await existe(path.join(dossier, MARQUE)))) {
    return { chapitres: depuisDepart(depart), source: "depart", dossier };
  }
  const noms = (await fs.readdir(dossier)).filter((n) => n.endsWith(".json"));
  const chapitres: ChapitreStocke[] = [];
  for (const nom of noms) {
    try {
      const ch = JSON.parse(await fs.readFile(path.join(dossier, nom), "utf8")) as ChapitreStocke;
      if (ch && typeof ch.id === "string" && Array.isArray(ch.qcm) && Array.isArray(ch.exercices)) chapitres.push(ch);
    } catch (e) {
      console.error(`[bac-blanc] fichier illisible ${nom} :`, e);
    }
  }
  // Chapitres de départ arrivés avec une mise à jour de l'app : ni dans le dossier, ni supprimés.
  const presents = new Set(chapitres.map((c) => c.id));
  const supprimes = await idsSupprimes(dossier);
  const ordreMax = Math.max(0, ...chapitres.map((c) => c.ordre));
  depuisDepart(depart)
    .filter((c) => !presents.has(c.id) && !supprimes.has(c.id))
    .forEach((c) => chapitres.push({ ...c, ordre: ordreMax + c.ordre }));
  return { chapitres: trier(chapitres), source: "fichiers", dossier };
}

/** Identifiants des chapitres mis à la corbeille (fichiers « <id>-<horodatage>.json »). */
async function idsSupprimes(dossier: string): Promise<Set<string>> {
  try {
    const noms = await fs.readdir(path.join(dossier, "corbeille"));
    return new Set(noms.map((n) => /^(.+)-\d+\.json$/.exec(n)?.[1]).filter((x): x is string => !!x));
  } catch {
    return new Set();
  }
}

async function ecrire(dossier: string, ch: ChapitreStocke): Promise<void> {
  if (!ID_FICHIER.test(ch.id)) throw new Error(`Identifiant de chapitre invalide : ${ch.id}`);
  const cible = path.join(dossier, `${ch.id}.json`);
  const tmp = `${cible}.${process.pid}.${Date.now()}.tmp`;
  await fs.writeFile(tmp, JSON.stringify(ch, null, 2) + "\n", "utf8");
  await fs.rename(tmp, cible);
}

/** Crée le dossier et y recopie les chapitres de départ s'il n'a jamais servi. */
async function initialiser(depart: ChapitreBanque[], dossier: string): Promise<void> {
  if (await existe(path.join(dossier, MARQUE))) return;
  await fs.mkdir(dossier, { recursive: true });
  for (const ch of depuisDepart(depart)) {
    if (!(await existe(path.join(dossier, `${ch.id}.json`)))) await ecrire(dossier, ch);
  }
  await fs.writeFile(path.join(dossier, MARQUE), new Date().toISOString() + "\n", "utf8");
}

/** Enregistre (crée ou remplace) un chapitre. */
export async function enregistrerChapitre(ch: ChapitreStocke, depart: ChapitreBanque[], dossier = dossierBanque()): Promise<void> {
  await initialiser(depart, dossier);
  await ecrire(dossier, ch);
}

/** Supprime un chapitre (le fichier part dans « corbeille/ » pour pouvoir le récupérer). */
export async function supprimerChapitre(id: string, depart: ChapitreBanque[], dossier = dossierBanque()): Promise<void> {
  if (!ID_FICHIER.test(id)) throw new Error(`Identifiant de chapitre invalide : ${id}`);
  await initialiser(depart, dossier);
  const source = path.join(dossier, `${id}.json`);
  if (!(await existe(source))) return;
  const corbeille = path.join(dossier, "corbeille");
  await fs.mkdir(corbeille, { recursive: true });
  await fs.rename(source, path.join(corbeille, `${id}-${Date.now()}.json`));
}
