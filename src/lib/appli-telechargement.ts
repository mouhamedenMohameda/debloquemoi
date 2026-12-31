/**
 * Page publique /telecharger : l'appli BacUp pour Android (APK servi par le
 * site, sans attendre Google Play) et pour iPhone (lien App Store).
 *
 * L'APK est un fichier posé sur le serveur (pas dans git : il pèse des dizaines
 * de Mo) : APK_FICHIER, sinon /opt/debloquemoi-data/appli/bacup.apk.
 * Pour les anciens téléphones (32 bits), un second fichier facultatif :
 * APK_FICHIER_32, sinon /opt/debloquemoi-data/appli/bacup-32.apk.
 */
import "server-only";

import { promises as fs } from "node:fs";

/** Fiche BacUp sur l'App Store (ascAppId d'eas.json, branche mobile). */
export const LIEN_IOS_DEFAUT = "https://apps.apple.com/app/id6847114792";

export function cheminApk(env: Record<string, string | undefined> = process.env): string {
  return env.APK_FICHIER?.trim() || "/opt/debloquemoi-data/appli/bacup.apk";
}

export function cheminApk32(env: Record<string, string | undefined> = process.env): string {
  return env.APK_FICHIER_32?.trim() || "/opt/debloquemoi-data/appli/bacup-32.apk";
}

export function lienIos(env: Record<string, string | undefined> = process.env): string {
  const u = env.APP_IOS_URL?.trim();
  return u && /^https:\/\//.test(u) ? u : LIEN_IOS_DEFAUT;
}

/** L'APK posé sur le serveur : poids et date, ou null s'il n'y est pas encore. */
export async function apkDisponible(chemin = cheminApk()): Promise<{ chemin: string; octets: number; modifie: Date } | null> {
  try {
    const st = await fs.stat(chemin);
    return st.isFile() && st.size > 0 ? { chemin, octets: st.size, modifie: st.mtime } : null;
  } catch {
    return null;
  }
}
