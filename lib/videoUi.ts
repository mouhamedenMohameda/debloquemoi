/**
 * Calculs de l'affichage des vidéos (sans React, testés par lib/videoUi.test.ts) :
 * la frise des étapes du lecteur, l'avance dans la vidéo, les sauts de ±10 s,
 * le plein écran couché et la série d'un chapitre (où reprendre, la suivante).
 */
import type { ChapterId } from "./openCourses";

// ── Frise des étapes ────────────────────────────────────────────────────────

/** La part de chaque étape dans la frise (somme = 1), et son début. */
export function frise(durees: number[]): { debut: number; part: number }[] {
  const total = durees.reduce((s, d) => s + Math.max(0, d), 0);
  let debut = 0;
  return durees.map((d) => {
    const part = total > 0 ? Math.max(0, d) / total : 1 / Math.max(1, durees.length);
    const out = { debut, part };
    debut += part;
    return out;
  });
}

/** Secondes écoulées depuis le début de la vidéo. */
export function ecoule(durees: number[], etape: number, t: number): number {
  let s = 0;
  for (let k = 0; k < Math.min(etape, durees.length); k++) s += Math.max(0, durees[k]);
  const d = durees[etape] ?? 0;
  return s + Math.min(Math.max(0, t), d);
}

export function dureeTotale(durees: number[]): number {
  return durees.reduce((s, d) => s + Math.max(0, d), 0);
}

/** L'avance dans la vidéo, de 0 à 1. */
export function avance(durees: number[], etape: number, t: number): number {
  const total = dureeTotale(durees);
  return total > 0 ? Math.min(1, ecoule(durees, etape, t) / total) : 0;
}

/** Une position (secondes depuis le début) → étape et temps dans l'étape. */
export function positionA(durees: number[], secondes: number): { etape: number; t: number } {
  if (!durees.length) return { etape: 0, t: 0 };
  let reste = Math.max(0, secondes);
  for (let k = 0; k < durees.length; k++) {
    const d = Math.max(0, durees[k]);
    if (reste < d || k === durees.length - 1) return { etape: k, t: Math.min(reste, Math.max(0, d - 0.25)) };
    reste -= d;
  }
  return { etape: durees.length - 1, t: 0 };
}

/** Saut de `delta` secondes (±10), d'une étape à l'autre si besoin. */
export function sauter(durees: number[], etape: number, t: number, delta: number): { etape: number; t: number } {
  return positionA(durees, ecoule(durees, etape, t) + delta);
}

/** Un toucher sur le segment `etape` de la frise, à `x` sur `largeur` → le temps dans l'étape. */
export function toucherSegment(durees: number[], etape: number, x: number, largeur: number): { etape: number; t: number } {
  const d = Math.max(0, durees[etape] ?? 0);
  const f = largeur > 0 ? Math.min(1, Math.max(0, x / largeur)) : 0;
  return { etape, t: Math.min(f * d, Math.max(0, d - 0.25)) };
}

/** Remplissage du segment `k` quand on regarde l'étape `etape` au temps `t` (0 à 1). */
export function remplissage(durees: number[], k: number, etape: number, t: number): number {
  if (k < etape) return 1;
  if (k > etape) return 0;
  const d = durees[k] ?? 0;
  return d > 0 ? Math.min(1, Math.max(0, t / d)) : 0;
}

/** « 1:05 », « 1:02:09 » au-delà d'une heure. */
export function chrono(s: number): string {
  const x = Math.max(0, Math.floor(s));
  const h = Math.floor(x / 3600);
  const m = Math.floor((x % 3600) / 60);
  const r = String(x % 60).padStart(2, "0");
  return h ? `${h}:${String(m).padStart(2, "0")}:${r}` : `${m}:${r}`;
}

/** Durée courte d'une série : « 6 min », « 1 h 04 », « 45 s ». */
export function dureeCourte(s: number, ar = false): string {
  const m = Math.round(s / 60);
  if (s < 60) return ar ? `${Math.round(s)} ث` : `${Math.round(s)} s`;
  if (m < 60) return ar ? `${m} د` : `${m} min`;
  const h = Math.floor(m / 60);
  const r = m % 60;
  return ar ? `${h} س ${r} د` : `${h} h ${String(r).padStart(2, "0")}`;
}

// ── Plein écran couché ───────────────────────────────────────────────────────

/**
 * L'appli installée reste en portrait (app.json : "orientation": "portrait") :
 * le plein écran couche la vidéo en la tournant d'un quart de tour, sans
 * module natif (livrable par une mise à jour EAS).
 * 90 : le haut du téléphone part à gauche (téléphone tourné vers la gauche) ;
 * -90 : vers la droite.
 */
export type Rotation = 90 | -90;

export function lireRotation(v: unknown): Rotation {
  return v === "-90" || v === -90 ? -90 : 90;
}

/** Cadre couché (largeur = hauteur de l'écran), centré puis tourné. */
export function cadreCouche(largeur: number, hauteur: number, r: Rotation) {
  return {
    position: "absolute" as const,
    width: hauteur,
    height: largeur,
    left: (largeur - hauteur) / 2,
    top: (hauteur - largeur) / 2,
    transform: [{ rotate: `${r}deg` }],
  };
}

/**
 * Marges du cadre couché : l'encoche (en haut du téléphone) et la barre
 * d'accueil (en bas) tombent sur les côtés de l'image.
 */
export function margesCouche(insets: { top: number; bottom: number; left: number; right: number }, r: Rotation) {
  const encoche = Math.max(insets.top, 12);
  const accueil = Math.max(insets.bottom, 12);
  return r === 90
    ? { gauche: encoche, droite: accueil, haut: Math.max(insets.right, 12), bas: Math.max(insets.left, 12) }
    : { gauche: accueil, droite: encoche, haut: Math.max(insets.left, 12), bas: Math.max(insets.right, 12) };
}

// ── Où l'élève en est ─────────────────────────────────────────────────────────

export type Suivi = { etape: number; t: number; avance?: number; vue?: boolean };

export function lireSuivi(v: unknown): Suivi | null {
  if (!v || typeof v !== "object") return null;
  const o = v as Record<string, unknown>;
  if (typeof o.etape !== "number" || typeof o.t !== "number") return null;
  const out: Suivi = { etape: o.etape, t: o.t };
  if (typeof o.avance === "number" && Number.isFinite(o.avance)) out.avance = Math.min(1, Math.max(0, o.avance));
  if (o.vue === true) out.vue = true;
  return out;
}

/** L'état d'une vidéo dans la liste. */
export type EtatSerie = "nouvelle" | "commencee" | "vue";

export function etatDe(s: Suivi | null | undefined): EtatSerie {
  if (s?.vue) return "vue";
  if (s && ((s.avance ?? 0) > 0.01 || s.etape > 0 || s.t > 3)) return "commencee";
  return "nouvelle";
}

type Rangee = { id: string; chapitre: ChapterId; ordre: number; titre: string; duree: number };

/** La série d'un chapitre, dans l'ordre de l'admin. */
export function serie<T extends Rangee>(videos: T[], chapitre: ChapterId): T[] {
  return videos.filter((v) => v.chapitre === chapitre).sort((a, b) => a.ordre - b.ordre || a.titre.localeCompare(b.titre, "fr"));
}

/** Où reprendre une série : la vidéo commencée la plus avancée dans l'ordre, sinon la première pas encore vue. */
export function aReprendre<T extends Rangee>(videos: T[], suivis: Record<string, Suivi | null | undefined>): { video: T; etat: EtatSerie } | null {
  if (!videos.length) return null;
  const commencees = videos.filter((v) => etatDe(suivis[v.id]) === "commencee");
  if (commencees.length) return { video: commencees[commencees.length - 1], etat: "commencee" };
  const vues = videos.map((v) => etatDe(suivis[v.id]) === "vue");
  const derniereVue = vues.lastIndexOf(true);
  const apres = videos.slice(derniereVue + 1).find((v) => etatDe(suivis[v.id]) === "nouvelle");
  const v = apres ?? videos.find((x) => etatDe(suivis[x.id]) === "nouvelle");
  if (v) return { video: v, etat: "nouvelle" };
  return { video: videos[0], etat: "vue" };
}

/** Combien de vidéos d'une série sont vues. */
export function nombreVues(videos: { id: string }[], suivis: Record<string, Suivi | null | undefined>): number {
  return videos.filter((v) => etatDe(suivis[v.id]) === "vue").length;
}

/** L'avance dans toute la série (0 à 1), chaque vidéo comptée selon sa durée. */
export function avanceSerie(videos: { id: string; duree: number }[], suivis: Record<string, Suivi | null | undefined>): number {
  const total = videos.reduce((s, v) => s + Math.max(0, v.duree), 0);
  if (total <= 0) return 0;
  const vu = videos.reduce((s, v) => {
    const x = suivis[v.id];
    const f = etatDe(x) === "vue" ? 1 : etatDe(x) === "commencee" ? Math.min(1, Math.max(0, x?.avance ?? 0)) : 0;
    return s + f * Math.max(0, v.duree);
  }, 0);
  return Math.min(1, vu / total);
}

/** La place d'une vidéo dans sa série, et la suivante. */
export function placeDansSerie<T extends Rangee>(videos: T[], id: string): { rang: number; total: number; suivante: T | null } | null {
  const v = videos.find((x) => x.id === id);
  if (!v) return null;
  const s = serie(videos, v.chapitre);
  const i = s.findIndex((x) => x.id === id);
  return { rang: i + 1, total: s.length, suivante: s[i + 1] ?? null };
}

/** Une série longue se montre en entier sur demande : les `n` premières, en gardant la vidéo à reprendre visible. */
export function visibles<T extends { id: string }>(videos: T[], n: number, tout: boolean, garder?: string | null): T[] {
  if (tout || videos.length <= n + 1) return videos;
  const debut = videos.slice(0, n);
  if (!garder || debut.some((v) => v.id === garder)) return debut;
  const g = videos.find((v) => v.id === garder);
  return g ? [...debut.slice(0, n - 1), g] : debut;
}

/** Numéro sur deux chiffres : « 01 », « 12 ». */
export function numero(n: number): string {
  return String(n).padStart(2, "0");
}
