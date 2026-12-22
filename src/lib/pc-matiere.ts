/**
 * Physique ou chimie ? Décidé d'après l'exercice lui-même, pas seulement
 * d'après l'onglet choisi par l'élève (un exercice de chimie envoyé sous
 * « Physique » était corrigé par le professeur de physique).
 *
 * Sans IA et sans dépendance : utilisable côté serveur, côté client et dans
 * les tests (node --test src/lib/pc-matiere.test.ts).
 */

/** Chapitres de chimie, quel que soit leur intitulé exact dans la base. */
export const CHAPITRE_CHIMIE = /chimi|cin[ée]tique|acide|est[ée]rif|tampon|organique|oxydo/i;

export type PcSubject = "physique" | "chimie";

// « \b » de JavaScript ignore les lettres accentuées (é, è…) : on le remplace
// par une frontière de mot Unicode.
const W = String.raw`[\p{L}\p{N}_]`;
const B = `(?:(?<=${W})(?!${W})|(?<!${W})(?=${W}))`;
const w = (src: string) => new RegExp(src.replace(/\\b/g, B), "iu");

// Chaque motif compte une fois, même s'il revient plusieurs fois.
const CHIMIE: RegExp[] = [
  w(String.raw`\bmol\s*(?:\/|\.|·)\s*L\b|\bmmol\b|\bmol\s*\.?\s*L\s*\^?\s*\{?-1`),
  w(String.raw`\bpK_?\{?a\b|\bK_?\{?a\}?\s*=|\bpH\b`),
  w(String.raw`\bacide\b|\bbasique\b|\bbase\s+(?:forte|faible|conjugu)`),
  w(String.raw`\best[eè]r(?:e|ification)\b|\bhydrolyse\b|\bsaponification\b`),
  w(String.raw`\balcool\b|\bald[ée]hyde\b|\bc[ée]tone\b|\bamine\b|\bamide\b|\banhydride\b|\bchlorure\s+d['’]acyle\b`),
  w(String.raw`\bdosage\b|\btitrage\b|\b[ée]quivalence\b|\bindicateur\s+color[ée]`),
  w(String.raw`\bavancement\b|\br[ée]actifs?\b|\b[ée]quation[- ]bilan\b|\bproportions\s+st[œo]e?chiom[ée]triques\b`),
  w(String.raw`\bconcentration\s+molaire\b|\bquantit[ée]\s+de\s+mati[èe]re\b|\bsolution\s+aqueuse\b|\bsolution\s+tampon\b`),
  w(String.raw`\boxyd(?:ant|ation|er)\b|\br[ée]duct(?:eur|ion)\b|\bcouples?\s+(?:oxydant|redox|acide)`),
  w(String.raw`\bcatalyseur\b|\bvitesse\s+(?:volumique|de\s+(?:formation|disparition|la\s+r[ée]action))\b|\btemps\s+de\s+demi-r[ée]action\b`),
  w(String.raw`\bF\.?S\.?D\b|\bformule\s+semi-d[ée]velopp[ée]e\b|\bnom\s+syst[ée]matique\b`),
];

const PHYSIQUE: RegExp[] = [
  w(String.raw`\bforces?\b|\bnewton\b|\bacc[ée]l[ée]ration\b|\bplan\s+inclin[ée]\b`),
  w(String.raw`\bressort\b|\bpendule\b|\boscillat(?:eur|ions?)\s+m[ée]caniques?\b`),
  w(String.raw`\bchamp\s+(?:magn[ée]tique|[ée]lectrique|de\s+pesanteur|de\s+gravitation)\b`),
  w(String.raw`\bcondensateur\b|\bbobine\b|\binductance\b|\br[ée]sistor\b|\bimp[ée]dance\b|\bg[ée]n[ée]rateur\b`),
  w(String.raw`\bintensit[ée]\s+du\s+courant\b|\btension\s+(?:[ée]lectrique|aux\s+bornes)\b|\bf\.?\s?[ée]\.?\s?m\b`),
  w(String.raw`\bonde\b|\blongueur\s+d['’]onde\b|\bc[ée]l[ée]rit[ée]\b|\bfranges?\b|\binterf[ée]rences?\b`),
  w(String.raw`\bsatellite\b|\bgravitation\b|\borbite\b`),
  w(String.raw`\bnoyau\b|\bradioacti(?:f|ve|vit[ée])\b|\bd[ée]sint[ée]gration\b|\bdemi-vie\b`),
  w(String.raw`\bphoton\b|\bphoto[ée]lectrique\b|\btravail\s+d['’]extraction\b`),
  w(String.raw`\b[ée]nergie\s+(?:cin[ée]tique|potentielle|m[ée]canique)\b|\bm\s*\/\s*s\b`),
  w(String.raw`\bspectrographe\b|\bparticules?\s+charg[ée]es?\b`),
];

const hits = (text: string, list: RegExp[]) => list.reduce((n, re) => n + (re.test(text) ? 1 : 0), 0);

/**
 * Matière de l'exercice d'après son texte, ou null si ce n'est pas net
 * (exercice trop court, QCM mêlant physique et chimie…) : on garde alors
 * l'onglet choisi.
 */
export function pcSubjectFromText(text: string): PcSubject | null {
  const t = text ?? "";
  const c = hits(t, CHIMIE);
  const p = hits(t, PHYSIQUE);
  if (c >= 2 && c >= 2 * p) return "chimie";
  if (p >= 2 && p >= 2 * c) return "physique";
  return null;
}

/**
 * Matière à utiliser pour corriger. `requested` : l'onglet de l'élève.
 * Un exercice reconnu dans les annales (chapitre connu) décide seul ; sinon,
 * le texte. Hors physique-chimie, rien ne change.
 */
export function pcSubjectFor(
  requested: string,
  exercise: string,
  known?: { matiere_id?: string | null; chapitre?: string | null } | null,
): string {
  if (requested !== "physique" && requested !== "chimie") return requested;
  if (known?.matiere_id === "pc" && known.chapitre) {
    return CHAPITRE_CHIMIE.test(known.chapitre) ? "chimie" : "physique";
  }
  return pcSubjectFromText(exercise) ?? requested;
}

// ─── Matière détectée automatiquement (une seule entrée « Corriger ») ──────
//
// L'élève n'a plus à choisir maths, physique ou chimie : la matière vient de
// l'exercice reconnu dans les annales, sinon de son texte. Un lien « Ce n'est
// pas la bonne matière ? » sous la réponse permet de la forcer.

export type AppSubject = "math" | "physique" | "chimie" | "svt";

/** Marques propres à la SVT (génétique, reproduction, nerfs, immunité, régulation, géologie). */
const SVT: RegExp[] = [
  w(String.raw`\ball[èe]les?\b|\bg[ée]notypes?\b|\bph[ée]notypes?\b|\bh[ée]t[ée]rozygotes?\b|\bhomozygotes?\b|\bhybrides?\b`),
  w(String.raw`\bcroisements?\b|\bdrosophiles?\b|\barbre\s+g[ée]n[ée]alogique\b|\bg[èe]nes?\s+(?:li[ée]s|ind[ée]pendants)\b|\bcaryotype\b|\bm[ée]iose\b|\bgam[èe]tes?\b`),
  w(String.raw`\bovaires?\b|\bfollicules?\b|\bovulation\b|\but[ée]rus\b|\bendom[èe]tre\b|\bvoies\s+g[ée]nitales\b`),
  w(String.raw`\btesticules?\b|\bspermato(?:zo[ïi]des?|g[ée]n[èe]se)\b|\bovocytes?\b|\bovules?\b|\bf[ée]cond(?:ation|[ée]e?s?)\b|\bnidation\b`),
  w(String.raw`\bcycle\s+(?:sexuel|menstruel|ovarien|ut[ée]rin)\b|\b(?:œ|oe)stradiol\b|\bprogest[ée]rone\b|\btestost[ée]rone\b|\bhypophyse\b|\bhypothalamus\b|\bgonadostimulines?\b`),
  w(String.raw`\bneurones?\b|\bsynapses?\b|\bpotentiel\s+(?:d['’]action|de\s+repos|post-?synaptique)\b`),
  w(String.raw`\binflux\s+nerveux\b|\bmessage\s+nerveux\b`),
  w(String.raw`\bfibres?\s+nerveuses?\b|\bnerfs?\b|\bmoelle\s+[ée]pini[èe]re\b`),
  w(String.raw`\bneurotransmetteurs?\b|\bac[ée]tylcholine\b|\br[ée]flexes?\b|\bmotoneurones?\b|\bmyotatique\b|\bmuscles?\s+(?:extenseur|fl[ée]chisseur)s?\b`),
  w(String.raw`\banticorps\b|\bantig[èe]nes?\b|\blymphocytes?\b|\bmacrophages?\b|\bphagocytose\b`),
  w(String.raw`\bimmunit[ée]\b|\bimmunitaires?\b|\bvaccin(?:ation)?\b|\bVIH\b|\bsida\b|\banaphylactiques?\b|\ballergi|\bhistamine\b`),
  w(String.raw`\bglyc[ée]mie\b|\binsuline\b|\bglucagon\b|\bpancr[ée]as\b|\bpression\s+art[ée]rielle\b|\bn[ée]phrons?\b|\baldost[ée]rone\b|\bADH\b|\bvol[ée]mie\b|\bhormones?\b`),
  w(String.raw`\bs[ée]ismes?\b|\bplaques?\s+(?:tectoniques?|lithosph[ée]riques?)\b|\bsubduction\b|\bdorsale\b|\bfossiles?\b|\bstrates?\b|\bstratigraph|\bmagma\b|\bgranites?\b|\bbasaltes?\b|\bm[ée]tamorphisme\b`),
];

/** Marques propres aux maths (absentes des sujets de physique-chimie). */
const MATH: RegExp[] = [
  w(String.raw`\bsuites?\s+(?:num[ée]riques?|g[ée]om[ée]triques?|arithm[ée]tiques?|\(?\s*[uvw]_?\{?n)|\b[uvw]_\{?n\s*\+\s*1\b|\(\s*[uvw]_\{?n\}?\s*\)`),
  w(String.raw`\\lim\b|\blimites?\s+(?:de\s+[fgh]\b|en\s+[+-]?\s*(?:\\infty|∞|l['’]infini))`),
  w(String.raw`\bint[ée]grales?\b|\bprimitives?\b|\\int\b`),
  w(String.raw`\bnombres?\s+complexes?\b|\bplan\s+complexe\b|\baffixes?\b|\bforme\s+(?:alg[ée]brique|trigonom[ée]trique)\b`),
  w(String.raw`\bprobabilit[ée]s?\b|\bvariable\s+al[ée]atoire\b|\bloi\s+binomiale\b|\bespérance\b|\burnes?\b`),
  w(String.raw`\bfonctions?\s+(?:[fgh]\b|num[ée]riques?|logarithmes?|exponentielles?)|\b[fgh]\s*\(\s*x\s*\)\s*=`),
  w(String.raw`\btableau\s+de\s+variations?\b|\basymptotes?\b|\bcourbe\s+repr[ée]sentative\b|\bbranches?\s+infinies?\b|\bd[ée]rivabilit[ée]\b|\bcontinuit[ée]\b`),
  w(String.raw`\bPGCD\b|\bcongruen(?:ce|t)s?\b|\bmodulo\b|\bnombres?\s+premiers?\b|\bdivisibilit[ée]\b|\bdiophantienne\b`),
  w(String.raw`\bsimilitudes?\b|\bhomoth[ée]ties?\b|\brotation\s+de\s+centre\b|\bbarycentre\b|\bproduit\s+scalaire\b|\bconiques?\b|\bellipses?\b|\bhyperboles?\b`),
  w(String.raw`\br[ée]currence\b|\bmatrices?\b|\bbijection\b|\bensemble\s+de\s+d[ée]finition\b|\bdomaine\s+de\s+d[ée]finition\b`),
];

/**
 * Matière de l'exercice d'après son texte (maths, physique, chimie ou SVT),
 * ou null si rien ne ressort (texte trop court, autant de maths que de
 * physique-chimie).
 */
export function subjectFromText(text: string): AppSubject | null {
  const t = text ?? "";
  const m = hits(t, MATH);
  const c = hits(t, CHIMIE);
  const p = hits(t, PHYSIQUE);
  // SVT : au moins deux marques, et plus que toutes les autres matières
  // réunies (un exercice de neurophysiologie parle aussi d'intensité, de m/s).
  const s = hits(t, SVT);
  if (s >= 2 && s > m + c + p) return "svt";
  if (m > c + p) return "math";
  if (c + p > m) return c > p ? "chimie" : "physique";
  return null;
}

/**
 * Matière à utiliser quand l'élève n'en a pas choisi : l'exercice reconnu
 * dans les annales décide seul (maths, ou physique/chimie par son chapitre),
 * sinon le texte, sinon les maths.
 */
export function autoSubjectFor(
  exercise: string,
  known?: { matiere_id?: string | null; chapitre?: string | null } | null,
): AppSubject {
  if (known?.matiere_id === "math") return "math";
  if (known?.matiere_id === "svt") return "svt";
  if (known?.matiere_id === "pc" && known.chapitre) {
    return CHAPITRE_CHIMIE.test(known.chapitre) ? "chimie" : "physique";
  }
  return subjectFromText(exercise) ?? "math";
}
