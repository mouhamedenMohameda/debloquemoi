// Copie de lib/olympiadPapers.ts de l'appli (branche mobile) : reporter toute modification des deux côtés.
/**
 * Sujets d'olympiades en PDF direct, par concours et par année.
 *
 * Chaque fichier est un LIEN vers le PDF hébergé par sa source (rien n'est
 * recopié chez BacUp) et s'ouvre dans le lecteur PDF de l'appli (app/pdf.tsx).
 * Le nom de la source reste affiché.
 *
 * Adresses relevées le 15 décembre 2026 :
 * - OIM : imo-official.org/assets/documents/problems/{année}/{année}_{fre|ara|eng}.pdf
 *   et la shortlist avec solutions {année}/IMO{année}SL.pdf (anglais). Vérifié
 *   sur un échantillon d'années de 2006 à 2026 ; 2005 en français n'existe pas.
 * - Mauritanie : page « Olympiades et concours » de maurimath.net (sujets et
 *   corrigés AMIMATHS, niveau 7C) et les trois recueils AMIMATHS 2017-2024.
 * - PAMO 2024 : sujets publiés par maurimath.net (le PAMO n'a pas de PDF officiel).
 * - Préparation olympique française : maths-olympiques.fr (tests et polycopiés).
 *
 * - Bac C et D mauritanien : page « Sujets bac » de maurimath.net (voir BAC_PAPERS).
 *
 * Vérification du 15 décembre 2026, par échantillon pour chaque source : les
 * fichiers ouverts se lisent sans mot de passe, sauf un corrigé maurimath, retiré.
 *
 * Règle (demande de l'élève, 15 décembre 2026) : uniquement des fichiers PDF
 * en lien direct, qui s'ouvrent sans mot de passe, de niveau lycée. Pas de
 * site web, pas de livre de prépa. Les sources sans PDF direct (PAMO 2000 à
 * 2019 sur AoPS Wiki, eddirasa, Euler) ne sont donc pas dans la Bibliothèque.
 */

import type { Bilingual } from "./libraryCatalog";

type Loc = "fr" | "ar";
export type PaperLang = "FR" | "AR" | "EN";

/** « bac » : sujets du bac C/D, affichés dans l'onglet Bac C/D et pas parmi les concours. */
export type CompetitionId = "mauritanie" | "imo" | "pamo" | "ofm" | "autres" | "bac";

export const COMPETITIONS: { id: CompetitionId; label: Bilingual; source: string }[] = [
  { id: "mauritanie", label: { fr: "Olympiades de Mauritanie", ar: "أولمبياد موريتانيا" }, source: "maurimath.net (AMIMATHS)" },
  { id: "imo", label: { fr: "OIM (IMO)", ar: "الأولمبياد الدولية" }, source: "IMO officiel" },
  { id: "pamo", label: { fr: "PAMO", ar: "الأولمبياد الإفريقية" }, source: "maurimath.net" },
  { id: "ofm", label: { fr: "Préparation française", ar: "التحضير الفرنسي" }, source: "maths-olympiques.fr (Animath)" },
  { id: "autres", label: { fr: "Autres concours", ar: "مسابقات أخرى" }, source: "maurimath.net" },
];

export type PaperKind = "sujet" | "corrige" | "sujet_corrige" | "shortlist" | "recueil" | "poly";

export const PAPER_KIND_LABEL: Record<PaperKind, Bilingual> = {
  sujet: { fr: "Sujet", ar: "الموضوع" },
  corrige: { fr: "Corrigé", ar: "التصحيح" },
  sujet_corrige: { fr: "Sujet et corrigé", ar: "الموضوع والتصحيح" },
  shortlist: { fr: "Shortlist et solutions", ar: "القائمة المختصرة والحلول" },
  recueil: { fr: "Recueil corrigé", ar: "مجموعة مصححة" },
  poly: { fr: "Polycopié", ar: "مطبوعة" },
};

export type PaperFile = {
  kind: PaperKind;
  lang: PaperLang;
  url: string;
  /** Précision affichée après le type : « jour 1 », « partie a »… */
  detail?: Bilingual;
};

export type OlympiadPaper = {
  id: string;
  competition: CompetitionId;
  /** Année du concours (pour une année scolaire, la seconde : 2025-2026 → 2026). */
  year: number;
  /** Années couvertes par un recueil, pour la recherche. */
  years?: [number, number];
  /** « 2025-2026 », « 2017 à 2024 » : remplace l'année affichée. */
  yearLabel?: string;
  title: Bilingual;
  source: string;
  files: PaperFile[];
  /** Sujets du bac : la série, pour n'afficher que celle de l'élève. */
  series?: "C" | "D";
};

// ── Adresses ────────────────────────────────────────────────────────────────

const imo = (year: number, file: string) => `https://www.imo-official.org/assets/documents/problems/${year}/${file}`;
/** Noms de fichiers de maurimath.net : espaces, accents et « & » encodés. */
const mm = (file: string) => `https://maurimath.net/documents/Olympiades/${encodeURIComponent(file)}`;
const ofm = (path: string) => encodeURI(`https://maths-olympiques.fr/wp-content/uploads/${path}`);

// ── OIM : 2006 à 2026, en français, arabe et anglais ────────────────────────

const IMO_FIRST = 2006;
const IMO_LAST = 2026;
/** La shortlist d'une année est publiée après l'OIM suivante. */
const IMO_SHORTLIST_LAST = 2025;

function imoPapers(): OlympiadPaper[] {
  const out: OlympiadPaper[] = [];
  for (let y = IMO_LAST; y >= IMO_FIRST; y--) {
    const files: PaperFile[] = [
      { kind: "sujet", lang: "FR", url: imo(y, `${y}_fre.pdf`) },
      { kind: "sujet", lang: "AR", url: imo(y, `${y}_ara.pdf`) },
      { kind: "sujet", lang: "EN", url: imo(y, `${y}_eng.pdf`) },
    ];
    if (y <= IMO_SHORTLIST_LAST) files.push({ kind: "shortlist", lang: "EN", url: imo(y, `IMO${y}SL.pdf`) });
    out.push({
      id: `imo-${y}`,
      competition: "imo",
      year: y,
      title: { fr: `OIM ${y}`, ar: `الأولمبياد الدولية ${y}` },
      source: "IMO officiel",
      files,
    });
  }
  return out;
}

// ── Mauritanie : olympiades nationales, niveau 7C ──────────────────────────

const MM = "maurimath.net (AMIMATHS)";
const T1: Bilingual = { fr: "1er tour (sélections régionales)", ar: "الدور الأول (الانتقاء الجهوي)" };
const T2: Bilingual = { fr: "2e tour", ar: "الدور الثاني" };
const T3: Bilingual = { fr: "3e tour (finale nationale)", ar: "الدور الثالث (النهائي الوطني)" };
const sujet = (file: string): PaperFile => ({ kind: "sujet", lang: "FR", url: mm(file) });
const corrige = (file: string, detail?: Bilingual): PaperFile => ({ kind: "corrige", lang: "FR", url: mm(file), detail });

function mauritanie(year: number, tour: 1 | 2 | 3, files: PaperFile[]): OlympiadPaper {
  return { id: `mrt-${year}-t${tour}`, competition: "mauritanie", year, title: tour === 1 ? T1 : tour === 2 ? T2 : T3, source: MM, files };
}

const MAURITANIE: OlympiadPaper[] = [
  {
    id: "mrt-2021-4as",
    competition: "mauritanie",
    year: 2021,
    title: { fr: "1er tour, niveau 4AS", ar: "الدور الأول، مستوى 4AS" },
    source: "Sigmaths · corrigé AMIMATHS",
    files: [{ kind: "sujet_corrige", lang: "FR", url: "https://www.sigmaths.net/docEtranger/mauritanie/2641_1672778661.pdf" }],
  },
  {
    id: "amimaths-recueils-7c",
    competition: "mauritanie",
    year: 2024,
    years: [2017, 2024],
    yearLabel: "2017 à 2024",
    title: {
      fr: "Recueils AMIMATHS 7C : tous les sujets corrigés, un tome par tour",
      ar: "مجموعات AMIMATHS للسابعة C: كل المواضيع مصححة، جزء لكل دور",
    },
    source: "AMIMATHS (maurimath.net, education.gov.mr)",
    files: [
      { kind: "recueil", lang: "FR", url: "https://maurimath.net/documents/EAmisM/Olympiades7C1T.pdf", detail: { fr: "tome 1, 1er tour", ar: "الجزء 1، الدور الأول" } },
      { kind: "recueil", lang: "FR", url: "https://maurimath.net/documents/EAmisM/Olympiades7C2T.pdf", detail: { fr: "tome 2, 2e tour", ar: "الجزء 2، الدور الثاني" } },
      { kind: "recueil", lang: "FR", url: "https://www.education.gov.mr/sites/default/files/2024-05/Olympiades7C3T.pdf", detail: { fr: "tome 3, finale", ar: "الجزء 3، النهائي" } },
    ],
  },
  {
    id: "mrt-2024-preselection",
    competition: "mauritanie",
    year: 2024,
    title: { fr: "Présélection olympique (décembre)", ar: "الانتقاء الأولمبي (ديسمبر)" },
    source: MM,
    files: [sujet("SujetTEST.pdf")],
  },
  mauritanie(2024, 3, [sujet("Olymp7CT3M2024.pdf"), corrige("CorrigéOlymp7M3T2024.pdf")]),
  mauritanie(2024, 2, [corrige("Olymp7MATH2024T2Corr.pdf")]),
  mauritanie(2024, 1, [corrige("Corrigé&BarèmeT1OlympMaths7C2024.pdf")]),
  mauritanie(2023, 3, [sujet("Olymp7CT3M2023.pdf"), corrige("CorrigéT3OLy7C2023.pdf")]),
  mauritanie(2023, 1, [sujet("Olymp7MT1M2023.pdf"), corrige("Corrigé T1Olymp7C2023.pdf")]),
  {
    id: "mrt-2022-preselection-oam",
    competition: "mauritanie",
    year: 2022,
    title: { fr: "Présélection pour l'Olympiade arabe (4 tests)", ar: "الانتقاء للأولمبياد العربية (4 اختبارات)" },
    source: MM,
    files: [
      { kind: "sujet", lang: "FR", url: mm("Test1CombiNdB092022.pdf"), detail: { fr: "combinatoire", ar: "التوفيقيات" } },
      { kind: "sujet", lang: "FR", url: mm("Test2GeoNDB20092022.pdf"), detail: { fr: "géométrie", ar: "الهندسة" } },
      { kind: "sujet", lang: "FR", url: mm("Test3AlgebreNDB22092022.pdf"), detail: { fr: "algèbre", ar: "الجبر" } },
      { kind: "sujet", lang: "FR", url: mm("Test4TheorieNbrNDB092022.pdf"), detail: { fr: "arithmétique", ar: "نظرية الأعداد" } },
    ],
  },
  mauritanie(2022, 1, [sujet("Olymp7CT1M2022.pdf")]),
  mauritanie(2021, 2, [sujet("OlympMath7cT2-2021.pdf")]),
  mauritanie(2021, 1, [sujet("OlympMath7cT1-2021.pdf"), corrige("CorrigeOlympMath7cT1-2021.pdf")]),
  mauritanie(2020, 2, [sujet("Olympiades7cT2M2020.pdf"), corrige("CorrigéOlympiades7cT2M2020.pdf")]),
  mauritanie(2020, 1, [sujet("Olympiades7cT1M2020.pdf"), corrige("CorrigéOlympiades7cT1M2020 .pdf")]),
  mauritanie(2019, 3, [sujet("Olymp7C19T3.pdf"), corrige("CorrectionOlympiade7C2019T3.pdf")]),
  mauritanie(2019, 2, [sujet("Olymp7C19T2b.pdf"), corrige("CorrigeT2OlympM7C2019.pdf")]),
  mauritanie(2019, 1, [sujet("Olymp7C19T1.pdf"), corrige("CorrectionOlympiadeMath7C2019T1.pdf")]),
  mauritanie(2018, 3, [sujet("T3OlympM7C2018.pdf"), corrige("CorrigesT3OlympM7C2018.pdf")]),
  mauritanie(2018, 2, [
    sujet("Olympiades7CT2M2018.pdf"),
    corrige("CorrectionOlympiades7C2018T2a.pdf", { fr: "partie a", ar: "الجزء أ" }),
    corrige("CorrectionOlympiades7C2018T2b.pdf", { fr: "partie b", ar: "الجزء ب" }),
  ]),
  mauritanie(2018, 1, [sujet("Olympiades7CT1M2018.pdf"), corrige("CorrectionOlympiades7C2018T1.pdf")]),
  mauritanie(2017, 3, [sujet("Olympiades7cT3 .pdf"), corrige("CorrOlympiades7cT3.pdf")]),
  mauritanie(2017, 2, [sujet("Olympiades7cT2.pdf"), corrige("CorrOlympiades7cT2 .pdf")]),
  // Le corrigé 2017 du 1er tour (maurimath.net/CorrOlympiades7cT1Amimath.pdf)
  // ne se lit pas : retiré. Il est dans le recueil AMIMATHS, tome 1.
  mauritanie(2017, 1, [sujet("Olympiades7cT1.pdf")]),
  {
    id: "mrt-2008-national",
    competition: "mauritanie",
    year: 2008,
    title: { fr: "Olympiades nationales (6C et 7C)", ar: "الأولمبياد الوطنية (6C و 7C)" },
    source: MM,
    files: [
      sujet("SujetOlympiades2Fr.pdf"),
      { kind: "sujet", lang: "AR", url: mm("SujetOlympiades2Ar.pdf") },
      corrige("SolutionOlypiade2j1Fr.pdf", { fr: "jour 1", ar: "اليوم 1" }),
      { kind: "corrige", lang: "AR", url: mm("Solutionolypiad2j1Ar.pdf"), detail: { fr: "jour 1", ar: "اليوم 1" } },
      { kind: "corrige", lang: "AR", url: mm("Solutionolypiad2j2Ar.pdf"), detail: { fr: "jour 2", ar: "اليوم 2" } },
    ],
  },
  {
    id: "mrt-2008-regional",
    competition: "mauritanie",
    year: 2008,
    title: { fr: "Olympiades régionales (6C et 7C)", ar: "الأولمبياد الجهوية (6C و 7C)" },
    source: MM,
    files: [
      sujet("SuetOlymiades1Fr.pdf"),
      { kind: "sujet", lang: "AR", url: mm("SujetOlymiades1Ar.pdf") },
      corrige("SolutionOlypiade1Fr.pdf"),
      { kind: "corrige", lang: "AR", url: mm("Solutionolypiad1Ar.pdf") },
    ],
  },
];

// ── PAMO 2024 ───────────────────────────────────────────────────────────────

const PAMO: OlympiadPaper[] = [
  {
    id: "pamo-2024",
    competition: "pamo",
    year: 2024,
    title: { fr: "PAMO 2024 (Olympiade panafricaine)", ar: "الأولمبياد الإفريقية 2024" },
    source: "maurimath.net",
    files: [
      { kind: "sujet", lang: "FR", url: mm("OPAM Jour 1 FR.pdf"), detail: { fr: "jour 1", ar: "اليوم 1" } },
      { kind: "sujet", lang: "AR", url: mm("PAMO Day 1 AR.pdf"), detail: { fr: "jour 1", ar: "اليوم 1" } },
      { kind: "sujet", lang: "AR", url: mm("PAMO Day 2 AR.pdf"), detail: { fr: "jour 2", ar: "اليوم 2" } },
    ],
  },
];

// ── Préparation olympique française (Animath) ───────────────────────────────

const OFM_SRC = "maths-olympiques.fr (Animath)";
type TestPair = [Bilingual, string, string];
const NOV: Bilingual = { fr: "test de novembre", ar: "اختبار نوفمبر" };
const JAN: Bilingual = { fr: "test de janvier", ar: "اختبار يناير" };
const FEV: Bilingual = { fr: "test de février", ar: "اختبار فبراير" };
const MAR: Bilingual = { fr: "test de mars", ar: "اختبار مارس" };
const AVR: Bilingual = { fr: "test d'avril", ar: "اختبار أبريل" };
const MAI: Bilingual = { fr: "test de mai", ar: "اختبار ماي" };

function ofmTests(year: number, tests: TestPair[]): OlympiadPaper {
  return {
    id: `ofm-tests-${year}`,
    competition: "ofm",
    year,
    yearLabel: `${year - 1}-${year}`,
    title: { fr: "Tests de sélection (énoncés et corrigés)", ar: "اختبارات الانتقاء (المواضيع والتصحيحات)" },
    source: OFM_SRC,
    files: tests.flatMap(([detail, s, c]) => [
      { kind: "sujet" as const, lang: "FR" as const, url: ofm(s), detail },
      { kind: "corrige" as const, lang: "FR" as const, url: ofm(c), detail },
    ]),
  };
}

const ofmYear = (y: string, n: number, month: Bilingual): TestPair => [
  month,
  `${y === "2025-2026" ? "2026" : "2025"}/10/Sujet-Test-${n}-${y}.pdf`,
  `${y === "2025-2026" ? "2026" : "2025"}/10/Corrige-Test-${n}-${y}.pdf`,
];

function ofmPoly(year: number, path: string, junior: boolean): OlympiadPaper {
  return {
    id: `ofm-poly-${junior ? "junior-" : ""}${year}`,
    competition: "ofm",
    year,
    title: junior
      ? { fr: "Polycopié du stage junior (cours et exercices corrigés)", ar: "مطبوعة التربص للمبتدئين (دروس وتمارين مصححة)" }
      : { fr: "Polycopié du stage d'été de Valbonne (cours et exercices corrigés)", ar: "مطبوعة تربص الصيف في فالبون (دروس وتمارين مصححة)" },
    source: OFM_SRC,
    files: [{ kind: "poly", lang: "FR", url: ofm(path) }],
  };
}

const OFM: OlympiadPaper[] = [
  ofmTests(2026, [ofmYear("2025-2026", 1, NOV), ofmYear("2025-2026", 2, JAN), ofmYear("2025-2026", 3, FEV), ofmYear("2025-2026", 4, MAR), ofmYear("2025-2026", 5, MAI)]),
  ofmTests(2025, [ofmYear("2024-2025", 1, NOV), ofmYear("2024-2025", 2, JAN), ofmYear("2024-2025", 3, FEV), ofmYear("2024-2025", 4, AVR), ofmYear("2024-2025", 5, MAI)]),
  ofmTests(2024, [
    [NOV, "2025/01/Enonce-Test-1.pdf", "2025/01/Corrige-Test-1.pdf"],
    [JAN, "2025/01/Enonce-Test-2.pdf", "2025/01/Corrige-Test-2.pdf"],
    [FEV, "2025/01/Enonce-Test-3.pdf", "2025/01/Corrige-Test-3.pdf"],
    [AVR, "2025/01/Enonce-Test-4.pdf", "2025/01/Corrige-Test-4.pdf"],
    [MAI, "2025/01/Enonce-Test-5.pdf", "2025/01/Corrige-Test-5.pdf"],
  ]),
  ofmTests(2023, [
    [NOV, "2023/01/Énoncé-Web-Test-1.pdf", "2023/01/Corrigé-Web-Test-1.pdf"],
    [JAN, "2023/01/Énoncé-Web-Test-2.pdf", "2023/01/Corrigé-Web-Test-2.pdf"],
    [FEV, "2023/09/Enonce-Test-3.pdf", "2023/09/Corrige-Test-3.pdf"],
    [AVR, "2023/09/Enonce-Test-4.pdf", "2023/09/Corrige-Test-4.pdf"],
    [MAI, "2023/09/Enonce-Test-5.pdf", "2023/09/Corrige-Test-5.pdf"],
  ]),
  ofmTests(2022, [
    [NOV, "2021/12/Énoncé-Web-Test-1.pdf", "2021/12/Corrigé-Web-Test-1.pdf"],
    [JAN, "2022/08/Énoncé-Web-Test-2.pdf", "2022/01/Corrigé-Web-Test-2.pdf"],
    [FEV, "2022/08/Énoncé-Web-Test-3.pdf", "2022/03/Corrigé-Web-Test-3.pdf"],
    [MAR, "2022/07/Énoncé-Web-Test-4.pdf", "2022/04/Corrigé-Web-Test-4.pdf"],
    [MAI, "2022/07/Énoncé-Web-Test-5.pdf", "2022/06/Corrigé-Web-Test-5.pdf"],
  ]),
  ofmTests(2021, [
    [NOV, "2020/11/Énoncé-Test-1.pdf", "2020/11/Corrigé-Test-1.pdf"],
    [JAN, "2021/01/Énoncé-Test-2.pdf", "2021/01/Corrigé-Test-2.pdf"],
    [FEV, "2021/12/Enoncé-Test-3-2020.pdf", "2021/03/Corrigé-Test-3-Web.pdf"],
    [MAR, "2021/12/Énoncé-Test-4.pdf", "2021/04/Corrigé-Test-4-Web.pdf"],
    [MAI, "2021/12/Sujet-test-5-2021.pdf", "2021/05/Corrigé-Web-Test-5.pdf"],
  ]),
  ofmTests(2020, [
    [NOV, "2019/12/sujet-test-novembre.pdf", "2019/12/corrigé-test-novembre.pdf"],
    [JAN, "2020/01/sujet-test-janvier.pdf", "2020/01/corrigé-test-janvier.pdf"],
    [FEV, "2020/11/Enonce-Test-Fevrier-2020.pdf", "2020/03/Correction-Web.pdf"],
    [AVR, "2020/11/Enonce-Test-Avril-2020.pdf", "2020/04/Corrigé-Web.pdf"],
    [MAI, "2020/11/Enonce-Test-Mai-2020.pdf", "2020/05/Corrigé-Web-05-2020.pdf"],
  ]),
  ofmPoly(2026, "2026/09/Poly-Valbonne-2026.pdf", false),
  ofmPoly(2025, "2025/09/Poly-2025-compresse.pdf", false),
  ofmPoly(2024, "2024/09/poly_valbonne_2024.pdf", false),
  ofmPoly(2023, "2023/12/valbonne-2023.pdf", false),
  ofmPoly(2022, "2022/09/Poly_Valbonne_2022-Corrigé-1.pdf", false),
  ofmPoly(2021, "2022/02/Poly-2021-Valbonne.pdf", false),
  ofmPoly(2026, "2026/12/Saint-Cheron-Junior-2026.pdf", true),
  ofmPoly(2024, "2025/01/Poly_StCheron_2024.pdf", true),
  ofmPoly(2021, "2022/02/Polycopie-mini.pdf", true),
  {
    id: "valbonne-2015",
    competition: "ofm",
    year: 2015,
    title: { fr: "Polycopié du stage d'été de Valbonne (cours et exercices corrigés)", ar: "مطبوعة تربص الصيف في فالبون (دروس وتمارين مصححة)" },
    source: "Animath (page d'Igor Kortchemski, CNRS)",
    files: [{ kind: "poly", lang: "FR", url: "https://igor-kortchemski.perso.math.cnrs.fr/polys/2015_valbonne.pdf" }],
  },
];

// ── Autres concours publiés par maurimath.net ───────────────────────────────

const AUTRES: OlympiadPaper[] = [
  {
    id: "olympiades-francophones-2024",
    competition: "autres",
    year: 2024,
    title: { fr: "Olympiades francophones de mathématiques", ar: "الأولمبياد الفرنكوفونية للرياضيات" },
    source: "maurimath.net",
    files: [
      { kind: "sujet", lang: "FR", url: mm("OFM 2024 - Epreuve Senior.pdf"), detail: { fr: "senior (7C)", ar: "الكبار (7C)" } },
      { kind: "sujet", lang: "FR", url: mm("OFM 2024 - Epreuve Junior.pdf"), detail: { fr: "junior (5C-6C)", ar: "الصغار (5C-6C)" } },
    ],
  },
  {
    id: "kangourou-2025",
    competition: "autres",
    year: 2025,
    title: { fr: "Kangourou Mauritanie, 6e et 7e années (QCM)", ar: "كنغر موريتانيا، السنة 6 و 7 (أسئلة متعددة الخيارات)" },
    source: "maurimath.net",
    files: [{ kind: "sujet", lang: "FR", url: mm("Kang6-7AS2025Student.pdf") }],
  },
];

export const OLYMPIAD_PAPERS: OlympiadPaper[] = [...MAURITANIE, ...imoPapers(), ...PAMO, ...OFM, ...AUTRES];

/** Les sujets d'un concours, du plus récent au plus ancien (ordre du catalogue à année égale). */
export function papersFor(competition: CompetitionId, items: OlympiadPaper[] = OLYMPIAD_PAPERS): OlympiadPaper[] {
  return items
    .map((p, i) => ({ p, i }))
    .filter(({ p }) => p.competition === competition)
    .sort((a, b) => b.p.year - a.p.year || a.i - b.i)
    .map(({ p }) => p);
}

/** « Sujet · FR · jour 1 » : l'étiquette d'un bouton de fichier. */
export function fileLabel(f: PaperFile, locale: Loc): string {
  return [PAPER_KIND_LABEL[f.kind][locale], f.lang, f.detail?.[locale]].filter(Boolean).join(" · ");
}

/** Le nombre de fichiers PDF du catalogue, pour l'en-tête. */
export function paperFileCount(items: OlympiadPaper[] = OLYMPIAD_PAPERS): number {
  return items.reduce((n, p) => n + p.files.length, 0);
}
