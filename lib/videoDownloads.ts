/**
 * Téléchargement des vidéos par notion, étape par étape (sans React, testé par
 * lib/videos.test.ts avec un faux disque).
 *
 *   - un fichier à la fois, dans l'ordre où l'élève va regarder : l'étape en
 *     cours d'abord, la suivante ensuite ; il peut commencer dès la première ;
 *   - coupure : le fichier reprend là où il s'était arrêté (données de reprise
 *     d'expo-file-system, gardées même après fermeture de l'appli), puis on
 *     réessaie de plus en plus tard ; rien n'est perdu de ce qui est fini ;
 *   - chaque fichier fini est vérifié avec son sha256 avant d'être gardé : un
 *     fichier abîmé n'est jamais lu, il se retélécharge ;
 *   - les fichiers sont rangés par empreinte (f/<sha256>.mp4) : une nouvelle
 *     version de la vidéo ne retélécharge que ce qui a changé.
 *
 * Rangés dans le dossier « documents » de l'appli : le système ne les efface
 * pas pour faire de la place, et l'élève les retire lui-même.
 */
import { lireSuivi, type Suivi } from "./videoUi";
import { base64Octets, sha256Hex } from "./sha256";
import { empreintesUtiles, nouveauDebit, type Fichier, type Video } from "./videos";

/** Ce qu'il faut du système de fichiers (expo-file-system/legacy). */
export type VideoFs = {
  /** Dossier des vidéos, finissant par « / » ; les fichiers sont dans dir + "f/". */
  dir: string;
  mkdir(uri: string): Promise<void>;
  taille(uri: string): Promise<number | null>;
  lister(uri: string): Promise<string[]>;
  /** Télécharge `url` vers `vers`. `reprise` : données d'un téléchargement coupé. Lève ErreurReseau en cas de coupure. */
  telecharger(url: string, vers: string, progres: (fait: number, total: number) => void, reprise: string | null): Promise<number>;
  lireBase64(uri: string): Promise<string>;
  ecrire(uri: string, texte: string): Promise<void>;
  deplacer(de: string, vers: string): Promise<void>;
  supprimer(uri: string): Promise<void>;
};

/** Ce qu'il faut garder entre deux ouvertures de l'appli (AsyncStorage). */
export type MiniStore = {
  getItem(key: string): Promise<string | null>;
  setItem(key: string, value: string): Promise<unknown>;
  removeItem(key: string): Promise<unknown>;
};

/** Le site refuse le fichier (401, 403) : inutile de réessayer. */
export class ErreurRefus extends Error {}

export class ErreurReseau extends Error {
  readonly reprise: string | null;
  constructor(message: string, reprise: string | null = null) {
    super(message);
    this.reprise = reprise;
  }
}

export type EtatTelechargement = {
  /** Empreintes des fichiers déjà sur le téléphone, vérifiés. */
  presents: Set<string>;
  /** Le fichier en cours : octets reçus et total. */
  enCours: { sha256: string; fait: number; total: number } | null;
  /** Fichiers encore à télécharger dans la file. */
  restants: number;
  /** Plus de réseau après plusieurs essais : la file attend que l'élève réessaie. */
  bloque: boolean;
  debitKbps: number | null;
  /** Fichiers que le site refuse (vidéo réservée aux abonnés) : l'écran montre le cadenas au lieu de réessayer. */
  refuses: Set<string>;
};

const CLE = "bacup.videos.v1";
const CLE_DEBIT = `${CLE}:debit`;
const CLE_REPRISE = `${CLE}:reprise:`;
const CLE_FICHIERS = `${CLE}:fichiers:`;
const CLE_DETAIL = `${CLE}:detail:`;
const CLE_POSITION = `${CLE}:position:`;
const CLE_GARDEES = `${CLE}:gardees`;
export const CLE_QUALITE = `${CLE}:qualite`;
/** Sens du plein écran couché (lib/videoUi.ts : Rotation). */
export const CLE_ROTATION = `${CLE}:rotation`;

/** Attentes entre deux essais après une coupure. */
export const ATTENTES_MS = [1_000, 3_000, 8_000, 20_000];

const nomFichier = (f: Pick<Fichier, "sha256" | "ext">) => `${f.sha256}.${f.ext}`;

export function creerTelechargements(opts: {
  fs: VideoFs;
  store: MiniStore;
  now?: () => number;
  attendre?: (ms: number) => Promise<void>;
}) {
  const { fs, store, now = Date.now } = opts;
  const attendre = opts.attendre ?? ((ms: number) => new Promise<void>((r) => setTimeout(r, ms)));
  const dossier = `${fs.dir}f/`;
  const etat: EtatTelechargement = { presents: new Set(), enCours: null, restants: 0, bloque: false, debitKbps: null, refuses: new Set() };
  const abonnes = new Set<(e: EtatTelechargement) => void>();
  let file: Fichier[] = [];
  let actif: Promise<void> | null = null;
  let pret: Promise<void> | null = null;

  const notifier = () => {
    etat.restants = file.length;
    const copie = { ...etat, presents: new Set(etat.presents) };
    for (const a of abonnes) a(copie);
  };

  /** Lit le dossier une fois : les fichiers finis ont leur nom définitif, les autres finissent par « .part ». */
  function init(): Promise<void> {
    pret ??= (async () => {
      await fs.mkdir(dossier).catch(() => undefined);
      for (const n of await fs.lister(dossier).catch(() => [] as string[])) {
        const m = /^([0-9a-f]{64})\.(mp4|m4a)$/.exec(n);
        if (m) etat.presents.add(m[1]);
      }
      const d = Number(await store.getItem(CLE_DEBIT).catch(() => null));
      etat.debitKbps = Number.isFinite(d) && d > 0 ? d : null;
      notifier();
    })();
    return pret;
  }

  async function un(f: Fichier): Promise<void> {
    const final = dossier + nomFichier(f);
    const part = `${final}.part`;
    const cleReprise = CLE_REPRISE + f.sha256;
    let reprise = await store.getItem(cleReprise).catch(() => null);
    const debut = now();
    let recu = 0;
    etat.enCours = { sha256: f.sha256, fait: 0, total: f.octets };
    notifier();
    for (let essai = 0; ; essai++) {
      try {
        const status = await fs.telecharger(f.url, part, (fait, total) => {
          recu = fait;
          etat.enCours = { sha256: f.sha256, fait, total: total > 0 ? total : f.octets };
          notifier();
        }, reprise);
        if (status === 401 || status === 403) throw new ErreurRefus(`HTTP ${status}`);
        if (status !== 200 && status !== 206) throw new Error(`HTTP ${status}`);
        break;
      } catch (e) {
        if (e instanceof ErreurReseau) {
          reprise = e.reprise;
          if (reprise) await store.setItem(cleReprise, reprise).catch(() => undefined);
          if (essai >= ATTENTES_MS.length) throw e;
          await attendre(ATTENTES_MS[essai]);
          continue;
        }
        // Réponse inattendue du serveur, ou reprise refusée : on recommence ce fichier depuis le début, une fois.
        await fs.supprimer(part).catch(() => undefined);
        await store.removeItem(cleReprise).catch(() => undefined);
        if (e instanceof ErreurRefus || reprise === null || essai > 0) throw e;
        reprise = null;
      }
    }
    await store.removeItem(cleReprise).catch(() => undefined);
    const taille = await fs.taille(part);
    const bon = taille === f.octets && sha256Hex(base64Octets(await fs.lireBase64(part))) === f.sha256;
    if (!bon) {
      await fs.supprimer(part).catch(() => undefined);
      throw new Error("Fichier abîmé : il sera retéléchargé.");
    }
    await fs.supprimer(final).catch(() => undefined);
    await fs.deplacer(part, final);
    etat.presents.add(f.sha256);
    etat.debitKbps = nouveauDebit(etat.debitKbps, recu || f.octets, now() - debut);
    if (etat.debitKbps !== null) await store.setItem(CLE_DEBIT, String(Math.round(etat.debitKbps))).catch(() => undefined);
  }

  async function boucle(): Promise<void> {
    while (file.length) {
      const f = file[0];
      try {
        if (!etat.presents.has(f.sha256)) await un(f);
        file.shift();
        etat.bloque = false;
      } catch (e) {
        etat.enCours = null;
        if (e instanceof ErreurReseau) {
          // Plus de réseau : la file attend (réessayer, ou l'écran qui revient).
          etat.bloque = true;
          notifier();
          return;
        }
        if (e instanceof ErreurRefus) {
          // Vidéo réservée aux abonnés : la file s'arrête (les autres fichiers seraient refusés aussi).
          etat.refuses.add(f.sha256);
          file = [];
          notifier();
          return;
        }
        // Fichier refusé ou abîmé deux fois : on passe au suivant, il sera redemandé plus tard.
        file.shift();
      }
      etat.enCours = null;
      notifier();
    }
  }

  function lancer() {
    if (actif) return;
    actif = boucle().finally(() => {
      actif = null;
      if (file.length && !etat.bloque) lancer();
    });
  }

  return {
    init,
    etat: () => ({ ...etat, presents: new Set(etat.presents), refuses: new Set(etat.refuses) }),
    abonner(fn: (e: EtatTelechargement) => void): () => void {
      abonnes.add(fn);
      return () => abonnes.delete(fn);
    },
    /** Met ces fichiers en tête de la file (dans cet ordre) et lance les téléchargements. */
    async demander(fichiers: Fichier[]): Promise<void> {
      await init();
      // Redemandés (abonnement pris entre-temps…) : on réessaie.
      for (const f of fichiers) etat.refuses.delete(f.sha256);
      const voulus = fichiers.filter((f) => !etat.presents.has(f.sha256));
      const enTete = new Set(voulus.map((f) => f.sha256));
      // Le fichier en cours reste en tête : il n'est pas coupé.
      const courant = actif && file[0] ? [file[0]] : [];
      file = [...courant, ...voulus.filter((f) => f.sha256 !== courant[0]?.sha256), ...file.slice(courant.length).filter((f) => !enTete.has(f.sha256))];
      etat.bloque = false;
      notifier();
      lancer();
    },
    /** Vide la file (le fichier en cours se termine). */
    arreter() {
      file = file.slice(0, actif ? 1 : 0);
      notifier();
    },
    /** Attend la fin de la file (pour les tests). */
    async fini(): Promise<void> {
      while (actif) await actif;
    },
    cheminLecteur: () => `${fs.dir}lecteur.html`,
    /** Écrit la page du lecteur à côté des fichiers (elle les lit par « f/<sha256>.mp4 »). */
    async ecrireLecteur(html: string): Promise<string> {
      await init();
      const uri = `${fs.dir}lecteur.html`;
      await fs.ecrire(uri, html);
      return uri;
    },

    // ── Ce qui est gardé pour chaque vidéo ──

    /** Garde le détail d'une vidéo (lecture sans réseau) et note ses fichiers ; efface ceux de l'ancienne version devenus inutiles. */
    async garder(v: Video): Promise<number> {
      await init();
      const avant = await this.fichiersDe(v.id);
      const utiles = empreintesUtiles([v]);
      await store.setItem(CLE_DETAIL + v.id, JSON.stringify(v)).catch(() => undefined);
      await store.setItem(CLE_FICHIERS + v.id, JSON.stringify([...utiles])).catch(() => undefined);
      const ids = await this.gardees();
      if (!ids.includes(v.id)) await store.setItem(CLE_GARDEES, JSON.stringify([...ids, v.id])).catch(() => undefined);
      const ailleurs = new Set<string>();
      for (const id of ids) if (id !== v.id) for (const s of await this.fichiersDe(id)) ailleurs.add(s);
      return this.effacer(avant.filter((s) => !utiles.has(s) && !ailleurs.has(s)));
    },
    /** Les vidéos dont le détail est gardé sur le téléphone. */
    async gardees(): Promise<string[]> {
      try {
        const l = JSON.parse((await store.getItem(CLE_GARDEES)) ?? "[]") as unknown;
        return Array.isArray(l) ? l.filter((s): s is string => typeof s === "string") : [];
      } catch {
        return [];
      }
    },
    async detailGarde(id: string): Promise<Video | null> {
      try {
        const t = await store.getItem(CLE_DETAIL + id);
        return t ? (JSON.parse(t) as Video) : null;
      } catch {
        return null;
      }
    },
    async fichiersDe(id: string): Promise<string[]> {
      try {
        const l = JSON.parse((await store.getItem(CLE_FICHIERS + id)) ?? "[]") as unknown;
        return Array.isArray(l) ? l.filter((s): s is string => typeof s === "string") : [];
      } catch {
        return [];
      }
    },
    /** Retire du téléphone les fichiers de cette vidéo qu'aucune autre vidéo gardée n'utilise. */
    async oublier(id: string): Promise<number> {
      const siens = await this.fichiersDe(id);
      const ids = (await this.gardees()).filter((x) => x !== id);
      const ailleurs = new Set<string>();
      for (const x of ids) for (const s of await this.fichiersDe(x)) ailleurs.add(s);
      await store.setItem(CLE_GARDEES, JSON.stringify(ids)).catch(() => undefined);
      await store.removeItem(CLE_FICHIERS + id).catch(() => undefined);
      await store.removeItem(CLE_DETAIL + id).catch(() => undefined);
      // La reprise part avec les fichiers ; « déjà vue » reste dans la liste.
      const avant = await this.position(id);
      if (avant?.vue) await this.noterPosition(id, 0, 0, { avance: 1, vue: true });
      else await store.removeItem(CLE_POSITION + id).catch(() => undefined);
      return this.effacer(siens.filter((s) => !ailleurs.has(s)));
    },
    /** Octets sur le téléphone pour une vidéo gardée. */
    octetsGardes(v: Video): number {
      let n = 0;
      for (const e of v.etapes) {
        for (const f of Object.values(e.video.fichiers)) if (f && etat.presents.has(f.sha256)) n += f.octets;
        if (e.voix && etat.presents.has(e.voix.sha256)) n += e.voix.octets;
      }
      return n;
    },
    async effacer(shas: string[]): Promise<number> {
      await init();
      file = file.filter((f) => !shas.includes(f.sha256) || f === file[0]);
      let n = 0;
      for (const s of shas) {
        if (!etat.presents.has(s)) continue;
        for (const ext of ["mp4", "m4a"] as const) await fs.supprimer(`${dossier}${s}.${ext}`).catch(() => undefined);
        etat.presents.delete(s);
        n++;
      }
      notifier();
      return n;
    },
    async position(id: string): Promise<Suivi | null> {
      try {
        return lireSuivi(JSON.parse((await store.getItem(CLE_POSITION + id)) ?? "null"));
      } catch {
        return null;
      }
    },
    /** Où l'élève en est pour chaque vidéo d'une liste (pour la Bibliothèque). */
    async positions(ids: string[]): Promise<Record<string, Suivi>> {
      const out: Record<string, Suivi> = {};
      await Promise.all(
        ids.map(async (id) => {
          const p = await this.position(id);
          if (p) out[id] = p;
        }),
      );
      return out;
    },
    /** `avance` (0 à 1) et `vue` (vidéo finie une fois) servent à la liste ; ils sont facultatifs. */
    async noterPosition(id: string, etape: number, t: number, extra?: { avance?: number; vue?: boolean }): Promise<void> {
      const p: Suivi = { etape, t: Math.max(0, t) };
      if (extra?.avance !== undefined) p.avance = Math.min(1, Math.max(0, extra.avance));
      if (extra?.vue) p.vue = true;
      await store.setItem(CLE_POSITION + id, JSON.stringify(p)).catch(() => undefined);
    },
  };
}

export type Telechargements = ReturnType<typeof creerTelechargements>;
