/**
 * Cours en français, rangés par les 12 chapitres du bac C et D.
 *
 * D'abord les cours BacUp (un par chapitre, sauf « Limites, continuité, étude
 * de fonctions » qui en a deux), hébergés sur le site BacUp
 * (bac.radar-mr.com/static/cours/). Ils n'ont pas de licence libre : la fiche
 * n'affiche que « BacUp ». Ensuite les cours libres d'autres auteurs.
 *
 * Règle (demande de l'élève, 15 décembre 2026) : uniquement des fichiers PDF
 * en lien direct, qui s'ouvrent sans mot de passe, de niveau lycée. Pas de
 * page web (Wikiversité, LibreTexts) et pas de cours de prépa (immae.eu).
 *
 * Chaque entrée est un LIEN vers le PDF d'origine, jamais une copie : l'auteur,
 * la source et la licence sont affichés sur chaque fiche, comme les licences
 * Creative Commons le demandent.
 *
 * Vérifié le 15 décembre 2026 :
 * - Les cours de Frédéric Junier publiés sur frederic-junier.org sont protégés
 *   par un mot de passe (sa page de progression le dit) : ils sont exclus.
 * - Ses versions « avec preuves » publiées sur GitHub Pages
 *   (frederic-junier.github.io/Terminale-Spe-Maths) s'ouvrent sans mot de
 *   passe et leur texte se lit. Le dépôt GitHub est sous CC BY-SA 4.0.
 *   Seuls trois cours complets y sont publiés.
 *
 * Avec les cours BacUp, chacun des 12 chapitres a au moins un cours.
 */

export type ChapterId =
  | "logexp"
  | "similitudes"
  | "integration"
  | "fonctions"
  | "complexes"
  | "suites"
  | "coniques"
  | "arithmetique"
  | "probabilites"
  | "equadiff"
  | "espace"
  | "stats";

type Loc = "fr" | "ar";

/** Les 12 chapitres, du plus fréquent au bac au plus rare (annales C 2001-2021 et D 2010-2026). */
export const CHAPTERS: { id: ChapterId; label: Record<Loc, string> }[] = [
  { id: "logexp", label: { fr: "Logarithme et exponentielle", ar: "اللوغاريتم والدالة الأسية" } },
  { id: "similitudes", label: { fr: "Similitudes et transformations", ar: "التشابهات والتحويلات" } },
  { id: "integration", label: { fr: "Intégration et primitives", ar: "التكامل والدوال الأصلية" } },
  { id: "fonctions", label: { fr: "Limites, continuité, étude de fonctions", ar: "النهايات والاستمرارية ودراسة الدوال" } },
  { id: "complexes", label: { fr: "Nombres complexes", ar: "الأعداد المركبة" } },
  { id: "suites", label: { fr: "Suites numériques", ar: "المتتاليات العددية" } },
  { id: "coniques", label: { fr: "Coniques", ar: "المخروطيات" } },
  { id: "arithmetique", label: { fr: "Arithmétique", ar: "الحسابيات" } },
  { id: "probabilites", label: { fr: "Probabilités", ar: "الاحتمالات" } },
  { id: "equadiff", label: { fr: "Équations différentielles", ar: "المعادلات التفاضلية" } },
  { id: "espace", label: { fr: "Géométrie dans l'espace", ar: "الهندسة في الفضاء" } },
  { id: "stats", label: { fr: "Statistiques à deux variables", ar: "الإحصاء بمتغيرين" } },
];

export type CourseLicence = "CC BY 4.0" | "CC BY-SA 4.0";

export const LICENCE_URL: Record<CourseLicence, string> = {
  "CC BY 4.0": "https://creativecommons.org/licenses/by/4.0/deed.fr",
  "CC BY-SA 4.0": "https://creativecommons.org/licenses/by-sa/4.0/deed.fr",
};

/** Niveau du cours par rapport au bac C/D. */
export type CourseLevel = "lycee" | "prepa";

export type OpenCourse = {
  id: string;
  chapters: ChapterId[];
  /** Titre du cours tel que l'auteur l'a écrit (en français). */
  title: string;
  author: string;
  /** Site qui sert le fichier, affiché « via … ». */
  source: string;
  /** Licence libre du cours d'un autre auteur ; absente pour les cours BacUp. */
  licence?: CourseLicence;
  url: string;
  format: "pdf" | "web";
  level: CourseLevel;
  /** Une remarque utile, quand il y en a une. */
  note?: Record<Loc, string>;
};

/** Les cours BacUp, servis par le site BacUp sous /static/cours/. */
export const BACUP_COURSES_BASE = "https://bac.radar-mr.com/static/cours/";

type Series = "C" | "D" | "CD";
const SERIES_NOTE: Record<Series, Record<Loc, string>> = {
  C: { fr: "Terminale C", ar: "السنة النهائية C" },
  D: { fr: "Terminale D", ar: "السنة النهائية D" },
  CD: { fr: "Terminale C et D", ar: "السنة النهائية C و D" },
};

function bacup(file: string, chapter: ChapterId, title: string, series: Series, pages: number): OpenCourse {
  return {
    id: `bacup-${file}`,
    chapters: [chapter],
    title,
    author: "BacUp",
    source: "BacUp",
    url: `${BACUP_COURSES_BASE}${file}-bacup.pdf`,
    format: "pdf",
    level: "lycee",
    note: {
      fr: `Le cours, les méthodes et les vrais sujets du bac mauritanien. ${SERIES_NOTE[series].fr} · ${pages} pages.`,
      ar: `الدرس والطرق ومواضيع الباك الموريتاني الحقيقية. ${SERIES_NOTE[series].ar} · ${pages} صفحة.`,
    },
  };
}

/** Les 13 cours BacUp (titres et pages lus dans les PDF du 16 décembre 2026). */
export const BACUP_COURSES: OpenCourse[] = [
  bacup("fonctions-ln-exp", "logexp", "Fonctions ln et exp", "CD", 21),
  bacup("similitudes-isometries", "similitudes", "Similitudes et isométries", "C", 19),
  bacup("calcul-integral", "integration", "Calcul intégral", "CD", 15),
  bacup("limites-continuite", "fonctions", "Limites et continuité", "CD", 15),
  bacup("etude-de-fonctions", "fonctions", "Étude de fonctions", "CD", 18),
  bacup("nombres-complexes", "complexes", "Nombres complexes", "CD", 22),
  bacup("suites-numeriques", "suites", "Suites numériques", "CD", 17),
  bacup("coniques", "coniques", "Coniques", "CD", 19),
  bacup("arithmetique", "arithmetique", "Arithmétique", "C", 17),
  bacup("probabilites", "probabilites", "Probabilités", "D", 18),
  bacup("equations-differentielles", "equadiff", "Équations différentielles", "CD", 14),
  bacup("geometrie-espace", "espace", "Géométrie dans l'espace", "CD", 16),
  bacup("statistique-deux-variables", "stats", "Statistique à deux variables", "D", 16),
];

const JUNIER_GH = {
  author: "Frédéric Junier",
  source: "frederic-junier.github.io",
  licence: "CC BY-SA 4.0",
  format: "pdf",
  level: "lycee",
  note: {
    fr: "Programme français de Terminale spécialité, version avec les preuves.",
    ar: "برنامج السنة النهائية الفرنسي (تخصص الرياضيات)، نسخة مع البراهين.",
  },
} as const;

const junierGh = (path: string) => `https://frederic-junier.github.io/Terminale-Spe-Maths/${path}`;

export const OPEN_COURSES: OpenCourse[] = [
  // Les cours BacUp d'abord : à niveau égal, l'ordre du catalogue décide.
  ...BACUP_COURSES,

  // ── Limites, continuité, étude de fonctions ──────────────────────────────
  {
    id: "junier-limites",
    chapters: ["fonctions"],
    title: "Limites de fonctions",
    ...JUNIER_GH,
    url: junierGh("LimitesFonctions/TerminaleSpecialite-Limites-Cours-2020-V1.pdf.pdf"),
  },
  {
    id: "junier-derivation",
    chapters: ["fonctions"],
    title: "Compléments sur la dérivation et convexité",
    ...JUNIER_GH,
    url: junierGh("Derivation-Convexite/TerminaleSpecialite-DerivationConvexite-Cours-2020-V1.pdf.pdf"),
  },

  // ── Suites numériques ────────────────────────────────────────────────────
  {
    id: "junier-suites-recurrence",
    chapters: ["suites"],
    title: "Suites et raisonnement par récurrence",
    ...JUNIER_GH,
    url: junierGh("SuitesRecurrence/TerminaleSpecialite-SuitesRecurrence-Cours-2020-V1.pdf.pdf"),
  },
];

/** Les chapitres qui ont au moins un cours, dans l'ordre de CHAPTERS. */
export function chaptersWithCourses(items: OpenCourse[] = OPEN_COURSES): ChapterId[] {
  return CHAPTERS.map((c) => c.id).filter((id) => items.some((c) => c.chapters.includes(id)));
}

const chapterRank = (id: ChapterId) => CHAPTERS.findIndex((c) => c.id === id);

/**
 * Les cours d'un chapitre (ou de tous, rangés par chapitre) : d'abord le
 * niveau lycée, puis la prépa ; à niveau égal, l'ordre du catalogue.
 */
export function coursesFor(chapter: ChapterId | null, items: OpenCourse[] = OPEN_COURSES): OpenCourse[] {
  const list = items.filter((c) => !chapter || c.chapters.includes(chapter));
  return list
    .map((c, i) => ({ c, i }))
    .sort(
      (a, b) =>
        (chapter ? 0 : chapterRank(a.c.chapters[0]) - chapterRank(b.c.chapters[0])) ||
        (a.c.level === b.c.level ? 0 : a.c.level === "lycee" ? -1 : 1) ||
        a.i - b.i,
    )
    .map(({ c }) => c);
}

/** « Frédéric Junier · CC BY 4.0 », ou « BacUp » seul : le crédit affiché sous chaque cours. */
export function creditLine(c: OpenCourse): string {
  return c.licence ? `${c.author} · ${c.licence}` : c.author;
}
