/**
 * Corrigés de maths et de physique-chimie rédigés par BacUp, en PDF (content/corriges-bacup/, faits
 * par scripts/corriges-pdf.mts). Ils ne servent qu'aux sessions dont l'archive
 * n'a aucun corrigé en PDF (withCorrigesBacup), et s'ouvrent par la même
 * adresse que les autres annales, déjà acceptée par l'appli installée.
 */
import "server-only";

import { createHash } from "node:crypto";
import { readdir, readFile } from "node:fs/promises";
import path from "node:path";

import { isAnnalePdfFile, type CorrigeBacup } from "./annales-pdf";

const DIR = path.join(process.cwd(), "content", "corriges-bacup");

type Pdf = CorrigeBacup & { data: Buffer<ArrayBuffer> };

let loaded: Promise<Map<string, Pdf>> | null = null;

/** Lus une fois : les fichiers ne changent qu'avec un déploiement (environ 5 Mo). */
function load(): Promise<Map<string, Pdf>> {
  loaded ??= (async () => {
    const files = (await readdir(DIR)).filter((f) => isAnnalePdfFile("maths", f) || isAnnalePdfFile("pc", f)).sort();
    const pdfs = await Promise.all(
      files.map(async (file): Promise<Pdf> => {
        const data = await readFile(path.join(DIR, file));
        return { file, bytes: data.byteLength, v: createHash("sha256").update(data).digest("hex").slice(0, 16), data };
      }),
    );
    return new Map(pdfs.map((p) => [p.file, p]));
  })().catch((e) => {
    console.error("[corriges-bacup] dossier illisible", e instanceof Error ? e.message : e);
    loaded = null;
    return new Map<string, Pdf>();
  });
  return loaded;
}

export async function corrigesBacup(): Promise<CorrigeBacup[]> {
  return [...(await load()).values()].map(({ file, bytes, v }) => ({ file, bytes, v }));
}

export async function corrigeBacupPdf(file: string): Promise<Pdf | null> {
  return (await load()).get(file) ?? null;
}
