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
