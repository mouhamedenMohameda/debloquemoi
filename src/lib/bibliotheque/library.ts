// Copie de lib/library.ts de l'appli (branche mobile) : reporter toute modification des deux côtés.
/**
 * Logique de la Bibliothèque BacUp (sans React) : libellés, filtres, recherche
 * et ressources proposées après une correction. Testé par lib/library.test.ts.
 */
import {
  LIBRARY,
  SECTION_ORDER,
  type LibraryFormat,
  type LibraryKind,
  type LibraryResource,
  type LibrarySection,
  type LibraryTrack,
} from "./libraryCatalog";
import { COMPETITIONS, OLYMPIAD_PAPERS, PAPER_KIND_LABEL, type OlympiadPaper } from "./olympiadPapers";
import { BAC_PAPERS } from "./bacPapers";
import { CHAPTERS, OPEN_COURSES, type OpenCourse } from "./openCourses";

export * from "./libraryCatalog";

type Loc = "fr" | "ar";

export const TRACK_LABEL: Record<LibraryTrack, Record<Loc, string>> = {
  bac: { fr: "Bac C/D", ar: "باك C/D" },
  olympiades: { fr: "Olympiades", ar: "الأولمبياد" },
};

export const SECTION_LABEL: Record<LibrarySection, Record<Loc, string>> = {
  comprendre: { fr: "Comprendre", ar: "الفهم" },
  entrainer: { fr: "S'entraîner", ar: "التدرّب" },
  sujets: { fr: "Sujets de bac", ar: "مواضيع الباك" },
  debuter: { fr: "Débuter", ar: "البداية" },
  themes: { fr: "Par thème", ar: "حسب المحور" },
  concours: { fr: "Concours", ar: "المسابقات" },
};

export const KIND_LABEL: Record<LibraryKind, Record<Loc, string>> = {
  video: { fr: "Vidéo", ar: "فيديو" },
  cours: { fr: "Cours", ar: "درس" },
  exercices: { fr: "Exercices", ar: "تمارين" },
  sujets: { fr: "Sujets", ar: "مواضيع" },
  guide: { fr: "Guide", ar: "دليل" },
};

export const FORMAT_LABEL: Record<LibraryFormat, Record<Loc, string>> = {
  pdf: { fr: "PDF", ar: "PDF" },
  web: { fr: "Site web", ar: "موقع" },
  video: { fr: "Vidéos", ar: "فيديوهات" },
};

/** « PDF · 195 p. » / « Site web » : ce que l'élève va ouvrir, avant d'utiliser ses données. */
export function formatLine(r: LibraryResource, locale: Loc): string {
  const base = FORMAT_LABEL[r.format][locale];
  if (r.format === "pdf" && r.pages) return locale === "ar" ? `${base} · ${r.pages} صفحة` : `${base} · ${r.pages} p.`;
  return base;
}

/** Les vidéos et les gros PDF consomment beaucoup de données mobiles. */
export function isHeavy(r: LibraryResource): boolean {
  return r.format === "video" || (r.format === "pdf" && (r.pages ?? 0) >= 100);
}

/** Minuscules, sans accents ni signes arabes (tachkil), espaces réduits. */
export function normalize(s: string): string {
  return s
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[ً-ٰٟـ]/g, "")
    .replace(/[أإآ]/g, "ا")
    .replace(/ة/g, "ه")
    .replace(/ى/g, "ي")
    .toLowerCase()
    .replace(/[’']/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function haystack(r: LibraryResource): string {
  return normalize(
    [
      r.title.fr,
      r.title.ar,
      r.advice.fr,
      r.advice.ar,
      r.source,
      ...(r.keywords ?? []),
      ...r.kinds.flatMap((k) => [KIND_LABEL[k].fr, KIND_LABEL[k].ar]),
      SECTION_LABEL[r.section].fr,
      SECTION_LABEL[r.section].ar,
      TRACK_LABEL[r.track].fr,
      ...r.langs,
    ].join(" "),
  );
}

/** Recherche sans connexion : chaque mot tapé doit figurer dans la fiche (titre, conseil, source, mots-clés). */
export function searchLibrary(query: string, items: LibraryResource[] = LIBRARY): LibraryResource[] {
  const words = normalize(query).split(" ").filter((w) => w.length > 0);
  if (words.length === 0) return items;
  return items.filter((r) => {
    const h = haystack(r);
    return words.every((w) => {
      if (/^(19|20)\d\d$/.test(w) && r.years) {
        const y = Number(w);
        return y >= r.years[0] && y <= r.years[1];
      }
      return h.includes(w);
    });
  });
}

/** Une série choisie : on cache les annales de l'autre série. */
export function fitsFiliere(r: LibraryResource, filiere: "C" | "D" | null | undefined): boolean {
  return !filiere || !r.filieres || r.filieres.includes(filiere);
}

/** Ressources d'un parcours (et d'une rubrique), dans l'ordre des rubriques puis par intérêt. */
export function resourcesFor(
  track: LibraryTrack,
  opts: { section?: LibrarySection | null; filiere?: "C" | "D" | null } = {},
  items: LibraryResource[] = LIBRARY,
): LibraryResource[] {
  const order = SECTION_ORDER[track];
  return items
    .filter((r) => r.track === track && (!opts.section || r.section === opts.section) && fitsFiliere(r, opts.filiere))
    .sort((a, b) => order.indexOf(a.section) - order.indexOf(b.section) || b.stars - a.stars);
}

/**
 * « Pour aller plus loin » après une correction : la meilleure ressource de
 * chaque rubrique du bac (comprendre, s'entraîner, un sujet de bac de sa série).
 */
export function suggestionsAfterCorrection(
  filiere: "C" | "D" | null | undefined,
  items: LibraryResource[] = LIBRARY,
): LibraryResource[] {
  const out: LibraryResource[] = [];
  for (const section of SECTION_ORDER.bac) {
    const list = resourcesFor("bac", { section, filiere }, items);
    // Sans série connue, pas d'annales d'une série au hasard.
    const best = filiere ? list[0] : list.find((r) => !r.filieres);
    if (best) out.push(best);
  }
  return out;
}

// ── Cours libres et sujets d'olympiades en PDF ──────────────────────────────

export * from "./openCourses";
export * from "./olympiadPapers";
export * from "./bacPapers";

function matchWords(query: string, text: string, yearOk: (y: number) => boolean | null): boolean {
  const words = normalize(query).split(" ").filter((w) => w.length > 0);
  if (words.length === 0) return true;
  const h = normalize(text);
  return words.every((w) => {
    if (/^(19|20)\d\d$/.test(w)) {
      const ok = yearOk(Number(w));
      if (ok !== null) return ok;
    }
    // Une lettre seule (« bac C ») doit être un mot entier, pas un bout de mot.
    if (w.length === 1) return ` ${h} `.includes(` ${w} `);
    return h.includes(w);
  });
}

/** Recherche dans les cours libres : titre, auteur, source, chapitre. */
export function searchCourses(query: string, items: OpenCourse[] = OPEN_COURSES): OpenCourse[] {
  if (normalize(query).length === 0) return items;
  return items.filter((c) =>
    matchWords(
      query,
      [
        c.title,
        c.author,
        c.source,
        c.licence ?? "",
        "cours",
        "درس",
        ...c.chapters.flatMap((id) => {
          const ch = CHAPTERS.find((x) => x.id === id);
          return ch ? [ch.label.fr, ch.label.ar] : [];
        }),
      ].join(" "),
      () => false,
    ),
  );
}

/** Recherche dans les sujets PDF : « OIM 2015 », « Mauritanie 2019 corrigé », « bac C 2024 »… */
export function searchPapers(query: string, items: OlympiadPaper[] = [...BAC_PAPERS, ...OLYMPIAD_PAPERS]): OlympiadPaper[] {
  if (normalize(query).length === 0) return items;
  return items.filter((p) => {
    const comp = COMPETITIONS.find((c) => c.id === p.competition);
    const text = [
      p.title.fr,
      p.title.ar,
      p.source,
      p.yearLabel ?? "",
      comp?.label.fr ?? "",
      comp?.label.ar ?? "",
      p.competition === "imo" ? "imo oim internationale" : "",
      p.competition === "mauritanie" ? "mauritanie موريتانيا nationales 7c" : "",
      p.competition === "bac"
        ? `bac baccalaureat باك annales mauritanie موريتانيا serie ${p.series ?? ""} شعبة ${p.series ?? ""}`
        : "olympiades olympiade الأولمبياد",
      "pdf",
      ...p.files.flatMap((f) => [PAPER_KIND_LABEL[f.kind].fr, PAPER_KIND_LABEL[f.kind].ar, f.lang]),
    ].join(" ");
    return matchWords(query, text, (y) => (p.years ? y >= p.years[0] && y <= p.years[1] : y === p.year || y === p.year - (p.yearLabel?.includes("-") ? 1 : 0)));
  });
}
