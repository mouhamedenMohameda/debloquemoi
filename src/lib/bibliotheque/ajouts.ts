/**
 * Ajouts de l'admin à la Bibliothèque et aux annales, publiés depuis
 * /admin/bibliotheque sans passer par le code : la partie sans disque ni
 * réseau (contrôle des champs, noms des annales, fusion dans les listes).
 *
 *   - un cours        → onglet « Cours » de la Bibliothèque (site et appli) ;
 *   - une olympiade   → onglet « Olympiades » de la Bibliothèque ;
 *   - une annale      → « Mes annales » (site /bac et onglet de l'appli), à
 *                        côté des PDF rangés par le rag-service, sous un nom
 *                        de la même forme (MATH_C_2026_sn_sujet.pdf…).
 *
 * Une annale envoyée ainsi s'affiche en PDF ; elle n'est pas découpée en
 * exercices : la recherche, la reconnaissance d'une photo et la correction ne
 * la connaissent pas (ce découpage reste un autre chantier).
 *
 * Les fichiers et la liste sont rangés par ajouts-store.ts ; ce module n'importe
 * que des voisins sans dépendance, pour que les tests le chargent avec `node`.
 */
import { CHAPTERS, type ChapterId, type CourseSubject, type OpenCourse } from "./openCourses";
import { COMPETITIONS, type CompetitionId, type OlympiadPaper, type PaperFile, type PaperLang } from "./olympiadPapers";
import { PDF_MATIERES, type PdfIndexYear, type PdfMatiere, type PdfSession } from "../annales-pdf";

// ── Limites ─────────────────────────────────────────────────────────────────

/** Poids maximal d'un PDF. Au-delà de 12 Mo, l'appli Android le télécharge elle-même. */
export const MAX_OCTETS = 40 * 1024 * 1024;
/** Taille d'un morceau d'envoi : sous la limite d'un Mo des serveurs web courants (nginx). */
export const MORCEAU_OCTETS = 512 * 1024;
/** En dessous : PDF vide (même seuil que le rag-service). */
export const MIN_OCTETS = 5_000;

export const ANNEE_MIN = 1990;
export function anneeMax(now = new Date()): number {
  return now.getFullYear() + 1;
}

// ── Types ───────────────────────────────────────────────────────────────────

export type Etat = "brouillon" | "publie";
export type TypeAjout = "cours" | "olympiade" | "annale";
export type Serie = "C" | "D";
export type SerieCours = Serie | "CD";
export type Mention = "nonofficiel" | "ressaisi";
export type ConcoursAjout = Exclude<CompetitionId, "bac">;

/** Un PDF envoyé : `id` nomme le fichier sur le serveur (fichiers/<id>.pdf) et change à chaque remplacement. */
export type FichierAjout = { id: string; octets: number; nom: string };

/** Un PDF d'annale : `public` est le nom canonique sous lequel l'élève l'ouvre, fixé à la première publication. */
export type FichierAnnale = FichierAjout & { public?: string };

type Commun = {
  id: string;
  etat: Etat;
  cree_le: string;
  modifie_le: string;
  publie_le?: string;
};

export type MetaCours = {
  type: "cours";
  titre: string;
  matiere: CourseSubject;
  chapitre: ChapterId;
  serie: SerieCours;
  pages?: number;
  /** Auteur affiché sous le cours (défaut : BacUp). */
  auteur?: string;
};

export type MetaOlympiade = {
  type: "olympiade";
  titre: string;
  titre_ar?: string;
  concours: ConcoursAjout;
  annee: number;
  langue: PaperLang;
  /** Site ou auteur d'origine, affiché « via … » (défaut : BacUp). */
  source?: string;
};

export type MetaAnnale = {
  type: "annale";
  matiere: PdfMatiere;
  serie: Serie;
  annee: number;
  session: PdfSession;
  mention: Mention | null;
};

export type Meta = MetaCours | MetaOlympiade | MetaAnnale;

export type CoursAjout = Commun & MetaCours & { fichier: FichierAjout };
export type OlympiadeAjout = Commun & MetaOlympiade & { sujet: FichierAjout; corrige?: FichierAjout };
export type AnnaleAjout = Commun & MetaAnnale & { sujet?: FichierAnnale; corrige?: FichierAnnale };
export type Ajout = CoursAjout | OlympiadeAjout | AnnaleAjout;

export type Catalogue = { version: 1; entrees: Ajout[] };

export const CATALOGUE_VIDE: Catalogue = { version: 1, entrees: [] };

// ── Libellés (admin et élèves) ──────────────────────────────────────────────

export const LIBELLE_TYPE: Record<TypeAjout, string> = {
  cours: "Cours",
  olympiade: "Olympiade",
  annale: "Annale du bac",
};

export const LIBELLE_MATIERE_ANNALE: Record<PdfMatiere, string> = {
  maths: "Maths",
  pc: "Physique-chimie",
  svt: "Sciences naturelles",
};

export const LIBELLE_SESSION: Record<PdfSession, string> = {
  normale: "session normale",
  complementaire: "session complémentaire",
};

export const CONCOURS_AJOUT: ConcoursAjout[] = COMPETITIONS.map((c) => c.id).filter(
  (id): id is ConcoursAjout => id !== "bac",
);

/** « Annale · Maths · Bac C 2026, session normale » : le titre d'une annale, pour l'admin. */
export function titreAnnale(m: MetaAnnale): string {
  return `${LIBELLE_MATIERE_ANNALE[m.matiere]} · Bac ${m.serie} ${m.annee}, ${LIBELLE_SESSION[m.session]}`;
}

export function titreAjout(e: Ajout): string {
  return e.type === "annale" ? titreAnnale(e) : e.titre;
}

/** Les PDF d'une entrée (pour les lister, les servir ou les mettre à la corbeille). */
export function fichiersDe(e: Ajout): FichierAjout[] {
  if (e.type === "cours") return [e.fichier];
  return [e.sujet, e.corrige].filter((f): f is FichierAjout => !!f);
}

// ── Contrôle des champs envoyés par l'admin ─────────────────────────────────

export type Resultat<T> = { ok: true; valeur: T } | { ok: false; erreurs: string[] };

const TEXTE_MAX = 160;

function texte(v: unknown): string {
  return typeof v === "string" ? v.replace(/\s+/g, " ").trim() : "";
}

function entier(v: unknown): number | null {
  const n = typeof v === "number" ? v : typeof v === "string" && v.trim() ? Number(v) : NaN;
  return Number.isInteger(n) ? n : null;
}

function anneeValide(v: unknown, erreurs: string[], now: Date): number {
  const a = entier(v);
  if (a === null || a < ANNEE_MIN || a > anneeMax(now)) {
    erreurs.push(`Année entre ${ANNEE_MIN} et ${anneeMax(now)}.`);
    return 0;
  }
  return a;
}

function titreValide(v: unknown, erreurs: string[], nom = "Le titre"): string {
  const t = texte(v);
  if (t.length < 3) erreurs.push(`${nom} est trop court.`);
  if (t.length > TEXTE_MAX) erreurs.push(`${nom} dépasse ${TEXTE_MAX} caractères.`);
  return t;
}

function optionnel(v: unknown, erreurs: string[], nom: string): string | undefined {
  const t = texte(v);
  if (!t) return undefined;
  if (t.length > TEXTE_MAX) erreurs.push(`${nom} dépasse ${TEXTE_MAX} caractères.`);
  return t;
}

/** Contrôle les champs d'un ajout (sans les fichiers) et les remet en forme. */
export function lireMeta(input: unknown, now = new Date()): Resultat<Meta> {
  const o = (input && typeof input === "object" ? input : {}) as Record<string, unknown>;
  const erreurs: string[] = [];

  if (o.type === "cours") {
    const titre = titreValide(o.titre, erreurs);
    const matiere = o.matiere as CourseSubject;
    const chapitre = CHAPTERS.find((c) => c.id === o.chapitre);
    if (!chapitre) erreurs.push("Choisis un chapitre.");
    else if (chapitre.subject !== matiere) erreurs.push("Ce chapitre n'est pas de cette matière.");
    const serie = o.serie as SerieCours;
    if (serie !== "C" && serie !== "D" && serie !== "CD") erreurs.push("Choisis la série : C, D ou les deux.");
    let pages: number | undefined;
    if (o.pages !== undefined && o.pages !== null && o.pages !== "") {
      const p = entier(o.pages);
      if (p === null || p < 1 || p > 2000) erreurs.push("Nombre de pages : un nombre entre 1 et 2000, ou vide.");
      else pages = p;
    }
    const auteur = optionnel(o.auteur, erreurs, "L'auteur");
    if (erreurs.length) return { ok: false, erreurs };
    return {
      ok: true,
      valeur: { type: "cours", titre, matiere, chapitre: chapitre!.id, serie, ...(pages ? { pages } : {}), ...(auteur ? { auteur } : {}) },
    };
  }

  if (o.type === "olympiade") {
    const titre = titreValide(o.titre, erreurs);
    const titre_ar = optionnel(o.titre_ar, erreurs, "Le titre en arabe");
    const concours = o.concours as ConcoursAjout;
    if (!CONCOURS_AJOUT.includes(concours)) erreurs.push("Choisis le concours.");
    const annee = anneeValide(o.annee, erreurs, now);
    const langue = o.langue as PaperLang;
    if (langue !== "FR" && langue !== "AR" && langue !== "EN") erreurs.push("Choisis la langue du sujet.");
    const source = optionnel(o.source, erreurs, "La source");
    if (erreurs.length) return { ok: false, erreurs };
    return {
      ok: true,
      valeur: { type: "olympiade", titre, ...(titre_ar ? { titre_ar } : {}), concours, annee, langue, ...(source ? { source } : {}) },
    };
  }

  if (o.type === "annale") {
    const matiere = o.matiere as PdfMatiere;
    if (!(matiere in PDF_MATIERES)) erreurs.push("Choisis la matière.");
    const serie = o.serie as Serie;
    if (serie !== "C" && serie !== "D") erreurs.push("Choisis la série : C ou D.");
    const annee = anneeValide(o.annee, erreurs, now);
    const session = o.session as PdfSession;
    if (session !== "normale" && session !== "complementaire") erreurs.push("Choisis la session.");
    const mention = o.mention === "nonofficiel" || o.mention === "ressaisi" ? o.mention : null;
    if (o.mention && !mention) erreurs.push("Mention inconnue.");
    if (erreurs.length) return { ok: false, erreurs };
    return { ok: true, valeur: { type: "annale", matiere, serie, annee, session, mention } };
  }

  return { ok: false, erreurs: ["Type inconnu : cours, olympiade ou annale."] };
}

/** Les fichiers qu'un ajout exige : le cours et le sujet d'olympiade sont obligatoires ; une annale en veut au moins un. */
export function fichiersManquants(e: Pick<Ajout, "type"> & Partial<Record<"fichier" | "sujet" | "corrige", unknown>>): string[] {
  if (e.type === "cours" && !e.fichier) return ["Ajoute le PDF du cours."];
  if (e.type === "olympiade" && !e.sujet) return ["Ajoute le PDF du sujet."];
  if (e.type === "annale" && !e.sujet && !e.corrige) return ["Ajoute le sujet, le corrigé, ou les deux."];
  return [];
}

// ── PDF ─────────────────────────────────────────────────────────────────────

/** Un PDF commence par « %PDF- » (la norme tolère jusqu'à 1 024 octets avant). */
export function estPdf(debut: Uint8Array): boolean {
  const sig = [0x25, 0x50, 0x44, 0x46, 0x2d]; // « %PDF- »
  for (let i = 0; i <= 1024 && i + sig.length <= debut.length; i++) {
    if (sig.every((b, k) => debut[i + k] === b)) return true;
  }
  return false;
}

/** Identifiants tirés au hasard : entrée (« a » + 12 hex) et fichier (24 hex). */
export const ID_ENTREE = /^a[0-9a-f]{12}$/;
export const ID_FICHIER = /^[0-9a-f]{24}$/;
export const ID_ENVOI = /^[0-9a-f]{24}$/;

/** Adresse publique d'un PDF de cours ou d'olympiade (relative : l'appli la préfixe par l'adresse du site). */
export function cheminFichier(f: FichierAjout): string {
  return `/api/bibliotheque/fichier/${f.id}.pdf`;
}

// ── Noms des annales ────────────────────────────────────────────────────────

/** « SVT_D_2026_sn_corrige_nonofficiel_2.pdf » : même forme que les PDF rangés par le rag-service. */
export function nomAnnale(m: MetaAnnale, kind: "sujet" | "corrige", n = 1): string {
  const tag = m.mention ? `_${m.mention}` : "";
  const suffix = n > 1 ? `_${n}` : "";
  const code = m.session === "complementaire" ? "sc" : "sn";
  return `${PDF_MATIERES[m.matiere].prefix}_${m.serie}_${m.annee}_${code}_${kind}${tag}${suffix}.pdf`;
}

/** Le premier nom libre (sans numéro, puis _2 à _9), ou null si les neuf sont pris. */
export function nomAnnaleLibre(m: MetaAnnale, kind: "sujet" | "corrige", pris: Set<string>): string | null {
  for (let n = 1; n <= 9; n++) {
    const nom = nomAnnale(m, kind, n);
    if (!pris.has(nom)) return nom;
  }
  return null;
}

/** Noms déjà donnés à des annales ajoutées (sauf celles de l'entrée `sauf`). */
export function nomsAnnalesPris(entrees: Ajout[], sauf?: string): Set<string> {
  const out = new Set<string>();
  for (const e of entrees) {
    if (e.type !== "annale" || e.id === sauf) continue;
    for (const f of [e.sujet, e.corrige]) if (f?.public) out.add(f.public);
  }
  return out;
}

type FichierIndex = { file: string; bytes?: number; v?: string; note?: Mention | null; url?: string; source?: string };
type IndexAnnees = { years: { annee: number; sessions: { session: PdfSession; sujets: FichierIndex[]; corriges: FichierIndex[] }[] }[] };

/**
 * Index des annales d'une matière et d'une série, complété par les annales
 * publiées depuis l'admin : chaque PDF prend place à son année et sa session,
 * après ceux de l'archive.
 */
export function avecAnnalesAjoutees<T extends IndexAnnees>(matiere: PdfMatiere, index: T, filiere: string, entrees: Ajout[]): T {
  const f = filiere.toUpperCase();
  const miens = entrees.filter(
    (e): e is AnnaleAjout => e.type === "annale" && e.etat === "publie" && e.matiere === matiere && e.serie === f,
  );
  if (miens.length === 0) return index;
  const years = index.years.map((y) => ({
    ...y,
    sessions: y.sessions.map((s) => ({ ...s, sujets: [...s.sujets], corriges: [...s.corriges] })),
  }));
  for (const e of miens) {
    let y = years.find((x) => x.annee === e.annee);
    if (!y) {
      y = { annee: e.annee, sessions: [] };
      years.push(y);
    }
    let s = y.sessions.find((x) => x.session === e.session);
    if (!s) {
      s = { session: e.session, sujets: [], corriges: [] };
      y.sessions.push(s);
    }
    for (const [kind, fichier] of [["sujets", e.sujet], ["corriges", e.corrige]] as const) {
      if (!fichier?.public) continue;
      const liste: FichierIndex[] = s[kind];
      if (liste.some((x) => x.file === fichier.public)) continue;
      liste.push({ file: fichier.public, bytes: fichier.octets, v: fichier.id, note: e.mention });
    }
  }
  years.sort((a, b) => b.annee - a.annee);
  for (const y of years) y.sessions.sort((a, b) => (a.session === b.session ? 0 : a.session === "normale" ? -1 : 1));
  return { ...index, years } as T;
}

/** Le PDF publié d'une annale ajoutée, pour un nom canonique ; null s'il n'y en a pas. */
export function annaleAjoutee(entrees: Ajout[], matiere: PdfMatiere, nom: string): FichierAnnale | null {
  for (const e of entrees) {
    if (e.type !== "annale" || e.etat !== "publie" || e.matiere !== matiere) continue;
    for (const f of [e.sujet, e.corrige]) if (f?.public === nom) return f;
  }
  return null;
}

// ── Bibliothèque : cours et olympiades publiés ──────────────────────────────

const NOTE_SERIE: Record<SerieCours, { fr: string; ar: string }> = {
  C: { fr: "Terminale C", ar: "السنة النهائية C" },
  D: { fr: "Terminale D", ar: "السنة النهائية D" },
  CD: { fr: "Terminale C et D", ar: "السنة النهائية C و D" },
};

/** Un cours ajouté, sous la forme des cours du catalogue. */
export function versCours(e: CoursAjout): OpenCourse {
  const s = NOTE_SERIE[e.serie];
  const auteur = e.auteur || "BacUp";
  return {
    id: `ajout-${e.id}`,
    chapters: [e.chapitre],
    title: e.titre,
    author: auteur,
    source: auteur,
    url: cheminFichier(e.fichier),
    format: "pdf",
    level: "lycee",
    note: {
      fr: e.pages ? `${s.fr} · ${e.pages} pages.` : `${s.fr}.`,
      ar: e.pages ? `${s.ar} · ${e.pages} صفحة.` : `${s.ar}.`,
    },
  };
}

/** Un sujet d'olympiade ajouté, sous la forme des sujets du catalogue. */
export function versOlympiade(e: OlympiadeAjout): OlympiadPaper {
  const files: PaperFile[] = [
    { kind: "sujet", lang: e.langue, url: cheminFichier(e.sujet) },
  ];
  if (e.corrige) files.push({ kind: "corrige", lang: e.langue, url: cheminFichier(e.corrige) });
  return {
    id: `ajout-${e.id}`,
    competition: e.concours,
    year: e.annee,
    title: { fr: e.titre, ar: e.titre_ar || e.titre },
    source: e.source || "BacUp",
    files,
  };
}

/** Ce que la Bibliothèque reçoit : les cours et les olympiades publiés, les plus récents d'abord. */
export type AjoutsPublics = { cours: OpenCourse[]; olympiades: OlympiadPaper[] };

export function ajoutsPublics(entrees: Ajout[]): AjoutsPublics {
  const publies = entrees
    .filter((e) => e.etat === "publie")
    .sort((a, b) => (b.publie_le ?? "").localeCompare(a.publie_le ?? ""));
  return {
    cours: publies.filter((e): e is CoursAjout => e.type === "cours").map(versCours),
    olympiades: publies.filter((e): e is OlympiadeAjout => e.type === "olympiade").map(versOlympiade),
  };
}

/** Le fichier d'un cours ou d'une olympiade publiés, pour son identifiant ; null sinon (brouillon, annale, inconnu). */
export function fichierPublie(entrees: Ajout[], id: string): FichierAjout | null {
  for (const e of entrees) {
    if (e.etat !== "publie" || e.type === "annale") continue;
    const f = fichiersDe(e).find((x) => x.id === id);
    if (f) return f;
  }
  return null;
}
