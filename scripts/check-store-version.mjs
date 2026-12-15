#!/usr/bin/env node
/**
 * Bloque un build App Store dont la version est déjà publiée.
 *
 * Règle : chaque nouvelle publication sur l'App Store a un numéro de version
 * plus grand que celui en vente (1.0.0 → 1.0.1 → 1.0.2 …). Apple refuse un
 * build dont la version est déjà publiée, et le build est perdu.
 *
 * Usage :
 *   npm run check-version            # vérification à la main, avant un build
 *   (automatique) eas-build-pre-install : tourne sur le serveur EAS au début
 *   de chaque build ; ne bloque que les builds iOS du profil production.
 *
 * Le script lit "version" dans app.json et la compare à la version en vente,
 * lue sur l'API publique d'Apple (itunes.apple.com/lookup). Si Apple ne
 * répond pas, il prévient sans bloquer.
 *
 * Pour tester sans réseau : LIVE_VERSION=1.0.0 node scripts/check-store-version.mjs
 */
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const APP_STORE_ID = "6847114792"; // BacUp, com.debloquemoi.app
const COUNTRIES = ["mr", "fr", "us"];

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const appJson = JSON.parse(readFileSync(join(root, "app.json"), "utf8"));
const version = appJson.expo?.version ?? appJson.version;

const fromEas = process.argv.includes("--eas");
if (fromEas) {
  const profile = process.env.EAS_BUILD_PROFILE;
  const platform = process.env.EAS_BUILD_PLATFORM;
  if (profile !== "production" || platform !== "ios") {
    console.log(`[version] build ${profile ?? "?"} / ${platform ?? "?"} : pas de vérification.`);
    process.exit(0);
  }
}

/** Compare deux versions "1.2.3". Renvoie <0, 0 ou >0. */
export function compareVersions(a, b) {
  const pa = String(a).split(".").map((n) => parseInt(n, 10) || 0);
  const pb = String(b).split(".").map((n) => parseInt(n, 10) || 0);
  for (let i = 0; i < Math.max(pa.length, pb.length); i++) {
    const d = (pa[i] ?? 0) - (pb[i] ?? 0);
    if (d !== 0) return d;
  }
  return 0;
}

async function liveVersion() {
  if (process.env.LIVE_VERSION) return process.env.LIVE_VERSION;
  for (const country of COUNTRIES) {
    try {
      const res = await fetch(
        `https://itunes.apple.com/lookup?id=${APP_STORE_ID}&country=${country}`,
        { signal: AbortSignal.timeout(10_000) },
      );
      if (!res.ok) continue;
      const data = await res.json();
      const found = data.results?.[0]?.version;
      if (found) return found;
    } catch {
      // pays suivant
    }
  }
  return null;
}

if (!version) {
  console.error("[version] Pas de \"version\" dans app.json.");
  process.exit(1);
}

const live = await liveVersion();
if (!live) {
  console.warn(
    `[version] Impossible de lire la version en vente sur l'App Store. ` +
      `Vérifie toi-même que ${version} est plus grande que la version publiée.`,
  );
  process.exit(0);
}

if (compareVersions(version, live) <= 0) {
  console.error(
    `\n[version] STOP : app.json dit ${version}, mais l'App Store a déjà la ${live}.\n` +
      `Monte "version" dans app.json (par exemple ${bump(live)}) avant de lancer le build.\n`,
  );
  process.exit(1);
}

console.log(`[version] OK : ${version} > ${live} (en vente).`);

function bump(v) {
  const p = String(v).split(".").map((n) => parseInt(n, 10) || 0);
  while (p.length < 3) p.push(0);
  p[2] += 1;
  return p.join(".");
}
