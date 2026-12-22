/**
 * PDF déjà ouverts, gardés sur le téléphone (sans React, testé par
 * lib/pdfCache.test.ts) : un sujet se télécharge une fois, puis s'ouvre sans
 * réseau et sans consommer de données.
 *
 * Rangés dans le dossier de cache de l'appli : le système peut le vider si la
 * place manque, et il ne part pas dans la sauvegarde iCloud.
 */

/** Ce qu'il faut du système de fichiers (expo-file-system/legacy). */
export type PdfFs = {
  dir: string;
  size(uri: string): Promise<number | null>;
  modified(uri: string): Promise<number>;
  list(): Promise<string[]>;
  mkdir(): Promise<void>;
  download(url: string, to: string, progress: (done: number, total: number) => void): Promise<number>;
  /** Le fichier commence-t-il par « %PDF » ? */
  isPdf(uri: string): Promise<boolean>;
  move(from: string, to: string): Promise<void>;
  remove(uri: string): Promise<void>;
};

export type PdfDoc = { url: string; version?: string; bytes?: number };

/** Place maximale ; les plus anciens partent d'abord. */
export const TOTAL_MAX = 100 * 1024 * 1024;
/** Un gros recueil n'est pas gardé. */
export const FILE_MAX = 25 * 1024 * 1024;
/** Sans version connue, la copie est retéléchargée au bout de 30 jours. */
export const UNVERSIONED_MS = 30 * 24 * 3600 * 1000;

/** Deux FNV-1a de 32 bits : nom de fichier court et stable pour une adresse. */
function hash(s: string): string {
  let a = 0x811c9dc5;
  let b = 0x01000193;
  for (let i = 0; i < s.length; i++) {
    a = Math.imul(a ^ s.charCodeAt(i), 0x01000193) >>> 0;
    b = Math.imul(b ^ s.charCodeAt(s.length - 1 - i), 0x01000193) >>> 0;
  }
  return a.toString(16).padStart(8, "0") + b.toString(16).padStart(8, "0");
}

export function pdfFileName(doc: PdfDoc): string {
  const v = (doc.version ?? "").replace(/[^A-Za-z0-9-]/g, "").slice(0, 40);
  return `${hash(doc.url)}_${v || "0"}.pdf`;
}

/** La copie locale encore bonne, ou null. */
export async function cachedPdf(fs: PdfFs, doc: PdfDoc, now = Date.now()): Promise<string | null> {
  const uri = fs.dir + pdfFileName(doc);
  if (!(await fs.size(uri))) return null;
  if (!doc.version && now - (await fs.modified(uri)) > UNVERSIONED_MS) return null;
  return uri;
}

let serial = 0;

/** L'adresse locale du PDF, téléchargé si besoin. null : ne pas le garder (trop gros). */
export async function getPdf(
  fs: PdfFs,
  doc: PdfDoc,
  progress: (done: number, total: number) => void = () => undefined,
): Promise<string | null> {
  if ((doc.bytes ?? 0) > FILE_MAX) return null;
  const local = await cachedPdf(fs, doc);
  if (local) return local;

  await fs.mkdir();
  const name = pdfFileName(doc);
  // Nom provisoire : un téléchargement coupé ne passe jamais pour un PDF complet.
  const part = `${fs.dir}${name}.${Date.now()}-${++serial}.part`;
  try {
    const status = await fs.download(doc.url, part, progress);
    if (status !== 200) throw new Error(`HTTP ${status}`);
    if (!(await fs.isPdf(part))) throw new Error("Ce n'est pas un PDF.");
    await fs.remove(fs.dir + name);
    await fs.move(part, fs.dir + name);
  } catch (e) {
    await fs.remove(part).catch(() => undefined);
    throw e;
  }
  await clean(fs, name).catch(() => undefined);
  return fs.dir + name;
}

/** Retire les restes de téléchargements, les anciennes versions, puis les plus anciens PDF au-delà de TOTAL_MAX. */
async function clean(fs: PdfFs, just: string, now = Date.now()): Promise<void> {
  const same = just.split("_")[0] + "_";
  const files: { uri: string; size: number; at: number }[] = [];
  for (const n of await fs.list()) {
    const uri = fs.dir + n;
    if (n === just) continue;
    const at = await fs.modified(uri);
    const abandoned = n.endsWith(".part") && now - at > 3600_000;
    if (abandoned || (n.startsWith(same) && n.endsWith(".pdf"))) await fs.remove(uri);
    else files.push({ uri, size: (await fs.size(uri)) ?? 0, at });
  }
  let total = (await fs.size(fs.dir + just)) ?? 0;
  for (const f of files.sort((a, b) => b.at - a.at)) {
    total += f.size;
    if (total > TOTAL_MAX) await fs.remove(f.uri);
  }
}
