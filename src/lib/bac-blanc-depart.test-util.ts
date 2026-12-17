import { readdir, readFile } from "node:fs/promises";

type Banque = import("./bac-blanc").ChapitreBanque;

const DOSSIER = new URL("../data/bac-blanc/", import.meta.url);

/**
 * Pour les tests : node --test ne résout pas les imports sans extension de
 * src/data/bac-blanc/index.ts, on charge donc chaque fichier de chapitre du
 * dossier et on renvoie les chapitres qu'il exporte (avec le nom de l'export).
 */
export async function chargerChapitresDeDepart(): Promise<(Banque & { exportNom: string })[]> {
  const fichiers = (await readdir(DOSSIER)).filter((f) => f.endsWith(".ts") && f !== "index.ts").sort();
  const chs: (Banque & { exportNom: string })[] = [];
  for (const f of fichiers) {
    const mod = await import(new URL(f, DOSSIER).href);
    for (const [nom, v] of Object.entries(mod)) {
      const c = v as Banque;
      if (c && typeof c === "object" && typeof c.id === "string" && Array.isArray(c.qcm)) chs.push({ ...c, exportNom: nom });
    }
  }
  return chs;
}

/** Texte de src/data/bac-blanc/index.ts (pour vérifier que chaque chapitre y est listé). */
export function texteIndex(): Promise<string> {
  return readFile(new URL("index.ts", DOSSIER), "utf8");
}
