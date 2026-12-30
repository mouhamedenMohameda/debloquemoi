/**
 * Disque du téléphone pour les vidéos (expo-file-system/legacy, déjà dans
 * l'appli installée) et instance unique des téléchargements.
 */
import AsyncStorage from "@react-native-async-storage/async-storage";

import { creerTelechargements, ErreurReseau, type Telechargements, type VideoFs } from "@/lib/videoDownloads";

type Legacy = typeof import("expo-file-system/legacy");

let mod: Legacy | null | undefined;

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

/** Le dossier des vidéos, ou null (web, module absent). */
export function videoFs(): VideoFs | null {
  const fs = load();
  if (!fs?.documentDirectory) return null;
  return {
    dir: `${fs.documentDirectory}videos/`,
    mkdir: (uri) => fs.makeDirectoryAsync(uri, { intermediates: true }).catch(() => undefined),
    taille: async (uri) => {
      const i = await fs.getInfoAsync(uri);
      return i.exists && !i.isDirectory ? i.size : null;
    },
    lister: (uri) => fs.readDirectoryAsync(uri),
    telecharger: async (url, vers, progres, reprise) => {
      const task = fs.createDownloadResumable(url, vers, {}, (p) => progres(p.totalBytesWritten, p.totalBytesExpectedToWrite), reprise ?? undefined);
      try {
        const r = reprise ? await task.resumeAsync() : await task.downloadAsync();
        if (!r) throw new ErreurReseau("Téléchargement interrompu.", task.savable().resumeData ?? null);
        return r.status;
      } catch (e) {
        if (e instanceof ErreurReseau) throw e;
        // Coupure réseau : on garde de quoi reprendre là où on en était.
        let donnees: string | null = null;
        try {
          donnees = (await task.pauseAsync()).resumeData ?? null;
        } catch {
          donnees = task.savable().resumeData ?? null;
        }
        throw new ErreurReseau(e instanceof Error ? e.message : String(e), donnees);
      }
    },
    lireBase64: (uri) => fs.readAsStringAsync(uri, { encoding: "base64" }),
    ecrire: (uri, texte) => fs.writeAsStringAsync(uri, texte),
    deplacer: (de, vers) => fs.moveAsync({ from: de, to: vers }),
    supprimer: (uri) => fs.deleteAsync(uri, { idempotent: true }),
  };
}

let instance: Telechargements | null | undefined;

/** Les téléchargements de vidéos de l'appli (null sans système de fichiers : web). */
export function telechargements(): Telechargements | null {
  if (instance === undefined) {
    const fs = videoFs();
    instance = fs ? creerTelechargements({ fs, store: AsyncStorage }) : null;
  }
  return instance;
}
