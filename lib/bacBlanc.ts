/**
 * COPIE de src/lib/bac-blanc.ts du site (branche main). Garder les deux
 * fichiers identiques, sauf jourDe (plus bas), réécrit pour Hermes : le
 * format « en-CA » n'y donne pas toujours AAAA-MM-JJ.
 */
/**
 * « Bac blanc quotidien » (bêta) : chaque jour 3 QCM tirés au hasard dans le
 * niveau où en est l'élève, les questions ratées qui reviennent à J+2 puis
 * J+7, et tous les 2 jours 3 exercices sur papier que l'élève corrige
 * lui-même avec une grille de points.
 *
 * Ce module est PUR (aucun accès réseau, disque ou navigateur) : il prend la
 * banque et l'état de l'élève en paramètres et renvoie un nouvel état. La page
 * /entrainement garde l'état dans le navigateur (localStorage) et les tests
 * (bac-blanc.test.ts) l'exercent directement.
 *
 * Les 5 niveaux d'un chapitre :
 *   1. Cours : définitions et propriétés.
 *   2. Méthode : choisir la bonne méthode, sans calcul.
 *   3. Exemple corrigé : trouver l'étape fausse ou compléter une correction.
 *   4. Bac (1) : vraies questions d'annales découpées en QCM (bac D, ou début
 *      d'exercice de bac C quand le chapitre n'est qu'au programme C).
 *   5. Bac (2) : les questions les plus dures (bac C).
 */

// ─── Types de la banque ──────────────────────────────────────────────────

export type Niveau = 1 | 2 | 3 | 4 | 5;
export const NIVEAUX: readonly Niveau[] = [1, 2, 3, 4, 5];

/** Une réponse proposée. Une seule est juste ; chaque fausse nomme l'erreur fréquente qu'elle piège. */
export type Choix = { texte: string; juste?: true; erreur?: string };

export type Qcm = {
  /** Identifiant stable (ex. « arith-3-05 »), gardé dans la progression des élèves. */
  id: string;
  niveau: Niveau;
  /** Markdown + LaTeX ($…$), rendu avec MathText. */
  enonce: string;
  /** 4 choix ; l'ordre est mélangé à l'affichage. */
  choix: Choix[];
  /** Explication montrée après la réponse. */
  explication: string;
  /** Annale d'origine (id de la base, ex. « bac-c-2013-sn-math-ex1 », et question). */
  source?: string;
  /** Relu par un humain. Seuls les QCM relus sont montrés quand la bêta est ouverte à tous. */
  relu: boolean;
};

export type ErreurFrequente = {
  id: string;
  /** Ce que l'élève a fait, en une ligne. */
  nom: string;
  /** Ce qu'il faut retenir pour ne plus la faire. */
  conseil: string;
};

export type CritereBareme = { question: string; critere: string; points: number };

/** Exercice à faire sur papier, que l'élève corrige lui-même avec la grille. */
export type ExerciceEcrit = {
  id: string;
  titre: string;
  source?: string;
  /** 1 : début de chapitre, 2 : bac D, 3 : bac C. */
  difficulte: 1 | 2 | 3;
  enonce: string;
  corrige: string;
  bareme: CritereBareme[];
  relu: boolean;
};

export type Filiere = "C" | "D";

/** Matière d'un chapitre. Absente dans les banques enregistrées avant la physique-chimie : ce sont des maths. */
export type Matiere = "maths" | "pc";
export const MATIERES: readonly Matiere[] = ["maths", "pc"];
export const NOMS_MATIERES: Record<Matiere, string> = { maths: "Maths", pc: "Physique-chimie" };

export function matiereDe(ch: { matiere?: string }): Matiere {
  return ch.matiere === "pc" ? "pc" : "maths";
}

/** Chapitres rangés par matière (maths puis physique-chimie), dans l'ordre reçu ; les matières vides sont omises. */
export function parMatiere<T extends { matiere?: string }>(chs: T[]): { matiere: Matiere; nom: string; chapitres: T[] }[] {
  return MATIERES.map((m) => ({ matiere: m, nom: NOMS_MATIERES[m], chapitres: chs.filter((c) => matiereDe(c) === m) })).filter(
    (g) => g.chapitres.length > 0,
  );
}

export type ChapitreBanque = {
  id: string;
  nom: string;
  /** Maths si absent. */
  matiere?: Matiere;
  /** Séries concernées, pour l'affichage (ex. « C » ou « C et D »). */
  series: string;
  /** Séries dont le programme contient ce chapitre. */
  filieres: Filiere[];
  niveaux: Record<Niveau, { titre: string; description: string }>;
  erreurs: ErreurFrequente[];
  qcm: Qcm[];
  exercices: ExerciceEcrit[];
};

// ─── Accès à la bêta ─────────────────────────────────────────────────────

export type BetaMode = "off" | "admin" | "on";

export function betaMode(env: Record<string, string | undefined> = process.env): BetaMode {
  const v = (env.BAC_BLANC_BETA ?? "").trim().toLowerCase();
  return v === "on" || v === "admin" ? v : "off";
}

function betaUsers(env: Record<string, string | undefined>): Set<number> {
  return new Set(
    (env.BAC_BLANC_USERS ?? "")
      .split(",")
      .map((s) => Number(s.trim()))
      .filter((n) => Number.isInteger(n) && n > 0),
  );
}

/**
 * Coupé par défaut. « admin » = admins + comptes listés dans BAC_BLANC_USERS ;
 * « on » = tout le monde (et alors seuls les QCM relus sont tirés).
 */
export function hasBetaAccess(
  who: { userId: number; isAdmin: boolean },
  env: Record<string, string | undefined> = process.env,
): boolean {
  const mode = betaMode(env);
  if (mode === "off") return false;
  if (mode === "on") return true;
  return who.isAdmin || betaUsers(env).has(who.userId);
}

/**
 * Questions montrées aux élèves quand la bêta est ouverte à tous : seulement
 * les relues, sauf si BAC_BLANC_RELUS_SEULEMENT=non. En mode admin, tout est
 * montré pour pouvoir essayer.
 */
export function seulementRelus(env: Record<string, string | undefined> = process.env): boolean {
  if (betaMode(env) !== "on") return false;
  return (env.BAC_BLANC_RELUS_SEULEMENT ?? "").trim().toLowerCase() !== "non";
}

/** Un chapitre est jouable s'il a au moins 3 QCM à chaque niveau. */
export function banquePrete(ch: ChapitreBanque): boolean {
  return NIVEAUX.every((n) => ch.qcm.filter((q) => q.niveau === n).length >= QCM_PAR_SEANCE);
}

/** Chapitres du programme de la série de l'élève (tous si la série est inconnue). */
export function chapitresPourFiliere<T extends { filieres: Filiere[] }>(chs: T[], filiere: string | null | undefined): T[] {
  if (filiere !== "C" && filiere !== "D") return chs;
  return chs.filter((c) => c.filieres.includes(filiere));
}

/**
 * Chapitre proposé par défaut au premier passage : les nombres complexes,
 * au programme des séries C et D et vus en début d'année de terminale.
 */
export const CHAPITRE_PAR_DEFAUT = "complexes";

export function chapitreConseille<T extends { id: string }>(chs: T[]): T | undefined {
  return chs.find((c) => c.id === CHAPITRE_PAR_DEFAUT) ?? chs[0];
}

/**
 * QCM et exercices qu'on peut montrer : tout en mode admin (pour essayer),
 * seulement ce qui est relu quand la bêta est ouverte à tous.
 */
export function banqueVisible(ch: ChapitreBanque, seulementRelus: boolean): ChapitreBanque {
  if (!seulementRelus) return ch;
  return { ...ch, qcm: ch.qcm.filter((q) => q.relu), exercices: ch.exercices.filter((e) => e.relu) };
}

// ─── Dates (jours calendaires, fuseau de l'élève) ────────────────────────

/** Jour au format AAAA-MM-JJ. */
export type Jour = string;

export function jourDe(d: Date, timeZone = "Africa/Nouakchott"): Jour {
  // Appli : on lit l'année, le mois et le jour un par un (Hermes ne garantit
  // pas le format AAAA-MM-JJ de « en-CA »). Nouakchott est à UTC+0 toute
  // l'année : sans Intl, la date UTC est la bonne.
  try {
    const parts = new Intl.DateTimeFormat("en-US", { timeZone, year: "numeric", month: "2-digit", day: "2-digit" }).formatToParts(d);
    const v = (t: string) => parts.find((p) => p.type === t)?.value ?? "";
    const j = `${v("year")}-${v("month")}-${v("day")}`;
    if (/^\d{4}-\d{2}-\d{2}$/.test(j)) return j;
  } catch {
    /* Intl incomplet : date UTC ci-dessous */
  }
  return d.toISOString().slice(0, 10);
}

function jourVersNombre(j: Jour): number {
  const [a, m, d] = j.split("-").map(Number);
  return Math.round(Date.UTC(a, m - 1, d) / 86400000);
}

export function ajouterJours(j: Jour, n: number): Jour {
  const d = new Date((jourVersNombre(j) + n) * 86400000);
  return d.toISOString().slice(0, 10);
}

export function ecartJours(de: Jour, a: Jour): number {
  return jourVersNombre(a) - jourVersNombre(de);
}

// ─── Hasard reproductible ────────────────────────────────────────────────

/** Générateur pseudo-aléatoire (mulberry32) : même graine → même tirage. */
export function rngDepuis(graine: string): () => number {
  let h = 1779033703 ^ graine.length;
  for (let i = 0; i < graine.length; i++) {
    h = Math.imul(h ^ graine.charCodeAt(i), 3432918353);
    h = (h << 13) | (h >>> 19);
  }
  let a = h >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function melanger<T>(xs: readonly T[], rng: () => number): T[] {
  const a = [...xs];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// ─── État de l'élève ─────────────────────────────────────────────────────

export const QCM_PAR_SEANCE = 3;
/** Bonnes réponses (sur 3) pour qu'une séance compte comme réussie. */
export const SEUIL_REUSSITE = 2;
/** Séances réussies de suite au même niveau pour passer au suivant. */
export const SEANCES_POUR_PASSER = 2;
/** Une question ratée revient à J+2 puis à J+7 (comptés depuis l'erreur). */
export const RAPPELS_JOURS = [2, 7] as const;
/** Exercices sur papier : 3, tous les 2 jours. */
export const EXERCICES_PAR_SERIE = 3;
export const JOURS_ENTRE_EXERCICES = 2;

export type ReponseQcm = {
  qcmId: string;
  /** Texte du choix retenu (stable même si l'ordre d'affichage change). */
  choix: string;
  juste: boolean;
  /** Erreur fréquente piégée par la mauvaise réponse. */
  erreur?: string;
  /** Question de rappel (ne compte pas pour le passage de niveau). */
  rappel: boolean;
};

export type Seance = {
  jour: Jour;
  niveau: Niveau;
  /** QCM du niveau (3) puis questions de rappel. */
  qcmIds: string[];
  rappelIds: string[];
  reponses: ReponseQcm[];
  /** Fixé quand les 3 QCM du niveau ont une réponse. */
  terminee: boolean;
};

export type Rappel = { qcmId: string; du: Jour; ratee: Jour };

export type SerieEcrite = {
  jour: Jour;
  exerciceIds: string[];
  /** Points obtenus par critère, par exercice (même ordre que le barème). */
  points?: Record<string, number[]>;
  /** Note sur 20, une fois l'autocorrection faite. */
  note?: number;
};

export type EtatChapitre = {
  chapitre: string;
  niveau: Niveau;
  /** Séances réussies de suite au niveau actuel. */
  reussitesDeSuite: number;
  /** Le niveau 5 a été validé (chapitre maîtrisé ; on continue en entretien). */
  niveau5Valide: boolean;
  seances: Seance[];
  rappels: Rappel[];
  ecrits: SerieEcrite[];
  /** Jour du passage à chaque niveau, pour le résumé de la semaine. */
  passages: { niveau: Niveau; jour: Jour }[];
  /** Questions « pour ne pas oublier », posées depuis un autre chapitre. */
  entretiens?: { jour: Jour; reponse: ReponseQcm }[];
};

export function etatInitial(chapitre: string): EtatChapitre {
  return {
    chapitre,
    niveau: 1,
    reussitesDeSuite: 0,
    niveau5Valide: false,
    seances: [],
    rappels: [],
    ecrits: [],
    passages: [],
  };
}

// ─── Tirage quotidien ────────────────────────────────────────────────────

/**
 * Séance du jour : la reprend si elle existe, sinon tire 3 QCM du niveau
 * actuel (en évitant ceux de la séance précédente à ce niveau quand la
 * banque le permet) et ajoute les questions de rappel dues.
 */
export function seanceDuJour(etat: EtatChapitre, ch: ChapitreBanque, jour: Jour): { etat: EtatChapitre; seance: Seance } {
  const existante = etat.seances.find((s) => s.jour === jour);
  if (existante) return { etat, seance: existante };

  const rng = rngDepuis(`${ch.id}|${jour}|${etat.seances.length}`);
  const duNiveau = ch.qcm.filter((q) => q.niveau === etat.niveau);
  const derniere = [...etat.seances].reverse().find((s) => s.niveau === etat.niveau);
  const dejaVus = new Set(derniere?.qcmIds ?? []);
  const neufs = melanger(duNiveau.filter((q) => !dejaVus.has(q.id)), rng);
  const anciens = melanger(duNiveau.filter((q) => dejaVus.has(q.id)), rng);
  const qcmIds = [...neufs, ...anciens].slice(0, QCM_PAR_SEANCE).map((q) => q.id);

  const existants = new Set(ch.qcm.map((q) => q.id));
  const rappelIds = etat.rappels
    .filter((r) => r.du <= jour && existants.has(r.qcmId) && !qcmIds.includes(r.qcmId))
    .map((r) => r.qcmId)
    .filter((id, i, a) => a.indexOf(id) === i);

  const seance: Seance = { jour, niveau: etat.niveau, qcmIds, rappelIds, reponses: [], terminee: false };
  return { etat: { ...etat, seances: [...etat.seances, seance] }, seance };
}

/**
 * Enregistre une réponse à un QCM de la séance du jour.
 * - Une erreur programme la question à J+2 et J+7.
 * - Une question de rappel réussie est retirée de ce rappel ; ratée, elle
 *   repart à J+2 / J+7 depuis aujourd'hui.
 * - Quand les 3 QCM du niveau ont une réponse, la séance est terminée et on
 *   applique la règle de passage (2 bonnes sur 3, 2 séances de suite).
 */
export function repondre(
  etat: EtatChapitre,
  ch: ChapitreBanque,
  jour: Jour,
  qcmId: string,
  texteChoisi: string,
): { etat: EtatChapitre; reponse: ReponseQcm; passage?: Niveau | "valide" } {
  const idx = etat.seances.findIndex((s) => s.jour === jour);
  if (idx < 0) throw new Error("Pas de séance ce jour-là.");
  const seance = etat.seances[idx];
  const rappel = seance.rappelIds.includes(qcmId);
  if (!rappel && !seance.qcmIds.includes(qcmId)) throw new Error("Question hors de la séance.");
  const deja = seance.reponses.find((r) => r.qcmId === qcmId);
  if (deja) return { etat, reponse: deja };

  const q = ch.qcm.find((x) => x.id === qcmId);
  const c = q?.choix.find((x) => x.texte === texteChoisi);
  if (!q || !c) throw new Error("Choix inconnu.");
  const reponse: ReponseQcm = { qcmId, choix: c.texte, juste: !!c.juste, erreur: c.juste ? undefined : c.erreur, rappel };

  // Rappels : on retire ceux qui étaient dus pour cette question, puis on reprogramme si erreur.
  const rappels = rappelsApres(etat.rappels, qcmId, jour, reponse.juste);

  const reponses = [...seance.reponses, reponse];
  const duNiveau = reponses.filter((r) => !r.rappel);
  const terminee = seance.terminee || duNiveau.length >= seance.qcmIds.length;
  const seances = [...etat.seances];
  seances[idx] = { ...seance, reponses, terminee };
  let suivant: EtatChapitre = { ...etat, seances, rappels };
  let passage: Niveau | "valide" | undefined;

  if (terminee && !seance.terminee) {
    const bonnes = duNiveau.filter((r) => r.juste).length;
    const reussie = bonnes >= Math.min(SEUIL_REUSSITE, seance.qcmIds.length);
    const deSuite = reussie ? etat.reussitesDeSuite + 1 : 0;
    if (deSuite >= SEANCES_POUR_PASSER) {
      if (etat.niveau < 5) {
        const n = (etat.niveau + 1) as Niveau;
        suivant = { ...suivant, niveau: n, reussitesDeSuite: 0, passages: [...etat.passages, { niveau: n, jour }] };
        passage = n;
      } else {
        suivant = {
          ...suivant,
          reussitesDeSuite: 0,
          niveau5Valide: true,
          passages: etat.niveau5Valide ? etat.passages : [...etat.passages, { niveau: 5, jour }],
        };
        if (!etat.niveau5Valide) passage = "valide";
      }
    } else {
      suivant = { ...suivant, reussitesDeSuite: deSuite };
    }
  }
  return { etat: suivant, reponse, passage };
}

// ─── Entretien : une question d'un autre chapitre ───────────────────────

/** Toutes les 3 journées, une question pour ne pas oublier un chapitre déjà travaillé. */
export const JOURS_ENTRE_ENTRETIENS = 3;

function rappelsApres(rappels: Rappel[], qcmId: string, jour: Jour, juste: boolean): Rappel[] {
  let r = rappels.filter((x) => !(x.qcmId === qcmId && x.du <= jour));
  if (!juste) {
    r = r.filter((x) => x.qcmId !== qcmId);
    for (const n of RAPPELS_JOURS) r.push({ qcmId, du: ajouterJours(jour, n), ratee: jour });
  }
  return r;
}

export type Entretien = { chapitre: string; qcmId: string; reponse?: ReponseQcm };

/**
 * Question d'entretien du jour, tirée d'un autre chapitre que celui en cours
 * (et déjà commencé) : d'abord une question ratée qui doit revenir, sinon,
 * une journée sur 3, une question d'un niveau déjà atteint. Une seule par jour.
 */
export function questionEntretien(
  etats: Record<string, EtatChapitre>,
  chapitres: ChapitreBanque[],
  actif: string,
  jour: Jour,
): Entretien | null {
  const autres = chapitres.filter((c) => c.id !== actif && (etats[c.id]?.seances.length ?? 0) > 0);
  for (const c of autres) {
    const fait = etats[c.id].entretiens?.find((e) => e.jour === jour);
    if (fait) return { chapitre: c.id, qcmId: fait.reponse.qcmId, reponse: fait.reponse };
  }
  const existants = (c: ChapitreBanque) => new Set(c.qcm.map((q) => q.id));
  for (const c of autres) {
    const ids = existants(c);
    const du = etats[c.id].rappels.find((r) => r.du <= jour && ids.has(r.qcmId));
    if (du) return { chapitre: c.id, qcmId: du.qcmId };
  }
  if (autres.length === 0 || ecartJours("2026-01-01", jour) % JOURS_ENTRE_ENTRETIENS !== 0) return null;
  const rng = rngDepuis(`entretien|${actif}|${jour}`);
  const c = autres[Math.floor(rng() * autres.length)];
  const candidats = c.qcm.filter((q) => q.niveau <= etats[c.id].niveau);
  if (candidats.length === 0) return null;
  return { chapitre: c.id, qcmId: candidats[Math.floor(rng() * candidats.length)].id };
}

/** Enregistre la réponse à la question d'entretien (elle ne compte pas pour le passage de niveau). */
export function repondreEntretien(
  etat: EtatChapitre,
  ch: ChapitreBanque,
  jour: Jour,
  qcmId: string,
  texteChoisi: string,
): { etat: EtatChapitre; reponse: ReponseQcm } {
  const deja = etat.entretiens?.find((e) => e.jour === jour);
  if (deja) return { etat, reponse: deja.reponse };
  const q = ch.qcm.find((x) => x.id === qcmId);
  const c = q?.choix.find((x) => x.texte === texteChoisi);
  if (!q || !c) throw new Error("Choix inconnu.");
  const reponse: ReponseQcm = { qcmId, choix: c.texte, juste: !!c.juste, erreur: c.juste ? undefined : c.erreur, rappel: true };
  return {
    etat: {
      ...etat,
      rappels: rappelsApres(etat.rappels, qcmId, jour, reponse.juste),
      entretiens: [...(etat.entretiens ?? []), { jour, reponse }],
    },
    reponse,
  };
}

/**
 * Jours d'affilée avec au moins une séance terminée (tous chapitres). Si
 * rien n'est encore fait aujourd'hui, la série d'hier compte encore.
 */
export function serieDeJours(etats: Record<string, EtatChapitre>, jour: Jour): number {
  const jours = new Set<Jour>();
  for (const e of Object.values(etats)) for (const s of e.seances) if (s.terminee) jours.add(s.jour);
  let j = jours.has(jour) ? jour : ajouterJours(jour, -1);
  let n = 0;
  while (jours.has(j)) {
    n++;
    j = ajouterJours(j, -1);
  }
  return n;
}

// ─── Exercices sur papier ────────────────────────────────────────────────

/** Difficultés d'exercice adaptées au niveau QCM atteint. */
function difficultesPour(niveau: Niveau): (1 | 2 | 3)[] {
  if (niveau <= 2) return [1, 2];
  if (niveau === 3) return [1, 2, 3];
  return [2, 3];
}

/** Vrai si une nouvelle série d'exercices est due aujourd'hui (première fois, puis tous les 2 jours). */
export function ecritsDus(etat: EtatChapitre, jour: Jour): boolean {
  const derniere = etat.ecrits[etat.ecrits.length - 1];
  if (!derniere) return true;
  if (derniere.jour === jour) return false;
  return ecartJours(derniere.jour, jour) >= JOURS_ENTRE_EXERCICES;
}

/**
 * Série d'exercices du jour : la reprend si elle existe ; sinon, si elle est
 * due, tire 3 exercices adaptés au niveau, jamais faits d'abord.
 */
export function serieEcriteDuJour(
  etat: EtatChapitre,
  ch: ChapitreBanque,
  jour: Jour,
): { etat: EtatChapitre; serie: SerieEcrite | null } {
  const existante = etat.ecrits.find((e) => e.jour === jour);
  if (existante) return { etat, serie: existante };
  if (!ecritsDus(etat, jour) || ch.exercices.length === 0) return { etat, serie: null };

  const rng = rngDepuis(`${ch.id}|ecrit|${jour}|${etat.ecrits.length}`);
  const faits = new Set(etat.ecrits.flatMap((e) => e.exerciceIds));
  const ok = new Set(difficultesPour(etat.niveau));
  const rang = (e: ExerciceEcrit) => (faits.has(e.id) ? 2 : 0) + (ok.has(e.difficulte) ? 0 : 1);
  const tri = melanger(ch.exercices, rng).sort((a, b) => rang(a) - rang(b));
  const exerciceIds = tri.slice(0, EXERCICES_PAR_SERIE).map((e) => e.id);
  const serie: SerieEcrite = { jour, exerciceIds };
  return { etat: { ...etat, ecrits: [...etat.ecrits, serie] }, serie };
}

/** Total des points d'un exercice. */
export function totalBareme(e: ExerciceEcrit): number {
  return e.bareme.reduce((s, c) => s + c.points, 0);
}

/**
 * Note sur 20 de l'autocorrection : points obtenus / points possibles des
 * 3 exercices, ramenés sur 20, arrondie au demi-point.
 */
export function noteSur20(ch: ChapitreBanque, serie: SerieEcrite, points: Record<string, number[]>): number {
  let obtenus = 0;
  let possibles = 0;
  for (const id of serie.exerciceIds) {
    const ex = ch.exercices.find((e) => e.id === id);
    if (!ex) continue;
    const p = points[id] ?? [];
    ex.bareme.forEach((c, i) => {
      possibles += c.points;
      obtenus += Math.max(0, Math.min(c.points, p[i] ?? 0));
    });
  }
  if (possibles === 0) return 0;
  return Math.round((obtenus / possibles) * 20 * 2) / 2;
}

export function enregistrerAutocorrection(
  etat: EtatChapitre,
  ch: ChapitreBanque,
  jour: Jour,
  points: Record<string, number[]>,
): EtatChapitre {
  const ecrits = etat.ecrits.map((s) => (s.jour === jour ? { ...s, points, note: noteSur20(ch, s, points) } : s));
  return { ...etat, ecrits };
}

// ─── Mesure de la progression ────────────────────────────────────────────

/** Taux de réussite des QCM du niveau actuel sur les 2 dernières séances terminées à ce niveau. */
function reussiteRecente(etat: EtatChapitre): number | null {
  const seances = etat.seances.filter((s) => s.terminee && s.niveau === etat.niveau).slice(-2);
  const rep = seances.flatMap((s) => s.reponses.filter((r) => !r.rappel));
  if (rep.length === 0) return null;
  return rep.filter((r) => r.juste).length / rep.length;
}

/**
 * Score de maîtrise de 0 à 100.
 *   - QCM : 20 points par niveau validé, plus jusqu'à 20 points selon la
 *     réussite récente au niveau actuel (100 quand le niveau 5 est validé).
 *   - Exercices sur papier : moyenne des 3 dernières notes sur 20, ramenée sur 100.
 *   - Score = 70 % QCM + 30 % papier (100 % QCM tant qu'aucune note papier).
 */
export function scoreMaitrise(etat: EtatChapitre): number {
  const qcm = etat.niveau5Valide
    ? 100
    : Math.min(100, (etat.niveau - 1) * 20 + 20 * (reussiteRecente(etat) ?? 0));
  const notes = etat.ecrits.filter((e) => typeof e.note === "number").slice(-3).map((e) => e.note as number);
  if (notes.length === 0) return Math.round(qcm);
  const papier = (notes.reduce((s, n) => s + n, 0) / notes.length) * 5;
  return Math.round(0.7 * qcm + 0.3 * papier);
}

export type ErreurQuiRevient = { erreur: ErreurFrequente; fois: number };

/** Erreurs fréquentes faites au moins 2 fois sur la période, les plus fréquentes d'abord. */
export function erreursQuiReviennent(
  etat: EtatChapitre,
  ch: ChapitreBanque,
  depuis: Jour,
  jusqua: Jour,
  minimum = 2,
): ErreurQuiRevient[] {
  const compte = new Map<string, number>();
  for (const s of etat.seances) {
    if (s.jour < depuis || s.jour > jusqua) continue;
    for (const r of s.reponses) if (r.erreur) compte.set(r.erreur, (compte.get(r.erreur) ?? 0) + 1);
  }
  for (const e of etat.entretiens ?? []) {
    if (e.jour < depuis || e.jour > jusqua || !e.reponse.erreur) continue;
    compte.set(e.reponse.erreur, (compte.get(e.reponse.erreur) ?? 0) + 1);
  }
  return [...compte.entries()]
    .filter(([, n]) => n >= minimum)
    .sort((a, b) => b[1] - a[1])
    .map(([id, fois]) => ({ erreur: ch.erreurs.find((e) => e.id === id) ?? { id, nom: id, conseil: "" }, fois }));
}

export type ResumeSemaine = {
  chapitre: string;
  du: Jour;
  au: Jour;
  joursTravailles: number;
  questions: number;
  bonnes: number;
  niveauDebut: Niveau;
  niveauFin: Niveau;
  niveau5Valide: boolean;
  maitrise: number;
  notesPapier: { jour: Jour; note: number }[];
  erreurs: ErreurQuiRevient[];
};

/** Niveau atteint à la fin d'un jour donné, d'après l'historique des passages. */
function niveauAu(etat: EtatChapitre, jour: Jour): Niveau {
  let n: Niveau = 1;
  for (const p of etat.passages) if (p.jour <= jour && p.niveau > n) n = p.niveau;
  return n;
}

export function resumeSemaine(etat: EtatChapitre, ch: ChapitreBanque, au: Jour): ResumeSemaine {
  const du = ajouterJours(au, -6);
  const seances = etat.seances.filter((s) => s.jour >= du && s.jour <= au);
  const rep = seances.flatMap((s) => s.reponses);
  return {
    chapitre: ch.nom,
    du,
    au,
    joursTravailles: seances.filter((s) => s.reponses.length > 0).length,
    questions: rep.length,
    bonnes: rep.filter((r) => r.juste).length,
    niveauDebut: niveauAu(etat, ajouterJours(du, -1)),
    niveauFin: etat.niveau,
    niveau5Valide: etat.niveau5Valide,
    maitrise: scoreMaitrise(etat),
    notesPapier: etat.ecrits
      .filter((e) => e.jour >= du && e.jour <= au && typeof e.note === "number")
      .map((e) => ({ jour: e.jour, note: e.note as number })),
    erreurs: erreursQuiReviennent(etat, ch, du, au).slice(0, 3),
  };
}

function dateCourte(j: Jour): string {
  const [, m, d] = j.split("-");
  return `${d}/${m}`;
}

/** Texte du résumé hebdomadaire, lisible par un parent (à copier dans un message). */
export function texteResumeParent(r: ResumeSemaine, ch: ChapitreBanque, prenom?: string): string {
  const qui = prenom?.trim() || "Votre enfant";
  const lignes: string[] = [];
  lignes.push(`BacUp · ${r.chapitre} · semaine du ${dateCourte(r.du)} au ${dateCourte(r.au)}`);
  if (r.joursTravailles === 0) {
    lignes.push(`${qui} ne s'est pas entraîné(e) sur ce chapitre cette semaine.`);
  } else {
    const pct = r.questions ? Math.round((100 * r.bonnes) / r.questions) : 0;
    lignes.push(
      `${qui} s'est entraîné(e) ${r.joursTravailles} jour${r.joursTravailles > 1 ? "s" : ""} sur 7 : ${r.bonnes} bonnes réponses sur ${r.questions} (${pct} %).`,
    );
  }
  const titre = (n: Niveau) => `niveau ${n} (${ch.niveaux[n].titre})`;
  if (r.niveau5Valide) lignes.push(`Le chapitre est validé jusqu'au niveau le plus difficile.`);
  else if (r.niveauFin > r.niveauDebut) lignes.push(`Progression : du ${titre(r.niveauDebut)} au ${titre(r.niveauFin)}.`);
  else lignes.push(`Niveau actuel : ${titre(r.niveauFin)}.`);
  lignes.push(`Maîtrise du chapitre : ${r.maitrise}/100.`);
  if (r.notesPapier.length) {
    lignes.push(`Exercices sur papier (autocorrection) : ${r.notesPapier.map((n) => `${n.note}/20 le ${dateCourte(n.jour)}`).join(", ")}.`);
  }
  if (r.erreurs.length) {
    lignes.push(`Erreurs qui reviennent :`);
    for (const e of r.erreurs) lignes.push(`- ${e.erreur.nom} (${e.fois} fois). ${e.erreur.conseil}`);
  }
  return lignes.join("\n");
}

// ─── Progression partagée entre le site et l'appli ──────────────────────

export type Progres = {
  etats: Record<string, EtatChapitre>;
  /** Chapitre choisi par l'élève. */
  chapitre: string | null;
};

/** Quantité de travail enregistrée dans un état (réponses, entretiens, autocorrections, niveaux passés). */
export function poidsEtat(e: EtatChapitre): number {
  return (
    e.seances.reduce((s, x) => s + x.reponses.length, 0) +
    (e.entretiens?.length ?? 0) +
    e.ecrits.filter((x) => x.note !== undefined).length * 3 +
    e.passages.length * 10 +
    (e.niveau5Valide ? 10 : 0)
  );
}

function estEtat(x: unknown): x is EtatChapitre {
  const e = x as EtatChapitre | null;
  return (
    !!e &&
    typeof e === "object" &&
    typeof e.chapitre === "string" &&
    typeof e.niveau === "number" &&
    Array.isArray(e.seances) &&
    Array.isArray(e.rappels) &&
    Array.isArray(e.ecrits) &&
    Array.isArray(e.passages)
  );
}

/** Ne garde que les états de chapitre bien formés (données venues d'un appareil ou du réseau). */
export function nettoyerEtats(x: unknown): Record<string, EtatChapitre> {
  if (!x || typeof x !== "object" || Array.isArray(x)) return {};
  const out: Record<string, EtatChapitre> = {};
  for (const [id, e] of Object.entries(x as Record<string, unknown>)) if (estEtat(e) && e.chapitre === id) out[id] = e;
  return out;
}

/**
 * Fusionne deux progressions (celle du serveur et celle d'un appareil) :
 * pour chaque chapitre, on garde l'état qui contient le plus de travail, à
 * égalité celui de l'appareil (le plus récent). Rien n'est perdu quand un
 * élève passe du téléphone au site ; seul un même chapitre joué sur deux
 * appareils sans connexion garde la version la plus avancée.
 */
export function fusionnerEtats(
  serveur: Record<string, EtatChapitre>,
  appareil: Record<string, EtatChapitre>,
): Record<string, EtatChapitre> {
  const out: Record<string, EtatChapitre> = { ...serveur };
  for (const [id, e] of Object.entries(appareil)) {
    const s = serveur[id];
    if (!s || poidsEtat(e) >= poidsEtat(s)) out[id] = e;
  }
  return out;
}
