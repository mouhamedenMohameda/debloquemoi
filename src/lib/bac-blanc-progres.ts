/**
 * Progression du bac blanc enregistrée sur le serveur, sur le compte de
 * l'élève : un fichier JSON par compte dans BAC_BLANC_PROGRES_DIR (par
 * défaut /opt/debloquemoi-data/bac-blanc-progres). Le site et l'appli la
 * lisent et l'envoient par /api/bac-blanc/progres.
 *
 * N'importe que des types et node:fs, pour que les tests le chargent.
 */
import { promises as fs } from "node:fs";
import path from "node:path";

import type { EtatChapitre, Progres } from "./bac-blanc";

export function dossierProgres(env: Record<string, string | undefined> = process.env): string {
  return env.BAC_BLANC_PROGRES_DIR?.trim() || "/opt/debloquemoi-data/bac-blanc-progres";
}

/** Taille maximale d'une progression (un élève très assidu reste loin en dessous). */
export const TAILLE_MAX = 2_000_000;

function fichier(dossier: string, userId: number): string {
  if (!Number.isInteger(userId) || userId <= 0) throw new Error("Compte invalide.");
  return path.join(dossier, `${userId}.json`);
}

export async function lireProgres(userId: number, dossier = dossierProgres()): Promise<Progres> {
  try {
    const brut = JSON.parse(await fs.readFile(fichier(dossier, userId), "utf8")) as Partial<Progres>;
    return {
      etats: (brut.etats ?? {}) as Record<string, EtatChapitre>,
      chapitre: typeof brut.chapitre === "string" ? brut.chapitre : null,
    };
  } catch (e) {
    if ((e as NodeJS.ErrnoException).code !== "ENOENT") console.error("[bac-blanc] progression illisible :", e);
    return { etats: {}, chapitre: null };
  }
}

export async function ecrireProgres(userId: number, p: Progres, dossier = dossierProgres()): Promise<void> {
  const cible = fichier(dossier, userId);
  const texte = JSON.stringify(p);
  if (texte.length > TAILLE_MAX) throw new Error("Progression trop volumineuse.");
  await fs.mkdir(dossier, { recursive: true });
  const tmp = `${cible}.${process.pid}.${Date.now()}.tmp`;
  await fs.writeFile(tmp, texte, "utf8");
  await fs.rename(tmp, cible);
}
