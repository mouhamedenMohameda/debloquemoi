/**
 * Détection automatique des sous-questions dans un énoncé.
 *
 * COPIE VERBATIM de `src/lib/sub-questions.ts` du site (detectSubQuestions et
 * splitExercises).
 * Toute modification doit être faite dans les deux endroits pour rester
 * cohérente entre le web et le mobile.
 */

export function detectSubQuestions(text: string): string[] {
  if (!text) return [];

  const norm = text
    .replace(/\^\s*\\?circ/g, "°")
    .replace(/\\degree/g, "°")
    .replace(/º/g, "°");

  type Hit = { type: "num" | "sub" | "q"; value: string; pos: number };
  const hits: Hit[] = [];

  // Préfixes Markdown acceptés en début de ligne avant le marqueur de question :
  // titres #, gras * / _, citation >, puces - •, espaces.
  const MD = `[\\s#*_>\\-•]*`;
  const MD_ONLY = /^[\s#*_>\-•$]*$/u;
  const PART = `(?:Partie\\s+)?(?:[A-D]|I{1,3}|IV)\\s*[.)\\-]\\s*`;

  // NB: toutes les regex utilisent le flag `u` (Unicode) pour reconnaître
  // les lettres accentuées (É, È, Œ, Ç, etc.) via la classe \p{L}.

  // Style "1°" (Bac C classique). Peut apparaître après marqueurs MD ou
  // mid-texte après un non-mot.
  for (const m of norm.matchAll(
    new RegExp(`(?:^|\\n|[^\\w])${MD}(\\d{1,2})\\s*°`, "gu"),
  )) {
    hits.push({ type: "num", value: `${m[1]}°`, pos: (m.index ?? 0) + m[0].lastIndexOf(m[1], m[0].indexOf("°")) });
  }
  // Style "1." en début de ligne (avec marqueurs MD optionnels, partie « A. »
  // possible devant), suivi d'espace + lettre Unicode ou `(`.
  for (const m of norm.matchAll(
    new RegExp(`(?:^|\\n)${MD}(?:${PART})?(\\d{1,2})\\.\\s+(?=[\\p{L}(])`, "gu"),
  )) {
    hits.push({ type: "num", value: `${m[1]}.`, pos: (m.index ?? 0) + m[0].lastIndexOf(`${m[1]}.`) });
  }
  // Style "1-" / "1/" en début de ligne : « 1- Calculer… », « 2/ Montrer… »
  // (fréquent sur les photos de devoirs). « 1-a) » est vu plus bas.
  for (const m of norm.matchAll(
    new RegExp(`(?:^|\\n)${MD}(?:${PART})?(\\d{1,2})\\s*[-‑–/]\\s+(?=[\\p{L}(])`, "gu"),
  )) {
    hits.push({ type: "num", value: `${m[1]}-`, pos: (m.index ?? 0) + m[0].lastIndexOf(m[1]) });
  }
  // Style "1)" en début de ligne (avec marqueurs MD), pas précédé de "(".
  for (const m of norm.matchAll(
    new RegExp(`(?:^|\\n)${MD}(?:${PART})?(\\d{1,2})\\)\\s+(?=\\p{L})`, "gu"),
  )) {
    hits.push({ type: "num", value: `${m[1]})`, pos: (m.index ?? 0) + m[0].lastIndexOf(`${m[1]})`) });
  }
  // Sous-lettre "a)" suivie d'une majuscule Unicode (ou guillemet français).
  for (const m of norm.matchAll(
    /(^|[^\w°])([a-z])\s*\)(?=\s*[\p{Lu}«])/gu,
  )) {
    hits.push({ type: "sub", value: `${m[2]})`, pos: (m.index ?? 0) + m[1].length });
  }
  // Sous-lettre "a)" en début de ligne (ou après « 1° »), suivie de n'importe
  // quoi : « a) montrer… », « b) $f$ est… ».
  for (const m of norm.matchAll(
    new RegExp(`(^|\\n)(${MD}(?:\\d{1,2}\\s*(?:°|\\.|\\)|[-‑–/])\\s*)?)([a-h])\\s*\\)\\s+(?=\\S)`, "gu"),
  )) {
    hits.push({ type: "sub", value: `${m[3]})`, pos: (m.index ?? 0) + m[1].length + m[2].length });
  }
  // Numéro collé à sa lettre : « 1-a) », « 2.b) », « 3/a) » ouvrent la question N.
  for (const m of norm.matchAll(
    new RegExp(`(?:^|\\n)${MD}(\\d{1,2})\\s*([.)°]|[-‑–/])\\s*(?=[a-h]\\s*\\))`, "gu"),
  )) {
    const sep = /[-‑–/]/u.test(m[2]) ? "-" : m[2];
    hits.push({ type: "num", value: `${m[1]}${sep}`, pos: (m.index ?? 0) + m[0].lastIndexOf(m[1]) });
  }
  // "Question N" avec lettre optionnelle : en début de ligne ou après une fin
  // de phrase (« d'après la question 2 » est un renvoi).
  for (const m of norm.matchAll(/(^|\n|[.?!:]\s+)([\s#*_>\-•]*)Question\s+(\d+[a-z]?)/giu)) {
    hits.push({ type: "q", value: `Question ${m[3]}`, pos: (m.index ?? 0) + m[1].length + m[2].length });
  }
  // Style "N-M" ou "N.M" (sous-numérotation par tiret ou point : 2-1, 3.1...).
  // Très utilisé dans les sujets de physique-chimie du Bac. On accepte aussi
  // les espaces autour du séparateur (3 - 1, 3 .1) et les démarrages mid-ligne
  // après une ponctuation de phrase.
  for (const m of norm.matchAll(
    new RegExp(
      `(^|\\n|[.;)]\\s+)(${MD})(\\d{1,2}\\s*[-‑–.]\\s*(?:\\d{1,2}|[a-z]))\\s+(?=\\p{L})`,
      "gu",
    ),
  )) {
    // Normalise : enlève les espaces internes pour avoir "3-1" propre.
    const value = m[3].replace(/\s+/g, "");
    hits.push({ type: "q", value, pos: (m.index ?? 0) + m[1].length + m[2].length });
  }
  // Style "N " (chiffre seul + espace + majuscule, sans ponctuation).
  // Pour les sujets où "1 Ecrire ...", "2 Tracer ..." apparaissent en début
  // de ligne. Plus risqué : on exige une majuscule juste après pour éviter
  // de prendre "il y a 5 espèces..." comme un marqueur.
  for (const m of norm.matchAll(
    new RegExp(`(?:^|\\n)${MD}(\\d{1,2})\\s+(?=\\p{Lu})`, "gu"),
  )) {
    // On crée des marqueurs "N°" qui s'agrègent comme les autres.
    hits.push({ type: "num", value: `${m[1]}`, pos: (m.index ?? 0) + m[0].lastIndexOf(m[1]) });
  }

  // Parties explicites : « Partie A », ou « A. » / « II. » en début de ligne.
  const parts: { name: string; pos: number }[] = [];
  for (const m of norm.matchAll(/(^|\n|[.?!:]\s+)[\s#*_>\-•]*Partie\s+([A-D]|I{1,3}|IV)\b/gu)) {
    parts.push({ name: m[2], pos: (m.index ?? 0) + m[1].length });
  }
  for (const m of norm.matchAll(/(^|\n)[\s#*_>\-•]*([A-D]|I{1,3}|IV)\s*[.)\-]\s+(?=\S)/gu)) {
    const p = (m.index ?? 0) + m[1].length;
    if (!parts.some((x) => Math.abs(x.pos - p) < 3)) parts.push({ name: m[2], pos: p });
  }
  parts.sort((a, b) => a.pos - b.pos);
  const partAt = (pos: number) => {
    let name = "";
    for (const p of parts) if (p.pos <= pos) name = p.name;
    return name;
  };

  // Texte de la ligne avant le marqueur.
  const before = (pos: number) => norm.slice(norm.lastIndexOf("\n", pos - 1) + 1, pos);
  // Marqueur en tête de ligne (après MD, partie « A. » ou « Partie A »).
  const lineStart = (pos: number) =>
    MD_ONLY.test(before(pos).replace(/^[\s#*_>\-•]*(?:Partie\s+)?(?:[A-D]|I{1,3}|IV)\s*[.)\-]?\s+/u, ""));
  // Renvoi : « question 1° d) », « (on pourra utiliser 2° b)) », « d'après 3° ».
  const isReference = (pos: number) => {
    const b = before(pos);
    if ((b.match(/\(/g)?.length ?? 0) > (b.match(/\)/g)?.length ?? 0)) return true;
    return /(?:questions?|utilis\w*|d['’]apr[eè]s|cf\.?|voir|trouv\w*|obtenu\w*|établi\w*|résultats?)\s*(?:la\s+|les\s+|des\s+|du\s+|au\s+)?(?:question\s+)?\$?\s*$/iu.test(b.slice(-40));
  };

  hits.sort((a, b) => a.pos - b.pos || (a.type === "num" ? -1 : 1));

  let currentSection: string | null = null;
  let currentPart = "";
  const tagged: { part: string; label: string }[] = [];
  const sectionsWithChildren = new Set<string>();
  const done = new Set<number>();

  let lastNum = 0;
  for (const h of hits) {
    if (done.has(h.pos)) continue;
    if (isReference(h.pos)) continue;
    const start = lineStart(h.pos);
    const part = partAt(h.pos);
    if (part !== currentPart) {
      currentPart = part;
      lastNum = 0;
      currentSection = null;
    }
    if (h.type === "num") {
      // Au milieu d'une ligne, un numéro qui saute (« un angle de 30° » après
      // la question 3°) ou qui recule (renvoi) n'est pas une question.
      // En tête de ligne, il est gardé s'il saute d'une question au plus (une
      // question a pu manquer à la lecture) ; un retour en arrière y ouvre une
      // nouvelle partie. Un grand saut (« b) » lu « 6) ») reste ignoré.
      const n = Number(/^\d+/.exec(h.value)?.[0] ?? 0);
      if (lastNum > 0 && (start ? n > lastNum + 2 : n > lastNum + 1 || n <= lastNum)) continue;
      lastNum = n;
      currentSection = h.value;
      tagged.push({ part, label: currentSection });
    } else if (h.type === "sub") {
      const label = currentSection ? `${currentSection} ${h.value}` : h.value;
      if (currentSection) sectionsWithChildren.add(`${part}|${currentSection}`);
      tagged.push({ part, label });
    } else {
      // type "q" — peut être "Question N", "N-M" ou "N.M".
      // Si c'est sous-numérotation, on marque le parent comme ayant des enfants.
      const parent = /^(\d{1,2})[-‑–.]/.exec(h.value);
      if (parent) {
        // Le parent peut exister sous différents formats : "3", "3.", "3°"
        for (const f of ["", ".", "°", ")"]) sectionsWithChildren.add(`${part}|${parent[1]}${f}`);
      }
      currentSection = null;
      tagged.push({ part, label: h.value });
    }
    done.add(h.pos);
  }

  const kept = tagged.filter((t) => !sectionsWithChildren.has(`${t.part}|${t.label}`));
  // Même étiquette dans deux parties : on préfixe par la partie.
  const named = new Set(kept.map((t) => t.part).filter(Boolean));
  const clash =
    named.size >= 2 &&
    kept.some((t, i) => kept.some((o, j) => j !== i && o.part !== t.part && o.label === t.label));
  const seen = new Set<string>();
  const results: string[] = [];
  for (const t of kept) {
    const label = clash && t.part ? `${t.part}. ${t.label}` : t.label;
    if (seen.has(label)) continue;
    seen.add(label);
    results.push(label);
  }
  return results;
}

// ─── Photo de plusieurs exercices ───────────────────────────────────────────
//
// Une photo peut montrer deux exercices (ou plus) l'un après l'autre. Chacun a
// ses propres questions numérotées à partir de 1 : lus comme un seul énoncé,
// les « 1. a) » du 2e exercice se confondent avec ceux du 1er et disparaissent,
// et tout le texte est corrigé au prix d'un seul exercice. On découpe donc le
// texte par titre d'exercice ; l'élève choisit l'exercice à corriger, et chaque
// exercice est payé comme un exercice.

// Titre d'exercice en tête de ligne : « Exercice 2 (5 points) », « **EXERCICE II** »,
// « Exercice n°3 : », « Ex 2 », « Problème », « التمرين الثاني ».
const EXERCISE_HEADING = new RegExp(
  String.raw`^[\s#*_>\-•]*(?:(?:exercice|exercise|exo|ex\.?)\s*(?:n\s*[°º]|no\.?)?\s*(?:\d{1,2}|[IVX]{1,4}|premier|deuxi[eè]me|troisi[eè]me|quatri[eè]me|cinqui[eè]me)\b|probl[eè]me\b|التمرين\s*(?:\d{1,2}|ال\S+))`,
  "iu",
);
// Même titre au milieu d'une ligne (texte d'un seul bloc), après une fin de
// phrase, écrit avec une majuscule et suivi de son numéro (« … $S=O$.
// Exercice 2 (5 points) 1. … », « … PGCD. Exercice 2 On définit … »).
const EXERCISE_HEADING_INLINE = new RegExp(
  String.raw`([.?!;)\]$|])[ \t]+(?=[*_]*(?:Exercice|EXERCICE|Exercise|EXERCISE)\s*(?:n\s*[°º])?\s*(?:\d{1,2}|[IVX]{1,4})\b[*_]*\s*(?:\(\s*\d+(?:[.,]\d+)?\s*(?:points?|pts)\s*\)|[:\-–]|[\p{Lu}\d$]))`,
  "gu",
);

export type StatementExercise = {
  /** Titre tel qu'écrit (« Exercice 2 (5 points) »), sans gras. */
  title: string;
  /** Texte de l'exercice, titre compris. */
  text: string;
};

/**
 * Exercices d'un texte. Renvoie au moins 2 exercices seulement si le texte a
 * au moins deux titres d'exercice ; sinon [] (un seul exercice : rien à
 * découper). Un en-tête avant le premier titre (« Bac 2019, série D ») reste
 * avec le premier exercice.
 */
export function splitExercises(text: string): StatementExercise[] {
  if (!text) return [];
  const lines = text.replace(EXERCISE_HEADING_INLINE, "$1\n").split("\n");
  const starts: number[] = [];
  let inFence = false;
  for (let i = 0; i < lines.length; i++) {
    if (/^\s*(```|~~~)/.test(lines[i])) inFence = !inFence;
    if (!inFence && EXERCISE_HEADING.test(lines[i])) starts.push(i);
  }
  if (starts.length < 2) return [];
  const out: StatementExercise[] = [];
  for (let k = 0; k < starts.length; k++) {
    const from = k === 0 ? 0 : starts[k];
    const to = k + 1 < starts.length ? starts[k + 1] : lines.length;
    const chunk = lines.slice(from, to).join("\n").trim();
    const title = lines[starts[k]]
      .replace(/[*_#>•]/g, "")
      .replace(/\s+/g, " ")
      .trim()
      .slice(0, 60);
    out.push({ title, text: chunk });
  }
  return out;
}
