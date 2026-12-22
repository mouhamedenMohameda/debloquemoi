import type { PdfFs } from "@/lib/pdfCache";

type Legacy = typeof import("expo-file-system/legacy");

let mod: Legacy | null | undefined;

/**
 * expo-file-system fait partie d'Expo, donc de l'appli déjà installée. Chargé à
 * la demande quand même : une version sans lui ouvre les PDF comme avant, en ligne.
 */
function load(): Legacy | null {
  if (mod === undefined) {
    try {
      // eslint-disable-next-line @typescript-eslint/no-require-imports
      mod = require("expo-file-system/legacy") as Legacy;
    } catch {
      mod = null;
    }
  }
  return mod;
}

/** Le dossier des PDF gardés, ou null (web, module absent). */
export function pdfFs(): PdfFs | null {
  const fs = load();
  if (!fs?.cacheDirectory) return null;
  const dir = `${fs.cacheDirectory}pdf/`;
  const info = (uri: string) => fs.getInfoAsync(uri);
  return {
    dir,
    size: async (uri) => {
      const i = await info(uri);
      return i.exists ? i.size : null;
    },
    modified: async (uri) => {
      const i = await info(uri);
      return i.exists ? i.modificationTime * 1000 : 0;
    },
    list: () => fs.readDirectoryAsync(dir),
    mkdir: () => fs.makeDirectoryAsync(dir, { intermediates: true }).catch(() => undefined),
    download: async (url, to, progress) => {
      const task = fs.createDownloadResumable(url, to, {}, (p) => progress(p.totalBytesWritten, p.totalBytesExpectedToWrite));
      return (await task.downloadAsync())?.status ?? 0;
    },
    // « JVBER » : « %PDF » en base64.
    isPdf: async (uri) =>
      (await fs.readAsStringAsync(uri, { encoding: "base64", position: 0, length: 6 })).startsWith("JVBER"),
    move: (from, to) => fs.moveAsync({ from, to }),
    remove: (uri) => fs.deleteAsync(uri, { idempotent: true }),
  };
}

export async function readPdfBase64(uri: string): Promise<string> {
  const fs = load();
  if (!fs) throw new Error("expo-file-system absent");
  return fs.readAsStringAsync(uri, { encoding: "base64" });
}
