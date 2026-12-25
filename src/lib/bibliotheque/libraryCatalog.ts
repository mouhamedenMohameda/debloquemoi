// Copie de lib/libraryCatalog.ts de l'appli (branche mobile) : reporter toute modification des deux côtés.
/**
 * Catalogue de la Bibliothèque BacUp : ressources gratuites en ligne pour le
 * bac C/D et les olympiades.
 *
 * Règles (voir le document « Bibliothèque gratuite BacUp », déc. 2026) :
 * - on met un LIEN vers la source, jamais une copie de son contenu ;
 * - le nom de la source reste visible sur chaque fiche ;
 * - le catalogue est livré avec l'appli : il se parcourt sans connexion,
 *   seule l'ouverture d'une ressource consomme des données.
 *
 * - uniquement des fichiers PDF en lien direct, qui s'ouvrent sans mot de
 *   passe, de niveau lycée : pas de site web, pas de vidéo, pas de livre de
 *   prépa (demande de l'élève, 15 décembre 2026).
 *
 * Pour ajouter une ressource : une entrée de plus dans LIBRARY, avec un `id`
 * unique et l'adresse d'un PDF vérifiée à la main. Les tests
 * (lib/library.test.ts) contrôlent les champs obligatoires, les adresses https
 * et le format PDF.
 *
 * Les sujets d'olympiades et du bac, fichier par fichier, sont dans
 * lib/olympiadPapers.ts et lib/bacPapers.ts. Adresses vérifiées le
 * 15 décembre 2026.
 */

export type LibraryTrack = "bac" | "olympiades";

/** Rubriques : Bac C/D (comprendre → s'entraîner → sujets) et olympiades (parcours). */
export type LibrarySection = "comprendre" | "entrainer" | "sujets" | "debuter" | "themes" | "concours";

export type LibraryKind = "video" | "cours" | "exercices" | "sujets" | "guide";
export type LibraryFormat = "pdf" | "web" | "video";
export type LibraryLang = "FR" | "AR" | "EN";

export type Bilingual = { fr: string; ar: string };

export type LibraryResource = {
  id: string;
  track: LibraryTrack;
  section: LibrarySection;
  /** Titre écrit par BacUp. */
  title: Bilingual;
  /** Une ligne de conseil : quand et pourquoi l'ouvrir. */
  advice: Bilingual;
  /** Nom de la source, toujours affiché (« via … »). */
  source: string;
  url: string;
  langs: LibraryLang[];
  kinds: LibraryKind[];
  format: LibraryFormat;
  /** Avec corrigés ou solutions. */
  corrected: boolean;
  /** Intérêt, de 1 à 5. */
  stars: 1 | 2 | 3 | 4 | 5;
  /** Série visée quand la ressource ne vaut que pour une série. */
  filieres?: ("C" | "D")[];
  /** Nombre de pages d'un PDF, quand on l'a compté. */
  pages?: number;
  /** Années couvertes : « PAMO 2015 » trouve la fiche PAMO 2000 à 2019. */
  years?: [number, number];
  /** Mots en plus pour la recherche (chapitres, concours…). */
  keywords?: string[];
};

export const SECTION_ORDER: Record<LibraryTrack, LibrarySection[]> = {
  bac: ["comprendre", "entrainer", "sujets"],
  olympiades: ["debuter", "themes", "concours"],
};

export const LIBRARY: LibraryResource[] = [
  // ── Bac C/D · Recueils de sujets corrigés ─────────────────────────────────
  {
    id: "sigmaths-bac-c",
    track: "bac",
    section: "sujets",
    title: { fr: "Annales du bac C et TMGM 2000 à 2012, corrigées", ar: "حوليات باك C و TMGM من 2000 إلى 2012 مع التصحيح" },
    advice: {
      fr: "Le recueil de l'IPN : sessions normales et complémentaires, chaque sujet suivi de son corrigé.",
      ar: "مجموعة المعهد التربوي الوطني: الدورات العادية والتكميلية، كل موضوع متبوع بتصحيحه.",
    },
    source: "Sigmaths",
    url: "https://sigmaths.net/bac2/mauritanie/baccmaths.pdf",
    langs: ["FR"],
    kinds: ["sujets"],
    format: "pdf",
    corrected: true,
    stars: 5,
    filieres: ["C"],
    pages: 195,
    years: [2000, 2012],
    keywords: ["mauritanie", "annales", "ipn", "série c", "tmgm"],
  },
  {
    id: "sigmaths-bac-d",
    track: "bac",
    section: "sujets",
    title: { fr: "Annales du bac D 2005 à 2014, corrigées", ar: "حوليات باك D من 2005 إلى 2014 مع التصحيح" },
    advice: {
      fr: "Sujets mauritaniens de la série D avec corrigés. Le texte est scanné : vérifie les formules peu lisibles.",
      ar: "مواضيع موريتانية لشعبة D مع التصحيح. النص ممسوح ضوئياً: تحقّق من المعادلات غير الواضحة.",
    },
    source: "Sigmaths",
    url: "https://sigmaths.net/bac2/mauritanie/annale_serie_D_2005-2014_corr.pdf",
    langs: ["FR"],
    kinds: ["sujets"],
    format: "pdf",
    corrected: true,
    stars: 5,
    filieres: ["D"],
    years: [2005, 2014],
    keywords: ["mauritanie", "annales", "série d"],
  },
];
