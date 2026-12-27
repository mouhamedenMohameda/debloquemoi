/**
 * Cours et sujets d'olympiades publiés depuis l'espace admin du site
 * (/admin/bibliotheque), ajoutés à la Bibliothèque sans mise à jour de l'appli
 * (sans React ni réseau, testé par lib/libraryAjouts.test.ts).
 *
 * Le site les donne par GET /api/bibliotheque/ajouts, avec des adresses
 * relatives (/api/bibliotheque/fichier/<id>.pdf) que l'appli préfixe par
 * l'adresse du site. La liste est gardée sur le téléphone (lib/annalesCache.ts) :
 * sans réseau, la dernière copie s'affiche.
 *
 * Tout ce qui n'a pas la forme attendue est écarté : une fiche douteuse ne
 * s'affiche pas, et le reste de la Bibliothèque ne bouge pas.
 */
import { CHAPTERS, type OpenCourse } from "./openCourses";
import { COMPETITIONS, PAPER_KIND_LABEL, type OlympiadPaper, type PaperFile } from "./olympiadPapers";

export type AjoutsBibliotheque = { cours: OpenCourse[]; olympiades: OlympiadPaper[] };

export const AJOUTS_VIDES: AjoutsBibliotheque = { cours: [], olympiades: [] };
export const AJOUTS_PATH = "/api/bibliotheque/ajouts";

const CHEMIN_PDF = /^\/api\/bibliotheque\/fichier\/[0-9a-f]{24}\.pdf$/;
const LANGS = ["FR", "AR", "EN"];

type Obj = Record<string, unknown>;
const isObj = (v: unknown): v is Obj => !!v && typeof v === "object" && !Array.isArray(v);
const str = (v: unknown, max = 200): string | null => (typeof v === "string" && v.trim() && v.length <= max ? v : null);

function bilingue(v: unknown): { fr: string; ar: string } | null {
  if (!isObj(v)) return null;
  const fr = str(v.fr, 400);
  const ar = str(v.ar, 400);
  return fr && ar ? { fr, ar } : null;
}

/** « /api/bibliotheque/fichier/<id>.pdf » → adresse complète ; null pour toute autre adresse. */
function adresse(v: unknown, base: string): string | null {
  return typeof v === "string" && CHEMIN_PDF.test(v) ? `${base.replace(/\/+$/, "")}${v}` : null;
}

function cours(v: unknown, base: string): OpenCourse | null {
  if (!isObj(v)) return null;
  const id = str(v.id, 80);
  const title = str(v.title);
  const author = str(v.author);
  const source = str(v.source);
  const url = adresse(v.url, base);
  const chapters = Array.isArray(v.chapters) ? v.chapters : [];
  const known = chapters.length > 0 && chapters.every((c) => CHAPTERS.some((x) => x.id === c));
  if (!id || !title || !author || !source || !url || !known) return null;
  const note = v.note === undefined ? undefined : bilingue(v.note);
  if (note === null) return null;
  return {
    id,
    chapters: chapters as OpenCourse["chapters"],
    title,
    author,
    source,
    url,
    format: "pdf",
    level: v.level === "prepa" ? "prepa" : "lycee",
    ...(note ? { note } : {}),
  };
}

function olympiade(v: unknown, base: string): OlympiadPaper | null {
  if (!isObj(v)) return null;
  const id = str(v.id, 80);
  const title = bilingue(v.title);
  const source = str(v.source);
  const competition = COMPETITIONS.find((c) => c.id === v.competition)?.id;
  const year = typeof v.year === "number" && Number.isInteger(v.year) ? v.year : null;
  if (!id || !title || !source || !competition || year === null) return null;
  const files: PaperFile[] = [];
  for (const f of Array.isArray(v.files) ? v.files : []) {
    if (!isObj(f)) return null;
    const url = adresse(f.url, base);
    if (!url || typeof f.kind !== "string" || !(f.kind in PAPER_KIND_LABEL) || !LANGS.includes(f.lang as string)) return null;
    files.push({ kind: f.kind as PaperFile["kind"], lang: f.lang as PaperFile["lang"], url });
  }
  if (files.length === 0) return null;
  return { id, competition, year, title, source, files };
}

/** La réponse du site, contrôlée, avec les adresses complètes (`base` : adresse du site). */
export function lireAjouts(data: unknown, base: string): AjoutsBibliotheque {
  if (!isObj(data)) return AJOUTS_VIDES;
  const out: AjoutsBibliotheque = { cours: [], olympiades: [] };
  for (const c of Array.isArray(data.cours) ? data.cours : []) {
    const x = cours(c, base);
    if (x) out.cours.push(x);
  }
  for (const p of Array.isArray(data.olympiades) ? data.olympiades : []) {
    const x = olympiade(p, base);
    if (x) out.olympiades.push(x);
  }
  return out;
}
