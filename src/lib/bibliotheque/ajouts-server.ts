/**
 * Lecture des ajouts de l'admin par le serveur du site : la liste est relue
 * seulement quand catalogue.json a changé (date du fichier), si bien qu'un
 * ajout publié se voit à la requête suivante, sans redémarrage.
 */
import "server-only";

import { PDF_MATIERES, type PdfMatiere } from "../annales-pdf";
import { browseAnnalesPdf } from "../catalog";
import { corrigesBacup } from "../corriges-bacup";
import { annaleAjoutee, type Ajout, type FichierAnnale, type MetaAnnale } from "./ajouts";
import { dossierBibliotheque, lireCatalogue, statPdf, versionCatalogue } from "./ajouts-store";

let cache: { version: number; entrees: Ajout[] } | null = null;

/** Tous les ajouts (brouillons compris). Une liste illisible compte pour vide, et le dit dans les journaux. */
export async function entreesAjouts(): Promise<Ajout[]> {
  const dossier = dossierBibliotheque();
  const version = await versionCatalogue(dossier);
  if (cache && cache.version === version) return cache.entrees;
  try {
    const entrees = (await lireCatalogue(dossier)).entrees;
    cache = { version, entrees };
    return entrees;
  } catch (e) {
    console.error("[bibliotheque] catalogue.json illisible :", e instanceof Error ? e.message : e);
    return cache?.entrees ?? [];
  }
}

/** Noms des PDF déjà en ligne pour l'épreuve d'une annale : archive du rag-service et corrigés BacUp. */
export async function nomsAnnalesEnLigne(m: MetaAnnale): Promise<Set<string>> {
  const index = await browseAnnalesPdf(m.matiere, m.serie);
  const out = new Set<string>();
  for (const y of index.years) for (const s of y.sessions) for (const f of [...s.sujets, ...s.corriges]) out.add(f.file);
  for (const r of index.recueils) out.add(r.file);
  const prefix = `${PDF_MATIERES[m.matiere].prefix}_`;
  for (const c of await corrigesBacup()) if (c.file.startsWith(prefix)) out.add(c.file);
  return out;
}

/** Le PDF d'une annale publiée depuis l'admin, pour son nom canonique. */
export async function pdfAnnaleAjoutee(
  matiere: PdfMatiere,
  nom: string,
): Promise<{ fichier: FichierAnnale; chemin: string; octets: number } | null> {
  const f = annaleAjoutee(await entreesAjouts(), matiere, nom);
  if (!f) return null;
  const st = await statPdf(f.id);
  return st ? { fichier: f, ...st } : null;
}
