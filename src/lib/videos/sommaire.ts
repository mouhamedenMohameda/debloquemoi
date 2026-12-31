/**
 * Vidéos de cours par notion, publiées depuis /admin/videos : la partie sans
 * disque ni réseau (contrôle du sommaire de l'outil vidéo, des champs de
 * l'admin, et forme de ce que l'appli lit).
 *
 * L'outil vidéo (video-bacup-v2, decoupage.py) publie chaque notion étape par
 * étape : pour chaque étape, une vidéo (image + effets sonores) en 360p, 480p
 * et 720p, et à part une piste voix (voix + effets) de la même durée. Son
 * sommaire.json (format « bacup-etapes-2 ») donne pour chaque fichier son
 * chemin, son poids et son sha256.
 *
 * Ici, chaque fichier est rangé sous son sha256 : un fichier qui ne change pas
 * d'une version à l'autre n'est ni renvoyé par l'admin ni retéléchargé par
 * l'élève. Remplacer la voix d'une étape = un seul petit fichier nouveau.
 *
 * Une voix n'est gardée que si elle a été calée sur l'image publiée
 * (voix.pour_video === video.version) : sinon l'étape se joue sans voix,
 * avec ses effets, jamais avec une voix décalée.
 *
 * Ce module n'importe que des voisins sans dépendance : les tests le chargent avec `node`.
 */
import { CHAPTERS, type ChapterId, type CourseSubject } from "../bibliotheque/openCourses";

// ── Limites ─────────────────────────────────────────────────────────────────

export const QUALITES = ["360p", "480p", "720p"] as const;
export type Qualite = (typeof QUALITES)[number];

/** Poids maximal d'un fichier d'étape (une étape de 720p pèse moins d'un Mo). */
export const MAX_OCTETS_FICHIER = 60 * 1024 * 1024;
export const MIN_OCTETS_FICHIER = 200;
export const MAX_ETAPES = 80;
/** Taille d'un morceau d'envoi : sous la limite d'un Mo des serveurs web courants (nginx). */
export const MORCEAU_OCTETS = 512 * 1024;
export const CONSIGNES_MAX = 2000;
const TITRE_MAX = 160;

export const SHA256 = /^[0-9a-f]{64}$/;
const VERSION = /^[0-9a-f]{6,64}$/;
export const ID_VIDEO = /^v[0-9a-f]{12}$/;
export const ID_ENVOI = /^[0-9a-f]{24}$/;

export type Extension = "mp4" | "m4a";
export const TYPE_MIME: Record<Extension, string> = { mp4: "video/mp4", m4a: "audio/mp4" };

// ── Types ───────────────────────────────────────────────────────────────────

/** Un fichier rangé sous son sha256 (fichiers/<sha256>.<ext>). */
export type RefFichier = { sha256: string; octets: number; ext: Extension };

export type EtapeVideo = {
  numero: number;
  id: string;
  titre: string;
  duree: number;
  video: { version: string; fichiers: Partial<Record<Qualite, RefFichier>> };
  /** null : pas encore de voix calée sur cette image ; l'élève voit la vidéo avec ses effets. */
  voix: { version: string; pour_video: string; fichier: RefFichier } | null;
};

/** Le sommaire de l'outil vidéo, contrôlé et réduit à ce qui sert. */
export type Sommaire = {
  slug: string;
  version: string;
  fps: number;
  duree: number;
  qualites: Qualite[];
  etapes: EtapeVideo[];
};

export type Etat = "brouillon" | "publie";
export type SerieVideo = "C" | "D" | "CD";

export type MetaVideo = {
  titre: string;
  titre_ar?: string;
  matiere: CourseSubject;
  chapitre: ChapterId;
  serie: SerieVideo;
  /** Place dans le chapitre (1 = en premier). */
  ordre: number;
  consignes?: string;
  consignes_ar?: string;
  /** Vidéo d'essai, gratuite même sans abonnement (voir videosGratuites). */
  essai?: boolean;
};

export type VideoEntree = MetaVideo & {
  id: string;
  etat: Etat;
  cree_le: string;
  modifie_le: string;
  publie_le?: string;
  sommaire: Sommaire;
};

/** Un fichier reçu : sur le disque du serveur (« local ») ou dans le stockage objet (« stockage »). */
export type FichierRange = RefFichier & { ou: "local" | "stockage"; recu_le: string };

export type Catalogue = { version: 1; videos: VideoEntree[]; fichiers: Record<string, FichierRange> };
export const CATALOGUE_VIDE: Catalogue = { version: 1, videos: [], fichiers: {} };

export type Resultat<T> = { ok: true; valeur: T } | { ok: false; erreurs: string[] };

// ── Outils ──────────────────────────────────────────────────────────────────

type Obj = Record<string, unknown>;
const isObj = (v: unknown): v is Obj => !!v && typeof v === "object" && !Array.isArray(v);
const texte = (v: unknown): string => (typeof v === "string" ? v.replace(/\s+/g, " ").trim() : "");
/** Garde les retours à la ligne (consignes sur plusieurs lignes). */
const texteLong = (v: unknown): string =>
  typeof v === "string"
    ? v
        .replace(/\r\n?/g, "\n")
        .split("\n")
        .map((l) => l.replace(/[ \t]+/g, " ").trim())
        .join("\n")
        .replace(/\n{3,}/g, "\n\n")
        .trim()
    : "";
const nombre = (v: unknown): number | null => {
  const n = typeof v === "number" ? v : typeof v === "string" && v.trim() ? Number(v) : NaN;
  return Number.isFinite(n) ? n : null;
};

// ── Sommaire de l'outil vidéo ───────────────────────────────────────────────

/** « video/360p/03_oscillo_6016af6b0642.mp4 » ou « voix/03_oscillo_9c1e2a77b3d0.m4a ». */
const CHEMIN = /^(?:video\/(360p|480p|720p)\/[\w.-]+\.mp4|voix\/[\w.-]+\.m4a)$/;

function refFichier(v: unknown, attendu: Extension, ou: string, erreurs: string[]): RefFichier | null {
  if (!isObj(v)) {
    erreurs.push(`${ou} : fichier absent du sommaire.`);
    return null;
  }
  const chemin = typeof v.chemin === "string" ? v.chemin : "";
  const sha256 = typeof v.sha256 === "string" ? v.sha256.toLowerCase() : "";
  const octets = nombre(v.octets);
  const okChemin = CHEMIN.test(chemin) && chemin.endsWith(`.${attendu}`);
  if (!okChemin) erreurs.push(`${ou} : chemin inattendu (${chemin || "vide"}).`);
  if (!SHA256.test(sha256)) erreurs.push(`${ou} : empreinte sha256 manquante.`);
  if (octets === null || !Number.isInteger(octets) || octets < MIN_OCTETS_FICHIER || octets > MAX_OCTETS_FICHIER) {
    erreurs.push(`${ou} : poids impossible.`);
  }
  if (!okChemin || !SHA256.test(sha256) || octets === null) return null;
  return { sha256, octets, ext: attendu };
}

/** Le chemin d'un fichier dans le dossier publication/ de l'outil, pour l'admin qui choisit ce dossier. */
export function cheminsDuSommaire(brut: unknown): { chemin: string; sha256: string; octets: number }[] {
  const out: { chemin: string; sha256: string; octets: number }[] = [];
  if (!isObj(brut) || !Array.isArray(brut.etapes)) return out;
  for (const e of brut.etapes) {
    if (!isObj(e)) continue;
    const fichiers = isObj(e.video) && isObj(e.video.fichiers) ? Object.values(e.video.fichiers) : [];
    const voix = isObj(e.voix) && isObj(e.voix.fichier) ? [e.voix.fichier] : [];
    for (const f of [...fichiers, ...voix]) {
      if (isObj(f) && typeof f.chemin === "string" && typeof f.sha256 === "string" && typeof f.octets === "number") {
        out.push({ chemin: f.chemin, sha256: f.sha256.toLowerCase(), octets: f.octets });
      }
    }
  }
  return out;
}

/**
 * Contrôle le sommaire.json de l'outil vidéo. `qualites` : les tailles
 * envoyées (toutes celles du sommaire si absent) ; chaque étape doit les avoir.
 */
export function lireSommaire(brut: unknown, qualites?: readonly string[]): Resultat<Sommaire> {
  const erreurs: string[] = [];
  if (!isObj(brut)) return { ok: false, erreurs: ["Ce n'est pas un sommaire.json de l'outil vidéo."] };
  if (brut.format !== "bacup-etapes-2") {
    return { ok: false, erreurs: [`Format de sommaire inconnu (${String(brut.format ?? "absent")}) : attendu « bacup-etapes-2 ».`] };
  }
  const slug = texte(brut.slug).slice(0, 80);
  const version = typeof brut.version === "string" && VERSION.test(brut.version) ? brut.version : "";
  if (!version) erreurs.push("Version du sommaire manquante.");
  const fps = nombre(brut.fps) ?? 30;
  const etapesBrutes = Array.isArray(brut.etapes) ? brut.etapes : [];
  if (etapesBrutes.length === 0) erreurs.push("Le sommaire n'a aucune étape.");
  if (etapesBrutes.length > MAX_ETAPES) erreurs.push(`Plus de ${MAX_ETAPES} étapes : découpe la notion.`);

  const dispo = QUALITES.filter((q) =>
    etapesBrutes.length > 0 && etapesBrutes.every((e) => isObj(e) && isObj(e.video) && isObj(e.video.fichiers) && isObj(e.video.fichiers[q])),
  );
  const voulues = (qualites ?? dispo).filter((q): q is Qualite => (QUALITES as readonly string[]).includes(q));
  const retenues = QUALITES.filter((q) => voulues.includes(q));
  if (retenues.length === 0) erreurs.push("Aucune taille de vidéo (360p, 480p, 720p) présente pour toutes les étapes.");

  const etapes: EtapeVideo[] = [];
  const numeros = new Set<number>();
  for (const [i, e] of etapesBrutes.entries()) {
    const ou = `Étape ${i + 1}`;
    if (!isObj(e)) {
      erreurs.push(`${ou} : illisible.`);
      continue;
    }
    if (e.publiee === false) erreurs.push(`${ou} : pas encore publiée par l'outil (relance decoupage.py).`);
    const numero = nombre(e.numero);
    if (numero === null || !Number.isInteger(numero) || numero < 1 || numeros.has(numero)) erreurs.push(`${ou} : numéro manquant ou en double.`);
    else numeros.add(numero);
    // Durée exacte, à l'image près, quand le sommaire donne le nombre d'images.
    const images = nombre(e.images);
    const duree = images !== null && Number.isInteger(images) && images > 0 && fps > 0 ? images / fps : nombre(e.duree);
    if (duree === null || duree <= 0 || duree > 3600) erreurs.push(`${ou} : durée impossible.`);
    const v = isObj(e.video) ? e.video : null;
    const vVersion = v && typeof v.version === "string" && VERSION.test(v.version) ? v.version : "";
    if (!vVersion) erreurs.push(`${ou} : version de l'image manquante.`);
    const fichiers: Partial<Record<Qualite, RefFichier>> = {};
    for (const q of retenues) {
      const f = refFichier(v && isObj(v.fichiers) ? v.fichiers[q] : null, "mp4", `${ou} (${q})`, erreurs);
      if (f) fichiers[q] = f;
    }
    let voix: EtapeVideo["voix"] = null;
    if (isObj(e.voix) && e.voix.pour_video === vVersion && vVersion) {
      const vx = e.voix;
      const f = refFichier(vx.fichier, "m4a", `${ou} (voix)`, erreurs);
      const vv = typeof vx.version === "string" && VERSION.test(vx.version) ? vx.version : "";
      if (!vv) erreurs.push(`${ou} : version de la voix manquante.`);
      if (f && vv) voix = { version: vv, pour_video: vVersion, fichier: f };
    }
    etapes.push({
      numero: numero ?? i + 1,
      id: texte(e.id).slice(0, 60) || `etape${i + 1}`,
      titre: texte(e.titre).slice(0, TITRE_MAX) || `Étape ${i + 1}`,
      duree: Math.round((duree ?? 0) * 10000) / 10000,
      video: { version: vVersion, fichiers },
      voix,
    });
  }
  if (erreurs.length) return { ok: false, erreurs: [...new Set(erreurs)].slice(0, 30) };
  etapes.sort((a, b) => a.numero - b.numero);
  const total = nombre(brut.duree_totale);
  const somme = etapes.reduce((s, e) => s + e.duree, 0);
  const duree = Math.round((total !== null && Math.abs(total - somme) < 1 ? total : somme) * 1000) / 1000;
  return { ok: true, valeur: { slug, version, fps, duree, qualites: retenues, etapes } };
}

/** Tous les fichiers d'un sommaire, sans doublon. */
export function fichiersDuSommaire(s: Sommaire): RefFichier[] {
  const vus = new Map<string, RefFichier>();
  for (const e of s.etapes) {
    for (const f of Object.values(e.video.fichiers)) if (f) vus.set(f.sha256, f);
    if (e.voix) vus.set(e.voix.fichier.sha256, e.voix.fichier);
  }
  return [...vus.values()];
}

/** Ce que l'admin voit d'une nouvelle version : étapes dont l'image ou la voix change. */
export function differences(avant: Sommaire | null, apres: Sommaire): { image: number[]; voix: number[] } {
  const image: number[] = [];
  const voix: number[] = [];
  for (const e of apres.etapes) {
    const a = avant?.etapes.find((x) => x.numero === e.numero);
    if (!a || a.video.version !== e.video.version) image.push(e.numero);
    if ((a?.voix?.fichier.sha256 ?? null) !== (e.voix?.fichier.sha256 ?? null)) voix.push(e.numero);
  }
  return { image, voix };
}

// ── Champs de l'admin ───────────────────────────────────────────────────────

export function lireMeta(input: unknown): Resultat<MetaVideo> {
  const o = isObj(input) ? input : {};
  const erreurs: string[] = [];
  const titre = texte(o.titre);
  if (titre.length < 3) erreurs.push("Le titre de la notion est trop court.");
  if (titre.length > TITRE_MAX) erreurs.push(`Le titre dépasse ${TITRE_MAX} caractères.`);
  const titre_ar = texte(o.titre_ar);
  if (titre_ar.length > TITRE_MAX) erreurs.push(`Le titre en arabe dépasse ${TITRE_MAX} caractères.`);
  const matiere = o.matiere as CourseSubject;
  const chapitre = CHAPTERS.find((c) => c.id === o.chapitre);
  if (!chapitre) erreurs.push("Choisis un chapitre.");
  else if (chapitre.subject !== matiere) erreurs.push("Ce chapitre n'est pas de cette matière.");
  const serie = o.serie as SerieVideo;
  if (serie !== "C" && serie !== "D" && serie !== "CD") erreurs.push("Choisis la série : C, D ou les deux.");
  const ordre = nombre(o.ordre) ?? 1;
  if (!Number.isInteger(ordre) || ordre < 1 || ordre > 999) erreurs.push("Place dans le chapitre : un nombre entre 1 et 999.");
  const consignes = texteLong(o.consignes);
  const consignes_ar = texteLong(o.consignes_ar);
  if (consignes.length > CONSIGNES_MAX || consignes_ar.length > CONSIGNES_MAX) erreurs.push(`Consignes : ${CONSIGNES_MAX} caractères au plus.`);
  if (erreurs.length) return { ok: false, erreurs };
  return {
    ok: true,
    valeur: {
      titre,
      ...(titre_ar ? { titre_ar } : {}),
      matiere,
      chapitre: chapitre!.id,
      serie,
      ordre,
      ...(consignes ? { consignes } : {}),
      ...(consignes_ar ? { consignes_ar } : {}),
      // Absent : la modification garde le choix déjà fait (envoi d'un dossier sans la case).
      ...(o.essai === true || o.essai === false ? { essai: o.essai } : {}),
    },
  };
}

// ── Ce que lit l'appli ──────────────────────────────────────────────────────

/** Où l'élève télécharge un fichier : adresse complète (stockage objet) ou relative (servie par le site). */
export type Adresses = (f: RefFichier) => string;

export function adresseLocale(f: RefFichier): string {
  return `/api/videos/fichier/${f.sha256}.${f.ext}`;
}

/** Empreinte courte et stable (FNV-1a sur 2 × 32 bits) : version de ce que voit l'élève. */
function empreinte(s: string): string {
  let a = 0x811c9dc5;
  let b = 0x01000193;
  for (let i = 0; i < s.length; i++) {
    a = Math.imul(a ^ s.charCodeAt(i), 0x01000193) >>> 0;
    b = Math.imul(b ^ s.charCodeAt(s.length - 1 - i), 0x01000193) >>> 0;
  }
  return a.toString(16).padStart(8, "0") + b.toString(16).padStart(8, "0");
}

export type FichierEleve = { url: string; octets: number; sha256: string };
export type EtapeEleve = {
  numero: number;
  titre: string;
  duree: number;
  video: { version: string; fichiers: Partial<Record<Qualite, FichierEleve>> };
  voix: { version: string; url: string; octets: number; sha256: string } | null;
};
export type VideoEleve = {
  format: "bacup-video-1";
  id: string;
  version: string;
  titre: string;
  titre_ar?: string;
  matiere: CourseSubject;
  chapitre: ChapterId;
  serie: SerieVideo;
  ordre: number;
  consignes?: string;
  consignes_ar?: string;
  duree: number;
  qualites: Qualite[];
  etapes: EtapeEleve[];
};

export type ResumeVideo = Omit<VideoEleve, "format" | "etapes"> & {
  etapes: number;
  etapes_voix: number;
  /** Poids total par taille, voix comprises. */
  octets: Partial<Record<Qualite, number>>;
  modifie_le: string;
};

export function metaVideo(v: MetaVideo): MetaVideo {
  return {
    titre: v.titre,
    ...(v.titre_ar ? { titre_ar: v.titre_ar } : {}),
    matiere: v.matiere,
    chapitre: v.chapitre,
    serie: v.serie,
    ordre: v.ordre,
    ...(v.consignes ? { consignes: v.consignes } : {}),
    ...(v.consignes_ar ? { consignes_ar: v.consignes_ar } : {}),
    ...(v.essai !== undefined ? { essai: v.essai } : {}),
  };
}

export function videoEleve(v: VideoEntree, adresses: Adresses): VideoEleve {
  const f = (x: RefFichier): FichierEleve => ({ url: adresses(x), octets: x.octets, sha256: x.sha256 });
  const etapes: EtapeEleve[] = v.sommaire.etapes.map((e) => ({
    numero: e.numero,
    titre: e.titre,
    duree: e.duree,
    video: {
      version: e.video.version,
      fichiers: Object.fromEntries(Object.entries(e.video.fichiers).map(([q, x]) => [q, f(x!)])),
    },
    voix: e.voix ? { version: e.voix.version, ...f(e.voix.fichier) } : null,
  }));
  // La case « vidéo d'essai » ne change pas ce que l'élève télécharge : hors de la version.
  const { essai: _essai, ...m } = metaVideo(v);
  void _essai;
  const version = empreinte(JSON.stringify({ m, etapes }));
  return { format: "bacup-video-1", id: v.id, version, ...m, duree: v.sommaire.duree, qualites: v.sommaire.qualites, etapes };
}

export function resumeVideo(v: VideoEntree, adresses: Adresses): ResumeVideo {
  const { format: _f, etapes, ...reste } = videoEleve(v, adresses);
  void _f;
  const octets: Partial<Record<Qualite, number>> = {};
  for (const q of v.sommaire.qualites) {
    octets[q] = etapes.reduce((s, e) => s + (e.video.fichiers[q]?.octets ?? 0) + (e.voix?.octets ?? 0), 0);
  }
  return { ...reste, etapes: etapes.length, etapes_voix: etapes.filter((e) => e.voix).length, octets, modifie_le: v.modifie_le };
}

/** Les vidéos publiées, rangées par matière, chapitre puis place. */
export function videosPubliees(videos: VideoEntree[]): VideoEntree[] {
  const rang = (c: ChapterId) => CHAPTERS.findIndex((x) => x.id === c);
  return videos
    .filter((v) => v.etat === "publie")
    .sort((a, b) => rang(a.chapitre) - rang(b.chapitre) || a.ordre - b.ordre || a.titre.localeCompare(b.titre, "fr"));
}


/**
 * Vidéos gratuites (essai), même sans abonnement. Dans un chapitre où l'admin
 * a coché au moins une vidéo d'essai : celles-là. Sinon : la première vidéo
 * publiée du chapitre pour la série C et la première pour la série D (une
 * seule si c'est la même, série « C et D »).
 */
export function videosGratuites(videos: VideoEntree[]): Set<string> {
  const publiees = videosPubliees(videos);
  const out = new Set<string>();
  const chapitres = [...new Set(publiees.map((v) => v.chapitre))];
  for (const ch of chapitres) {
    const duChapitre = publiees.filter((v) => v.chapitre === ch);
    const cochees = duChapitre.filter((v) => v.essai === true);
    if (cochees.length) {
      for (const v of cochees) out.add(v.id);
      continue;
    }
    for (const serie of ["C", "D"] as const) {
      const premiere = duChapitre.find((v) => v.serie === serie || v.serie === "CD");
      if (premiere) out.add(premiere.id);
    }
  }
  return out;
}
