/**
 * Remplit tout seul le formulaire de /admin/videos à partir du dossier
 * « publication » choisi : titre, matière, chapitre, série, place dans le
 * chapitre et consignes.
 *
 * Ce qui est écrit noir sur blanc passe d'abord :
 *   - le bloc « app » du sommaire (recopié par decoupage.py depuis le JSON de
 *     la notion : matiere, chapitre_id, serie, ordre, titre_ar, consignes, consignes_ar) ;
 *   - les fichiers consignes.txt et consignes_ar.txt posés dans le dossier.
 * Sinon, la page devine d'après le sommaire : le chapitre écrit sur les
 * slides (« Circuits RC, RL et RLC »), le niveau (« Terminale C et D »), le
 * numéro de la notion, puis le titre et le nom du fichier.
 *
 * Sans disque ni réseau : testé par videos.test.ts.
 */
import { CHAPTERS, type ChapterId, type CourseSubject } from "../bibliotheque/openCourses";
import type { SerieVideo } from "./sommaire";

export type Devine = {
  titre: string;
  titre_ar: string;
  matiere: CourseSubject | null;
  chapitre: ChapterId | null;
  serie: SerieVideo;
  ordre: number | null;
  consignes: string;
  consignes_ar: string;
  /** Ce qui vient d'une supposition (à vérifier d'un coup d'œil), pour l'afficher. */
  devine: ("chapitre" | "serie" | "ordre")[];
};

type Obj = Record<string, unknown>;
const isObj = (v: unknown): v is Obj => !!v && typeof v === "object" && !Array.isArray(v);
const txt = (v: unknown): string => (typeof v === "string" ? v.trim() : typeof v === "number" ? String(v) : "");

/** Minuscules sans accents, mots séparés par des espaces. */
export function normaliser(s: string): string {
  return ` ${s
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim()} `;
}

/** Mots qui désignent chaque chapitre (entourés d'espaces : mot entier ; sinon début de mot). */
const MOTS: Record<ChapterId, string[]> = {
  logexp: [" ln ", " exp ", " logarithme", " exponentielle", " lnexp "],
  similitudes: [" similitude", " transformation"],
  integration: [" integra", " primitive"],
  fonctions: [" limite", " continuite", " etude de fonction", " etude des fonctions"],
  complexes: [" complexe"],
  suites: [" suite"],
  coniques: [" conique", " ellipse", " parabole", " hyperbole"],
  arithmetique: [" arithmetique", " pgcd", " congruence", " divisibilite"],
  probabilites: [" probabilit"],
  equadiff: [" equation differentielle", " equations differentielles", " equadiff"],
  espace: [" espace "],
  stats: [" statistique", " stats "],
  "pc-organique": [" organique", " ester", " alcool"],
  "pc-acides-bases": [" acide", " base ", " bases ", " ph ", " dosage"],
  "pc-cinetique": [" cinetique"],
  "pc-newton": [" newton"],
  "pc-champs": [" champ uniforme", " champs uniformes", " champ electrique", " projectile"],
  "pc-induction": [" laplace", " induction"],
  "pc-lumiere": [" lumiere", " photon", " photoelectrique"],
  "pc-ondes": [" onde"],
  "pc-rlc": [" rc ", " rl ", " rlc ", " lc ", " condensateur", " bobine", " dipole", " rlc"],
  "pc-oscillations": [" oscillation", " oscillateur", " pendule", " ressort"],
  "pc-gravitation": [" gravitation", " satellite", " kepler"],
  "pc-nucleaire": [" radioactiv", " nucleaire", " fission", " fusion"],
  "svt-genetique": [" genetique", " hybrid", " brassage", " caryotype", " meiose", " gen "],
  "svt-neuro": [" neuro", " nerf", " synapse", " potentiel d action", " reflexe"],
  "svt-reproduction": [" reproduction", " ovaire", " testicule", " fecondation", " cycle sexuel"],
  "svt-regulation": [" regulation", " glycemie", " milieu interieur"],
  "svt-immuno": [" immun", " anticorps", " lymphocyte"],
};

/** Débuts de noms de fichiers de l'outil vidéo (pc_rlc_n01_…, maths_lnexp_n01_…, sn_gen_n01_…). */
const PREFIXES: [RegExp, ChapterId][] = [
  [/^maths?_lnexp/, "logexp"],
  [/^pc_rlc/, "pc-rlc"],
  [/^sn_gen/, "svt-genetique"],
];

/** Le chapitre d'un texte : d'abord le libellé exact, puis les mots-clés. */
export function chapitreDe(...textes: string[]): ChapterId | null {
  for (const t of textes) {
    const n = normaliser(t);
    if (n.trim() === "") continue;
    const exact = CHAPTERS.find((c) => normaliser(c.label.fr) === n);
    if (exact) return exact.id;
    let meilleur: { id: ChapterId; n: number } | null = null;
    for (const c of CHAPTERS) {
      const k = MOTS[c.id].filter((m) => n.includes(m)).length;
      if (k > 0 && (!meilleur || k > meilleur.n)) meilleur = { id: c.id, n: k };
    }
    if (meilleur) return meilleur.id;
  }
  return null;
}

/** « Terminale C et D » → CD, « Terminale C » → C, « Terminale D » → D ; sinon CD. */
export function serieDe(niveau: string): { serie: SerieVideo; devine: boolean } {
  const n = normaliser(niveau);
  const c = / c /.test(n);
  const d = / d /.test(n);
  if (c && d) return { serie: "CD", devine: false };
  if (c) return { serie: "C", devine: false };
  if (d) return { serie: "D", devine: false };
  return { serie: "CD", devine: true };
}

function entier(v: unknown): number | null {
  const n = Number(txt(v));
  return Number.isInteger(n) && n >= 1 && n <= 999 ? n : null;
}

export function deviner(sommaire: unknown, fichiers: { consignes?: string; consignes_ar?: string } = {}): Devine {
  const s = isObj(sommaire) ? sommaire : {};
  const app = isObj(s.app) ? s.app : {};
  const devine: Devine["devine"] = [];

  const titre = txt(app.titre) || txt(s.titre) || txt(s.slug);
  const slug = txt(s.slug).toLowerCase();

  // Chapitre : écrit par l'outil, sinon deviné.
  let chapitre = CHAPTERS.find((c) => c.id === txt(app.chapitre_id))?.id ?? null;
  if (!chapitre) {
    const prefixe = PREFIXES.find(([re]) => re.test(slug))?.[1] ?? null;
    chapitre = chapitreDe(txt(s.chapitre)) ?? prefixe ?? chapitreDe(titre, slug.replace(/_/g, " "));
    if (chapitre) devine.push("chapitre");
  }
  const matiere = chapitre ? CHAPTERS.find((c) => c.id === chapitre)!.subject : (["maths", "pc", "svt"] as const).find((m) => m === app.matiere) ?? null;

  // Série : écrite par l'outil, sinon d'après le niveau.
  let serie: SerieVideo;
  if (app.serie === "C" || app.serie === "D" || app.serie === "CD") serie = app.serie;
  else {
    const r = serieDe(txt(s.niveau));
    serie = r.serie;
    if (r.devine) devine.push("serie");
  }

  // Place : écrite par l'outil, sinon le numéro de la notion, sinon « …_n03_… » dans le nom.
  let ordre = entier(app.ordre);
  if (ordre === null) {
    ordre = entier(s.numero) ?? entier(/(?:^|_)n(\d{1,3})(?:_|$)/.exec(slug)?.[1]);
    if (ordre !== null) devine.push("ordre");
  }

  return {
    titre,
    titre_ar: txt(app.titre_ar),
    matiere,
    chapitre,
    serie,
    ordre,
    consignes: (fichiers.consignes ?? "").trim() || txt(app.consignes),
    consignes_ar: (fichiers.consignes_ar ?? "").trim() || txt(app.consignes_ar),
    devine,
  };
}
