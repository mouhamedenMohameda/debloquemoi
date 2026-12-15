/**
 * Cours libres en français, rangés par les 12 chapitres du bac C et D.
 *
 * Source : le document « Banque de cours libres BacUp : un cours par chapitre
 * du bac C et D » (15 décembre 2026). Chaque entrée est un LIEN vers le cours
 * d'origine, jamais une copie : l'auteur, la source et la licence sont
 * affichés sur chaque fiche, comme les licences Creative Commons le demandent.
 *
 * Licences vérifiées le 15 décembre 2026 sur la page qui sert chaque fichier :
 * - Frédéric Junier : frederic-junier.org indique « Tous les documents de ce
 *   site sont sous licence CC BY 4.0 » (son dépôt GitHub est en CC BY-SA 4.0) ;
 * - Wikiversité : CC BY-SA 4.0 ;
 * - Ismaël Bouya (immae.eu) : CC BY-SA 4.0 ;
 * - OpenStax « Algèbre et trigonométrie » sur LibreTexts : CC BY 4.0
 *   (traduction automatique de l'anglais).
 *
 * Pas de cours en arabe ici : aucun cours libre en arabe n'a été retenu.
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
  licence: CourseLicence;
  url: string;
  format: "pdf" | "web";
  level: CourseLevel;
  /** Une remarque utile, quand il y en a une. */
  note?: Record<Loc, string>;
};

const JUNIER = { author: "Frédéric Junier", source: "frederic-junier.org", licence: "CC BY 4.0", format: "pdf", level: "lycee" } as const;
const WIKIV = { author: "Contributeurs de Wikiversité", source: "Wikiversité", licence: "CC BY-SA 4.0", format: "web", level: "lycee" } as const;
const BOUYA = { author: "Ismaël Bouya", source: "immae.eu (cours de MPSI)", licence: "CC BY-SA 4.0", format: "pdf", level: "prepa" } as const;
const OPENSTAX = {
  author: "OpenStax (Jay Abramson)",
  source: "LibreTexts",
  licence: "CC BY 4.0",
  format: "web",
  level: "lycee",
  note: {
    fr: "Traduction automatique de l'anglais : quelques titres et mots restent mal traduits.",
    ar: "ترجمة آلية من الإنجليزية: بعض العناوين والكلمات مترجمة بشكل سيئ.",
  },
} as const;

const junier = (file: string) => `https://frederic-junier.org/TS2021/Cours/${file}`;
const wikiv = (page: string) => `https://fr.wikiversity.org/wiki/${encodeURIComponent(page.replace(/ /g, "_"))}`;
const bouya = (path: string) => `https://www.immae.eu/cours/mpsi/mathematiques/${path}.pdf`;
const openstax = (chapter: string) =>
  `https://query.libretexts.org/Francais/Livre_%3A_Algebre_et_trigonometrie_(OpenStax)/${chapter}`;

const OLD_PROGRAMME = {
  fr: "Écrit pour l'ancien programme français, mais le contenu reste juste.",
  ar: "مكتوب للبرنامج الفرنسي القديم، لكن المحتوى صحيح.",
};
const PREPA = {
  fr: "Niveau prépa : plus complet que le bac, à garder pour approfondir.",
  ar: "مستوى الأقسام التحضيرية: أشمل من الباك، للتعمق.",
};

export const OPEN_COURSES: OpenCourse[] = [
  // ── Logarithme et exponentielle ──────────────────────────────────────────
  { id: "junier-logarithme", chapters: ["logexp"], title: "Logarithme népérien", ...JUNIER, url: junier("TerminaleSpecialite-logarithme-Cours2020-V1-Web.pdf") },
  { id: "wikiv-logarithme", chapters: ["logexp"], title: "Fonction logarithme", ...WIKIV, url: wikiv("Fonction logarithme"), note: OLD_PROGRAMME },
  { id: "wikiv-exponentielle", chapters: ["logexp"], title: "Fonction exponentielle", ...WIKIV, url: wikiv("Fonction exponentielle") },
  { id: "openstax-explog", chapters: ["logexp"], title: "Fonctions exponentielles et logarithmiques", ...OPENSTAX, url: openstax("06%3A_Fonctions_exponentielles_et_logarithmiques") },

  // ── Similitudes et transformations ───────────────────────────────────────
  { id: "wikiv-similitude", chapters: ["similitudes"], title: "Similitude", ...WIKIV, url: wikiv("Similitude"), note: { fr: "Une introduction courte : le cours complet reste à écrire.", ar: "مدخل قصير: الدرس الكامل لم يُكتب بعد." } },
  { id: "wikiv-barycentre", chapters: ["similitudes"], title: "Barycentre", ...WIKIV, url: wikiv("Barycentre") },
  { id: "bouya-geometrie-euclidienne", chapters: ["similitudes", "espace"], title: "Géométrie dans un espace affine euclidien", ...BOUYA, url: bouya("algebre_geometrie/19"), note: PREPA },

  // ── Intégration et primitives ────────────────────────────────────────────
  { id: "junier-calcul-integral", chapters: ["integration"], title: "Calcul intégral", ...JUNIER, url: junier("TermSpe-CalculIntegralCours20V1-professeur-Web.pdf") },
  { id: "junier-primitives-equadiff", chapters: ["integration", "equadiff"], title: "Primitives et équations différentielles", ...JUNIER, url: junier("TerminaleSpecialite-PrimitivesEquaDiff-Cours-2020-V1-Web.pdf") },
  { id: "wikiv-integration", chapters: ["integration"], title: "Intégration en mathématiques", ...WIKIV, url: wikiv("Intégration en mathématiques") },
  { id: "bouya-integrale-segment", chapters: ["integration"], title: "Intégrale sur un segment d'une fonction continue par morceaux", ...BOUYA, url: bouya("analyse/02"), note: PREPA },
  { id: "bouya-integrale-derivation", chapters: ["integration"], title: "Intégrale d'une fonction continue sur un segment et dérivation", ...BOUYA, url: bouya("analyse/04"), note: PREPA },

  // ── Limites, continuité, étude de fonctions ──────────────────────────────
  { id: "junier-limites", chapters: ["fonctions"], title: "Limites de fonctions", ...JUNIER, url: junier("TerminaleSpecialite-Limites-Cours-2020-V1-Web.pdf") },
  { id: "junier-continuite", chapters: ["fonctions"], title: "Continuité", ...JUNIER, url: junier("TerminaleSpecialite-Continuite-Cours-2020-V1-Web.pdf") },
  { id: "junier-derivation", chapters: ["fonctions"], title: "Dérivation et convexité", ...JUNIER, url: junier("TerminaleSpecialite-DerivationConvexite-Cours-2020-V1-Web.pdf") },
  { id: "bouya-limite", chapters: ["fonctions"], title: "Limite en un point", ...BOUYA, url: bouya("analyse_reelle_complexe/07"), note: PREPA },
  { id: "bouya-continuite", chapters: ["fonctions"], title: "Fonctions continues", ...BOUYA, url: bouya("analyse_reelle_complexe/08"), note: PREPA },
  { id: "bouya-derivation", chapters: ["fonctions"], title: "Dérivation", ...BOUYA, url: bouya("analyse_reelle_complexe/09"), note: PREPA },

  // ── Nombres complexes ────────────────────────────────────────────────────
  { id: "wikiv-complexes", chapters: ["complexes"], title: "Nombres complexes", ...WIKIV, url: wikiv("Nombres complexes") },
  { id: "bouya-complexes", chapters: ["complexes"], title: "Les complexes", ...BOUYA, url: bouya("analyse_reelle_complexe/03"), note: PREPA },

  // ── Suites numériques ────────────────────────────────────────────────────
  { id: "junier-suites-recurrence", chapters: ["suites"], title: "Suites et raisonnement par récurrence", ...JUNIER, url: junier("TerminaleSpecialite-SuitesRecurrence-Cours-2020-V1-Web.pdf") },
  { id: "junier-suites-limites", chapters: ["suites"], title: "Limites de suites", ...JUNIER, url: junier("TerminaleSpecialite-SuitesLimites-Cours-2020-V1-Web.pdf") },
  { id: "bouya-suites", chapters: ["suites"], title: "Suites réelles", ...BOUYA, url: bouya("analyse_reelle_complexe/02"), note: PREPA },
  { id: "openstax-suites-probas", chapters: ["suites", "probabilites"], title: "Séquences, probabilités et théorie du comptage", ...OPENSTAX, url: openstax("13%3A_S%C3%A9quences%2C_probabilit%C3%A9s_et_th%C3%A9orie_du_comptage") },

  // ── Coniques ─────────────────────────────────────────────────────────────
  { id: "bouya-coniques", chapters: ["coniques"], title: "Coniques", ...BOUYA, url: bouya("analyse/07"), note: { fr: "Niveau prépa : foyer, directrice, excentricité, réduction. Le plus complet.", ar: "مستوى الأقسام التحضيرية: البؤرة والدليل والاختلاف المركزي. الأشمل." } },
  { id: "openstax-geometrie-analytique", chapters: ["coniques"], title: "Géométrie analytique (ellipse, hyperbole, parabole)", ...OPENSTAX, url: openstax("12%3A_G%C3%A9om%C3%A9trie_analytique"), note: { fr: "Plus simple, mais sans directrice ni excentricité. Traduction automatique.", ar: "أبسط، لكن بدون الدليل والاختلاف المركزي. ترجمة آلية." } },

  // ── Arithmétique ─────────────────────────────────────────────────────────
  { id: "wikiv-arithmetique", chapters: ["arithmetique"], title: "Arithmétique (5 chapitres, 12 séries d'exercices)", ...WIKIV, url: wikiv("Arithmétique") },
  { id: "bouya-arithmetique", chapters: ["arithmetique"], title: "Arithmétique dans Z", ...BOUYA, url: bouya("algebre_geometrie/04"), note: PREPA },

  // ── Probabilités ─────────────────────────────────────────────────────────
  { id: "junier-combinatoire", chapters: ["probabilites"], title: "Combinatoire et dénombrement", ...JUNIER, url: junier("TerminaleSpecialite-Combinatoire-Cours2020V1-Web.pdf") },
  { id: "junier-loi-binomiale", chapters: ["probabilites"], title: "Loi binomiale", ...JUNIER, url: junier("TerminaleSpecialite-loibinomiale-Cours2020-V1-Web.pdf") },
  { id: "junier-sommes-va", chapters: ["probabilites"], title: "Sommes de variables aléatoires", ...JUNIER, url: junier("TerminaleSpecialite-SommesVariablesAl%C3%A9atoires-Cours-2020-V1-Web.pdf") },
  { id: "wikiv-va-discrete", chapters: ["probabilites"], title: "Variable aléatoire discrète", ...WIKIV, url: wikiv("Variable aléatoire discrète") },
  { id: "bouya-denombrement", chapters: ["probabilites"], title: "Dénombrement", ...BOUYA, url: bouya("base/06"), note: PREPA },

  // ── Équations différentielles ────────────────────────────────────────────
  { id: "wikiv-equadiff", chapters: ["equadiff"], title: "Équation différentielle linéaire (ordres un et deux)", ...WIKIV, url: wikiv("Équation différentielle linéaire"), note: { fr: "Niveau supérieur pour le second ordre.", ar: "المستوى العالي بالنسبة للرتبة الثانية." } },
  { id: "bouya-equadiff", chapters: ["equadiff"], title: "Équations différentielles", ...BOUYA, url: bouya("analyse/06"), note: PREPA },

  // ── Géométrie dans l'espace ──────────────────────────────────────────────
  { id: "junier-espace-vecteurs", chapters: ["espace"], title: "Vecteurs de l'espace", ...JUNIER, url: junier("TerminaleSpecialite-EspaceVecteurs-Cours-2020-V1-Web.pdf") },
  { id: "junier-espace-orthogonalite", chapters: ["espace"], title: "Orthogonalité dans l'espace", ...JUNIER, url: junier("TerminaleSpecialite-EspaceOrthogonalite-Cours-2020-V1-Web.pdf") },
  { id: "bouya-espaces-affines", chapters: ["espace"], title: "Espaces affines", ...BOUYA, url: bouya("algebre_geometrie/18"), note: PREPA },

  // ── Statistiques à deux variables ────────────────────────────────────────
  { id: "wikiv-stats2", chapters: ["stats"], title: "Statistique à deux variables", ...WIKIV, url: wikiv("Statistique à deux variables") },
];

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

/** « Frédéric Junier · CC BY 4.0 » : le crédit affiché sous chaque cours. */
export function creditLine(c: OpenCourse): string {
  return `${c.author} · ${c.licence}`;
}
