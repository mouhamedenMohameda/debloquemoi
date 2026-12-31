/**
 * Vidéos de cours par notion, publiées depuis l'admin du site (/admin/videos) :
 * la partie sans React, sans réseau et sans disque (testée par lib/videos.test.ts).
 *
 * Le site donne :
 *   GET /api/videos        la liste (titre, chapitre, consignes, durée, poids par taille)
 *   GET /api/videos/<id>   le détail : pour chaque étape, la vidéo (360p, 480p, 720p)
 *                          et la voix à part (null tant qu'aucune voix n'est calée sur l'image)
 *
 * Chaque fichier est nommé par son sha256 : l'appli le vérifie après
 * téléchargement, le garde une fois pour toutes, et ne retélécharge après une
 * mise à jour que les fichiers dont l'empreinte a changé (une nouvelle voix
 * d'étape = une seule petite piste).
 *
 * Tout ce qui n'a pas la forme attendue est écarté : une vidéo douteuse ne
 * s'affiche pas, le reste de la Bibliothèque ne bouge pas.
 */
import { CHAPTERS, type ChapterId, type CourseSubject } from "./openCourses";

export const VIDEOS_PATH = "/api/videos";
/** Âge de la copie locale de la liste en dessous duquel l'appli ne redemande pas au site. */
export const VIDEOS_FRAIS_MS = 30_000;
export const QUALITES = ["360p", "480p", "720p"] as const;
export type Qualite = (typeof QUALITES)[number];
export type ChoixQualite = Qualite | "auto";

export type Fichier = { url: string; octets: number; sha256: string; ext: "mp4" | "m4a" };

export type Etape = {
  numero: number;
  titre: string;
  duree: number;
  video: { version: string; fichiers: Partial<Record<Qualite, Fichier>> };
  voix: (Fichier & { version: string }) | null;
};

type Commun = {
  id: string;
  version: string;
  titre: string;
  titre_ar?: string;
  matiere: CourseSubject;
  chapitre: ChapterId;
  serie: "C" | "D" | "CD";
  ordre: number;
  consignes?: string;
  consignes_ar?: string;
  duree: number;
  qualites: Qualite[];
  /** Vidéo d'essai, ouverte sans abonnement. Absent (ancien site) : ouverte. */
  gratuite: boolean;
};

export type ResumeVideo = Commun & { etapes: number; etapes_voix: number; octets: Partial<Record<Qualite, number>> };
export type Video = Commun & { etapes: Etape[] };

type Obj = Record<string, unknown>;
const isObj = (v: unknown): v is Obj => !!v && typeof v === "object" && !Array.isArray(v);
const str = (v: unknown, max = 200): string | null => (typeof v === "string" && v.trim() && v.length <= max ? v : null);
const num = (v: unknown): number | null => (typeof v === "number" && Number.isFinite(v) ? v : null);
const SHA = /^[0-9a-f]{64}$/;
const VERSION = /^[0-9a-f]{6,64}$/;
const ID = /^v[0-9a-f]{12}$/;
// Sans `URL` : celui de React Native ne connaît pas toutes les propriétés.
// Une adresse signée (vidéos payantes, valable quelques heures) porte une signature après « ? ».
const HTTPS = /^https:\/\/[a-z0-9.-]+\.[a-z]{2,}(?::\d+)?\/[^\s?#]*(\?[^\s#]*)?$/i;

function commun(v: Obj): Commun | null {
  const id = typeof v.id === "string" && ID.test(v.id) ? v.id : null;
  const version = str(v.version, 64);
  const titre = str(v.titre);
  const chapitre = CHAPTERS.find((c) => c.id === v.chapitre);
  const serie = v.serie === "C" || v.serie === "D" || v.serie === "CD" ? v.serie : null;
  const ordre = num(v.ordre);
  const duree = num(v.duree);
  const qualites = Array.isArray(v.qualites) ? QUALITES.filter((q) => (v.qualites as unknown[]).includes(q)) : [];
  if (!id || !version || !titre || !chapitre || chapitre.subject !== v.matiere || !serie || ordre === null || duree === null || duree <= 0 || !qualites.length) {
    return null;
  }
  const opt = (k: string, max: number) => (str(v[k], max) ? { [k]: v[k] as string } : {});
  return {
    id,
    version,
    titre,
    ...opt("titre_ar", 200),
    matiere: chapitre.subject,
    chapitre: chapitre.id,
    serie,
    ordre,
    ...opt("consignes", 2500),
    ...opt("consignes_ar", 2500),
    duree,
    qualites,
    gratuite: v.gratuite !== false,
  };
}

/** L'adresse d'un fichier : relative (servie par le site) → préfixée par `base` ; sinon https, et finissant par son sha256. */
function fichier(v: unknown, ext: "mp4" | "m4a", base: string): Fichier | null {
  if (!isObj(v)) return null;
  const sha256 = typeof v.sha256 === "string" && SHA.test(v.sha256) ? v.sha256 : null;
  const octets = num(v.octets);
  const u = typeof v.url === "string" ? v.url : "";
  // Le chemin (avant une éventuelle signature « ?… ») finit par l'empreinte du fichier.
  const [chemin, signature] = u.split("?", 2) as [string, string | undefined];
  if (!sha256 || octets === null || octets <= 0 || !chemin.endsWith(`/${sha256}.${ext}`)) return null;
  const local = chemin === `/api/videos/fichier/${sha256}.${ext}` && (signature === undefined || /^[\w=&.-]+$/.test(signature));
  const url = local ? `${base.replace(/\/+$/, "")}${u}` : HTTPS.test(u) ? u : null;
  return url ? { url, octets, sha256, ext } : null;
}

/** La liste du site, contrôlée. */
export function lireListe(data: unknown): ResumeVideo[] {
  if (!isObj(data) || !Array.isArray(data.videos)) return [];
  const out: ResumeVideo[] = [];
  for (const v of data.videos) {
    if (!isObj(v)) continue;
    const c = commun(v);
    const etapes = num(v.etapes);
    const etapes_voix = num(v.etapes_voix);
    if (!c || etapes === null || etapes < 1 || etapes_voix === null) continue;
    const octets: Partial<Record<Qualite, number>> = {};
    for (const q of c.qualites) {
      const o = isObj(v.octets) ? num(v.octets[q]) : null;
      if (o !== null) octets[q] = o;
    }
    out.push({ ...c, etapes, etapes_voix, octets });
  }
  return out;
}

/** Le détail d'une vidéo, contrôlé, avec les adresses complètes (`base` : adresse du site). */
export function lireVideo(data: unknown, base: string): Video | null {
  if (!isObj(data) || data.format !== "bacup-video-1" || !Array.isArray(data.etapes) || data.etapes.length === 0) return null;
  const c = commun(data);
  if (!c) return null;
  const etapes: Etape[] = [];
  for (const e of data.etapes) {
    if (!isObj(e) || !isObj(e.video)) return null;
    const numero = num(e.numero);
    const duree = num(e.duree);
    const vVersion = typeof e.video.version === "string" && VERSION.test(e.video.version) ? e.video.version : null;
    if (numero === null || duree === null || duree <= 0 || !vVersion) return null;
    const fichiers: Partial<Record<Qualite, Fichier>> = {};
    for (const q of c.qualites) {
      const f = fichier(isObj(e.video.fichiers) ? e.video.fichiers[q] : null, "mp4", base);
      if (!f) return null;
      fichiers[q] = f;
    }
    let voix: Etape["voix"] = null;
    if (e.voix !== null && e.voix !== undefined) {
      const f = fichier(e.voix, "m4a", base);
      const vv = isObj(e.voix) && typeof e.voix.version === "string" && VERSION.test(e.voix.version) ? e.voix.version : null;
      // Une voix illisible n'empêche pas de voir l'étape : elle se joue avec ses effets.
      if (f && vv) voix = { ...f, version: vv };
    }
    etapes.push({ numero, titre: str(e.titre) ?? `${etapes.length + 1}`, duree, video: { version: vVersion, fichiers }, voix });
  }
  return { ...c, etapes };
}

export function titreDe(v: Pick<Commun, "titre" | "titre_ar">, ar: boolean): string {
  return ar && v.titre_ar ? v.titre_ar : v.titre;
}

export function consignesDe(v: Pick<Commun, "consignes" | "consignes_ar">, ar: boolean): string | null {
  return (ar ? v.consignes_ar || v.consignes : v.consignes || v.consignes_ar) ?? null;
}

/** Les vidéos d'une série (C, D) : une vidéo « CD » va aux deux ; sans série connue, toutes. */
export function pourSerie<T extends Pick<Commun, "serie">>(videos: T[], filiere: "C" | "D" | null): T[] {
  return filiere ? videos.filter((v) => v.serie === "CD" || v.serie === filiere) : videos;
}

/** Les vidéos d'un chapitre, dans l'ordre choisi par l'admin. */
export function videosDuChapitre<T extends Pick<Commun, "chapitre" | "ordre" | "titre">>(videos: T[], chapitre: ChapterId): T[] {
  return videos.filter((v) => v.chapitre === chapitre).sort((a, b) => a.ordre - b.ordre || a.titre.localeCompare(b.titre, "fr"));
}

// ── Taille de la vidéo selon la connexion ──────────────────────────────────

/**
 * Débit mesuré (kbit/s) → taille. La vidéo doit se télécharger bien plus vite
 * qu'elle ne se regarde (≈ 70, 100 et 160 kbit/s en moyenne, voix comprise ≈ +50) :
 * 360p sans mesure, 480p dès 600 kbit/s, 720p dès 1 500.
 */
export function choisirQualite(dispo: readonly Qualite[], choix: ChoixQualite, debitKbps: number | null): Qualite {
  const ordre = QUALITES.filter((q) => dispo.includes(q));
  if (!ordre.length) return "360p";
  if (choix !== "auto") return ordre.includes(choix) ? choix : ordre[0];
  const voulu: Qualite = debitKbps === null ? "360p" : debitKbps >= 1500 ? "720p" : debitKbps >= 600 ? "480p" : "360p";
  const ok = ordre.filter((q) => QUALITES.indexOf(q) <= QUALITES.indexOf(voulu));
  return ok.length ? ok[ok.length - 1] : ordre[0];
}

/** Débit moyen glissant : la nouvelle mesure compte pour un tiers (une coupure ne fait pas tout basculer). */
export function nouveauDebit(avant: number | null, octets: number, ms: number): number | null {
  if (octets < 50_000 || ms < 200) return avant;
  const kbps = (octets * 8) / ms;
  return avant === null ? kbps : (2 * avant + kbps) / 3;
}

// ── Fichiers d'une vidéo ────────────────────────────────────────────────────

/** Les fichiers à avoir pour l'étape `i` à la taille `q` : la vidéo, puis la voix s'il y en a. */
export function fichiersEtape(v: Video, i: number, q: Qualite): Fichier[] {
  const e = v.etapes[i];
  if (!e) return [];
  const f = e.video.fichiers[q] ?? e.video.fichiers[v.qualites[0]];
  return [f, e.voix].filter((x): x is Fichier => !!x);
}

/**
 * Ordre de téléchargement : à partir de l'étape regardée, étape par étape
 * (vidéo puis voix), puis les étapes d'avant. Les fichiers déjà là sont sautés.
 * `garde` : une copie de la même étape dans une autre taille suffit.
 */
export function aTelecharger(v: Video, q: Qualite, depuis: number, presents: Set<string>): Fichier[] {
  const out: Fichier[] = [];
  const ordre = [...v.etapes.keys()].slice(depuis).concat([...v.etapes.keys()].slice(0, depuis));
  for (const i of ordre) {
    const e = v.etapes[i];
    const autreTaille = Object.values(e.video.fichiers).some((f) => f && presents.has(f.sha256));
    for (const f of fichiersEtape(v, i, q)) {
      if (presents.has(f.sha256)) continue;
      if (f.ext === "mp4" && autreTaille) continue;
      out.push(f);
    }
  }
  return out;
}

/** La vidéo de l'étape déjà sur le téléphone : la taille voulue d'abord, sinon une autre. */
export function videoLocale(e: Etape, q: Qualite, presents: Set<string>): Fichier | null {
  const voulue = e.video.fichiers[q];
  if (voulue && presents.has(voulue.sha256)) return voulue;
  for (const x of [...QUALITES].reverse()) {
    const f = e.video.fichiers[x];
    if (f && presents.has(f.sha256)) return f;
  }
  return null;
}

/** Une étape est prête quand sa vidéo et sa voix (s'il y en a) sont là. */
export function etapePrete(e: Etape, q: Qualite, presents: Set<string>): boolean {
  return !!videoLocale(e, q, presents) && (!e.voix || presents.has(e.voix.sha256));
}

/** Poids de toute la vidéo à une taille, voix comprises. */
export function poidsTotal(v: Video, q: Qualite): number {
  return v.etapes.reduce((s, e, i) => s + fichiersEtape(v, i, q).reduce((t, f) => t + f.octets, 0), 0);
}

/** Les empreintes encore utiles (vidéos gardées) : le reste du dossier peut partir. */
export function empreintesUtiles(videos: Video[]): Set<string> {
  const out = new Set<string>();
  for (const v of videos) {
    for (const e of v.etapes) {
      for (const f of Object.values(e.video.fichiers)) if (f) out.add(f.sha256);
      if (e.voix) out.add(e.voix.sha256);
    }
  }
  return out;
}

// ── Affichage ───────────────────────────────────────────────────────────────

export function mo(octets: number, ar = false): string {
  if (octets >= 1024 * 1024) {
    const n = (octets / 1024 / 1024).toFixed(1);
    return ar ? `${n} م.ب` : `${n.replace(".", ",")} Mo`;
  }
  const k = Math.max(1, Math.round(octets / 1024));
  return ar ? `${k} ك.ب` : `${k} Ko`;
}

export function dureeTexte(s: number, ar = false): string {
  const m = Math.floor(s / 60);
  const r = Math.round(s % 60);
  if (ar) return m ? `${m} د ${r} ث` : `${r} ث`;
  return m ? `${m} min ${String(r).padStart(2, "0")}` : `${r} s`;
}

/** « 1:05 » */
export function horloge(s: number): string {
  const t = Math.max(0, Math.floor(s));
  return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, "0")}`;
}
