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
 * Pour ajouter une ressource : une entrée de plus dans LIBRARY, avec un `id`
 * unique et une adresse vérifiée à la main. Les tests (lib/library.test.ts)
 * contrôlent les champs obligatoires et les adresses https.
 *
 * Adresses vérifiées le 15 décembre 2026. Mathraining est laissé de côté tant
 * qu'on n'a pas confirmé qu'il est gratuit.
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
  // ── Bac C/D · Comprendre ───────────────────────────────────────────────────
  {
    id: "maths-et-tiques",
    track: "bac",
    section: "comprendre",
    title: { fr: "Cours courts et vidéos, chapitre par chapitre", ar: "دروس قصيرة وفيديوهات، درساً بدرس" },
    advice: {
      fr: "Le meilleur point de départ quand tu n'as pas compris le cours.",
      ar: "أفضل بداية عندما لا تفهم الدرس.",
    },
    source: "Maths et Tiques (Yvan Monka)",
    url: "https://www.maths-et-tiques.fr/index.php/cours-maths",
    langs: ["FR"],
    kinds: ["cours", "video"],
    format: "web",
    corrected: true,
    stars: 5,
    keywords: ["suites", "limites", "dérivée", "fonction", "logarithme", "exponentielle", "intégrale", "complexes", "probabilités", "vidéo"],
  },
  {
    id: "khan-academy",
    track: "bac",
    section: "comprendre",
    title: { fr: "Cours et exercices interactifs", ar: "دروس وتمارين تفاعلية" },
    advice: {
      fr: "Très clair pour revoir une notion de base, mais pas collé au programme C/D.",
      ar: "واضح جداً لمراجعة مفهوم أساسي، لكنه لا يتبع برنامج C/D بدقة.",
    },
    source: "Khan Academy",
    url: "https://fr.khanacademy.org/math",
    langs: ["FR"],
    kinds: ["cours", "video", "exercices"],
    format: "web",
    corrected: true,
    stars: 4,
    keywords: ["rappels", "bases", "trigonométrie", "vidéo"],
  },
  {
    id: "exo7",
    track: "bac",
    section: "comprendre",
    title: { fr: "349 vidéos de cours et d'exercices", ar: "349 فيديو دروس وتمارين" },
    advice: {
      fr: "Niveau université : pour les plus avancés, ou pour prendre de l'avance.",
      ar: "مستوى جامعي: للمتفوقين أو لمن يريد التقدّم.",
    },
    source: "Exo7 (Université de Lille)",
    url: "https://pod.univ-lille.fr/exo7/",
    langs: ["FR"],
    kinds: ["video", "cours"],
    format: "video",
    corrected: true,
    stars: 2,
    keywords: ["arithmétique", "dérivées", "déterminants", "université"],
  },

  // ── Bac C/D · S'entraîner ──────────────────────────────────────────────────
  {
    id: "reviserbac",
    track: "bac",
    section: "entrainer",
    title: { fr: "381 sujets du bac tunisien corrigés", ar: "381 موضوع باكالوريا تونسية مع التصحيح" },
    advice: {
      fr: "Proche de la série C : un grand volume de sujets pour t'entraîner. Une partie du site est payante.",
      ar: "قريب من شعبة C: عدد كبير من المواضيع للتدرّب. جزء من الموقع مدفوع.",
    },
    source: "ReviserBac",
    url: "https://www.reviserbac.tn/en/section/mathematiques",
    langs: ["FR"],
    kinds: ["sujets", "exercices"],
    format: "web",
    corrected: true,
    stars: 4,
    years: [2009, 2026],
    keywords: ["tunisie", "annales", "pdf"],
  },
  {
    id: "9rayti",
    track: "bac",
    section: "entrainer",
    title: { fr: "Cours, devoirs et examens corrigés du bac marocain", ar: "دروس وفروض وامتحانات مصححة للباكالوريا المغربية" },
    advice: {
      fr: "Utile si tu travailles en arabe : bac sciences maths, avec corrigés.",
      ar: "مفيد إذا كنت تدرس بالعربية: باكالوريا العلوم الرياضية مع التصحيح.",
    },
    source: "9rayti",
    url: "https://www.9rayti.com/lycee/b-sciences-mathmatique-b",
    langs: ["AR", "FR"],
    kinds: ["cours", "exercices", "sujets"],
    format: "web",
    corrected: true,
    stars: 3,
    keywords: ["maroc", "arabe", "devoirs"],
  },
  {
    id: "euler-bac",
    track: "bac",
    section: "entrainer",
    title: { fr: "Exercices de la Pépinière, pour les terminales fortes", ar: "تمارين «المشتل» لتلاميذ النهائي المتفوقين" },
    advice: {
      fr: "Énoncés avec éléments de solution : le pont entre le bac et les olympiades.",
      ar: "نصوص مع عناصر الحل: الجسر بين الباكالوريا والأولمبياد.",
    },
    source: "Euler, Académie de Versailles",
    url: "https://euler.ac-versailles.fr/",
    langs: ["FR"],
    kinds: ["exercices"],
    format: "web",
    corrected: true,
    stars: 4,
    keywords: ["pépinière", "concours général", "défi"],
  },

  // ── Bac C/D · Sujets de bac ────────────────────────────────────────────────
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

  // ── Olympiades · Débuter ───────────────────────────────────────────────────
  {
    id: "animath-valbonne",
    track: "olympiades",
    section: "debuter",
    title: { fr: "Le cours complet du stage olympique Animath", ar: "الدرس الكامل لتربّص الأولمبياد Animath" },
    advice: {
      fr: "Récurrence, tiroirs, invariants, dénombrement, arithmétique, géométrie, inégalités : le meilleur cours d'olympiades en français.",
      ar: "الاستدلال بالتراجع، مبدأ الأدراج، اللامتغيرات، العدّ، الحسابيات، الهندسة، المتباينات: أفضل درس أولمبياد بالفرنسية.",
    },
    source: "Animath (page d'Igor Kortchemski, CNRS)",
    url: "https://igor-kortchemski.perso.math.cnrs.fr/polys/2015_valbonne.pdf",
    langs: ["FR"],
    kinds: ["cours", "exercices"],
    format: "pdf",
    corrected: true,
    stars: 5,
    pages: 400,
    years: [2015, 2015],
    keywords: ["valbonne", "récurrence", "tiroirs", "invariants", "graphes", "polynômes", "équations fonctionnelles"],
  },
  {
    id: "euler-olympiades",
    track: "olympiades",
    section: "debuter",
    title: { fr: "Pépinière et Concours général : premiers problèmes", ar: "المشتل والمسابقة العامة: أولى المسائل" },
    advice: {
      fr: "Des énoncés de niveau terminale avec solutions, pour entrer dans les olympiades en douceur.",
      ar: "نصوص بمستوى النهائي مع الحلول، لدخول الأولمبياد بهدوء.",
    },
    source: "Euler, Académie de Versailles",
    url: "https://euler.ac-versailles.fr/",
    langs: ["FR"],
    kinds: ["exercices"],
    format: "web",
    corrected: true,
    stars: 4,
    keywords: ["pépinière", "concours général"],
  },
  {
    id: "eddirasa-olympiades",
    track: "olympiades",
    section: "debuter",
    title: { fr: "28 séries d'exercices d'olympiades avec solutions", ar: "28 سلسلة تمارين أولمبياد مع الحلول" },
    advice: {
      fr: "En arabe : sujets de préparation à l'IMO (2009 à 2024) et exercices pour relever le défi. Qualité variable.",
      ar: "بالعربية: مواضيع التحضير للأولمبياد العالمية (2009 إلى 2024) وتمارين لرفع التحدي. الجودة متفاوتة.",
    },
    source: "eddirasa (Algérie)",
    url: "https://eddirasa.com/ens-sec/3as/maths/olympiad/",
    langs: ["AR"],
    kinds: ["exercices", "sujets"],
    format: "web",
    corrected: true,
    stars: 3,
    years: [2009, 2024],
    keywords: ["algérie", "arabe", "imo"],
  },
  {
    id: "mathmaroc",
    track: "olympiades",
    section: "debuter",
    title: { fr: "Livret de préparation à l'IMO et guide des ressources", ar: "كتيّب التحضير للأولمبياد العالمية ودليل المراجع" },
    advice: {
      fr: "Comment se préparer, avec quels livres et quelles ressources : le retour d'expérience de l'équipe marocaine.",
      ar: "كيف تستعد وبأي كتب ومراجع: تجربة الفريق المغربي.",
    },
    source: "Math&Maroc",
    url: "https://mathmaroc.org/divisions/olympiads",
    langs: ["FR", "AR", "EN"],
    kinds: ["guide"],
    format: "web",
    corrected: false,
    stars: 3,
    keywords: ["maroc", "imo", "préparation"],
  },

  // ── Olympiades · Par thème ─────────────────────────────────────────────────
  {
    id: "evan-chen",
    track: "olympiades",
    section: "themes",
    title: { fr: "Fiches avancées : inégalités, équations fonctionnelles, arithmétique", ar: "أوراق متقدمة: المتباينات، المعادلات الدالية، الحسابيات" },
    advice: {
      fr: "En anglais, pour les candidats à l'IMO et à la PAMO : inégalités, complexes en géométrie, ordres modulo p, restes chinois.",
      ar: "بالإنجليزية، للمترشحين للأولمبياد العالمية والإفريقية: المتباينات، الأعداد العقدية في الهندسة، الرتبة بترديد p، مبرهنة البواقي الصينية.",
    },
    source: "Evan Chen",
    url: "https://web.evanchen.cc/olympiad.html",
    langs: ["EN"],
    kinds: ["cours", "exercices"],
    format: "web",
    corrected: true,
    stars: 5,
    keywords: ["inégalités", "algèbre", "géométrie", "arithmétique", "combinatoire", "otis"],
  },

  // ── Olympiades · Concours ──────────────────────────────────────────────────
  {
    id: "olympiades-mauritanie-2021",
    track: "olympiades",
    section: "concours",
    title: { fr: "Olympiades nationales de Mauritanie 2021, 1er tour, corrigé", ar: "الأولمبياد الوطنية الموريتانية 2021، الدور الأول، مع التصحيح" },
    advice: {
      fr: "Le sujet officiel du niveau 4AS avec son corrigé et son barème. Les sujets 7C sont dans « Sujets PDF ».",
      ar: "الموضوع الرسمي لمستوى 4AS مع التصحيح وسلّم التنقيط. مواضيع 7C موجودة في «مواضيع PDF».",
    },
    source: "Sigmaths · corrigé AMIMATHS",
    url: "https://www.sigmaths.net/docEtranger/mauritanie/2641_1672778661.pdf",
    langs: ["FR"],
    kinds: ["sujets"],
    format: "pdf",
    corrected: true,
    stars: 5,
    years: [2021, 2021],
    keywords: ["mauritanie", "olympiade nationale", "commission nationale", "amimaths", "4as"],
  },
  {
    id: "aops-pamo",
    track: "olympiades",
    section: "concours",
    title: { fr: "PAMO 2000 à 2019 : problèmes et solutions", ar: "الأولمبياد الإفريقية 2000 إلى 2019: مسائل وحلول" },
    advice: {
      fr: "La meilleure banque de solutions pour l'olympiade panafricaine, en anglais.",
      ar: "أفضل بنك حلول للأولمبياد الإفريقية، بالإنجليزية.",
    },
    source: "AoPS Wiki",
    url: "https://wiki.artofproblemsolving.com/wiki/index.php/Pan_African_MO_Problems_and_Solutions",
    langs: ["EN"],
    kinds: ["sujets"],
    format: "web",
    corrected: true,
    stars: 5,
    years: [2000, 2019],
    keywords: ["pamo", "panafricaine", "afrique"],
  },
  {
    id: "imo-officiel",
    track: "olympiades",
    section: "concours",
    title: { fr: "Tous les sujets de l'IMO, en français et en arabe", ar: "كل مواضيع الأولمبياد العالمية، بالفرنسية والعربية" },
    advice: {
      fr: "Le site officiel : énoncés depuis 1959. Ceux de 2006 à 2026 sont aussi dans « Sujets PDF », en français et en arabe.",
      ar: "الموقع الرسمي: النصوص منذ 1959. مواضيع 2006 إلى 2026 موجودة أيضاً في «مواضيع PDF» بالفرنسية والعربية.",
    },
    source: "IMO officiel",
    url: "https://www.imo-official.org/problems.aspx",
    langs: ["FR", "AR", "EN"],
    kinds: ["sujets"],
    format: "web",
    corrected: false,
    stars: 5,
    years: [1959, 2026],
    keywords: ["imo", "internationale"],
  },
];
