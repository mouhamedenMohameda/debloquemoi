// Détection des questions d'un énoncé — partagée par le client (bouton
// « Corriger les N questions ») et le serveur (contrôle de couverture).

// Détecte les marqueurs de sous-questions (1°, 2° a), b), Question 3...).
// - Normalise la sortie OCR LaTeX (^\circ, \circ, \degree) en ° littéral.
// - Évite les faux positifs comme "(1)" en exigeant le symbole °.
// - Un renvoi dans une phrase (« la question 1° d) », « (on pourra utiliser
//   2° b)) ») n'est pas une question.
// - « Partie A / Partie B » numérotées pareil : les étiquettes prennent la
//   partie en préfixe (« A. 1° »), sinon les questions se confondraient.
// Sans lookbehind : le même code tourne dans l'appli (Hermes).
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

/**
 * Numéros de questions de premier niveau ("1", "2", "3"…) d'un énoncé.
 * Sert au contrôle de couverture côté serveur : chaque numéro de l'énoncé
 * doit avoir une réponse.
 */
export function topLevelQuestionNumbers(exercise: string): string[] {
  const nums = new Set<string>();
  for (const q of detectSubQuestions(exercise)) {
    const m = /^(?:Question\s+)?(\d{1,2})/.exec(q);
    if (m) nums.add(String(Number(m[1])));
  }
  return [...nums].sort((a, b) => Number(a) - Number(b));
}

/** Le texte de la réponse contient-il un en-tête pour la question `n` ? */
function answerCovers(answer: string, n: string): boolean {
  const norm = answer.replace(/\^\s*\\?circ/g, "°").replace(/º/g, "°");
  const re = new RegExp(
    // "## Question 2° a)", "**2°**", "2.", "2)", "2-1", "2.1", "السؤال 2"
    `(?:^|\\n)[\\s#*_>\\-•]*(?:(?:Question|Q|السؤال)\\s*)?${n}(?!\\d)\\s*(?:°|\\.|\\)|[-‑–]|\\s*[a-h]\\)|\\*|$|\\s)`,
    "giu",
  );
  return re.test(norm);
}

/**
 * Questions de premier niveau de l'énoncé absentes de la réponse.
 * Renvoie [] si l'énoncé n'a pas (ou qu'une seule) question numérotée :
 * dans ce cas on ne peut rien vérifier.
 */
export function missingQuestions(exercise: string, answer: string): string[] {
  const nums = topLevelQuestionNumbers(exercise);
  if (nums.length < 2) return [];
  return nums.filter((n) => !answerCovers(answer, n));
}

// ─── Structure des questions : correction guidée et contrôle complet ────────
//
// detectSubQuestions donne la liste ordonnée des questions de l'énoncé
// (« 1° a) », « 1° b) », « 2° »…). Le prompt demande une section par question,
// sous le titre exact `## Question 1° a)` ; ici on vérifie que chaque question a
// sa section, une seule fois et dans l'ordre, et on remet l'ordre si besoin.

/** Clé stable d'une question : « 1° a) » → "1.a", « Question 2 » → "2", « 3-1 » → "3.1",
 *  « B. 1° a) » (partie en préfixe) → "B.1.a". */
export function questionKey(label: string): string | null {
  let t = label
    .replace(/\^\s*\\?circ/g, "°")
    .replace(/º/g, "°")
    .replace(/^\s*(?:Question|Q|السؤال)\s*/iu, "");
  const p = /^(?:Partie\s+)?([A-D]|I{1,3}|IV)\s*[.)\-]\s*(?=\d)/u.exec(t);
  if (p) t = t.slice(p[0].length);
  const m = /^(\d{1,2})\s*(?:°|\.|\)|[-‑–])?\s*(?:([a-h])\b\s*\)?|(\d{1,2})\b)?/u.exec(t);
  if (!m) return null;
  const sub = m[2] ?? m[3];
  const key = sub ? `${Number(m[1])}.${sub}` : String(Number(m[1]));
  return p ? `${p[1]}.${key}` : key;
}

/** Questions de l'énoncé à contrôler (au moins 2), avec leur titre et leur clé. */
export function statementQuestions(exercise: string): { label: string; key: string }[] {
  const out: { label: string; key: string }[] = [];
  const seen = new Set<string>();
  for (const label of detectSubQuestions(exercise)) {
    const key = questionKey(label);
    if (!key || seen.has(key)) continue;
    seen.add(key);
    out.push({ label, key });
  }
  return out.length >= 2 ? out : [];
}

/** Titre à demander à l'IA pour une question : `## Question 1° a)`. */
export function questionTitle(label: string): string {
  return /^Question\s/i.test(label) ? `## ${label}` : `## Question ${label}`;
}

type Section = { key: string | null; text: string };

const HEADING = /^#{1,6}\s*(?:\*\*)?\s*((?:Question|Q|السؤال)?\s*(?:(?:Partie\s+)?(?:[A-D]|I{1,3}|IV)\s*[.)\-]\s*(?=\d))?\d{1,2}\s*(?:°|\^\s*\\?circ|º|\.|\)|[-‑–])?\s*(?:[a-h]\s*\)|\d{1,2}\b)?)/iu;
// Titre en gras seulement s'il dit « Question » : « **Question 2° a)** ».
// (« **1.** » seul est souvent une étape de calcul, pas une question.)
const BOLD_HEADING = /^\*\*\s*((?:Question|السؤال)\s*(?:(?:Partie\s+)?(?:[A-D]|I{1,3}|IV)\s*[.)\-]\s*(?=\d))?\d{1,2}\s*(?:°|\^\s*\\?circ|º|\.|\)|[-‑–])?\s*(?:[a-h]\s*\)|\d{1,2}\b)?)/iu;
// Sous-titre d'une lettre seule sous une question numérotée : « **a)** », « ### a) ».
const SUB_HEADING = /^(?:#{1,6}\s*|\*\*\s*)([a-h])\s*\)/u;

/** Découpe une réponse en sections par titre de question (le préambule a la clé null). */
export function answerSections(answer: string): Section[] {
  const lines = (answer ?? "").split("\n");
  const out: Section[] = [{ key: null, text: "" }];
  let parent: string | null = null;
  let inFence = false;
  for (const line of lines) {
    if (/^\s*(```|~~~)/.test(line)) inFence = !inFence;
    let key: string | null = null;
    if (!inFence) {
      const h = HEADING.exec(line.trim()) ?? BOLD_HEADING.exec(line.trim());
      if (h) key = questionKey(h[1]);
      else if (parent) {
        const s = SUB_HEADING.exec(line.trim());
        if (s) key = `${parent}.${s[1]}`;
      }
    }
    if (key) {
      // Parent d'une sous-lettre : « 2 » pour "2.a", « B.2 » pour "B.2.a".
      const pm = /^((?:[A-D]|I{1,3}|IV)\.)?(\d{1,2})/u.exec(key);
      parent = pm ? `${pm[1] ?? ""}${pm[2]}` : key;
      out.push({ key, text: line });
    } else {
      const cur = out[out.length - 1];
      cur.text = cur.text ? `${cur.text}\n${line}` : line;
    }
  }
  return out;
}

export type Coverage = {
  /** Questions de l'énoncé (vide si moins de 2 : rien à contrôler). */
  questions: { label: string; key: string }[];
  /** Questions sans section dans la réponse. */
  missing: { label: string; key: string }[];
  /** Les sections sont-elles dans l'ordre de l'énoncé ? */
  ordered: boolean;
};

export function coverage(exercise: string, answer: string): Coverage {
  const questions = statementQuestions(exercise);
  if (!questions.length) return { questions, missing: [], ordered: true };
  const sections = answerSections(answer).filter((s) => s.key);
  const keys = new Set(sections.map((s) => s.key!));
  const missing = questions.filter((q) => !keys.has(q.key));
  const rank = new Map(questions.map((q, i) => [q.key, i]));
  let last = -1;
  let ordered = true;
  for (const s of sections) {
    const r = rank.get(s.key!);
    if (r === undefined) continue;
    if (r < last) ordered = false;
    last = Math.max(last, r);
  }
  return { questions, missing, ordered };
}

/** Remet les sections dans l'ordre de l'énoncé (contenu inchangé). Une section
 *  au titre inconnu reste collée à la section qui la précède. */
export function reorderAnswer(exercise: string, answer: string): string {
  const questions = statementQuestions(exercise);
  if (!questions.length) return answer;
  const rank = new Map(questions.map((q, i) => [q.key, i]));
  const sections = answerSections(answer);
  // Une question qui revient deux fois (titre d'étape « ### 1. … » dans une
  // autre question, par exemple) : découpage pas sûr, on ne touche à rien.
  const seen = new Set<string>();
  for (const s of sections) {
    if (!s.key || !rank.has(s.key)) continue;
    if (seen.has(s.key)) return answer;
    seen.add(s.key);
  }
  const pre = sections[0];
  const groups: { r: number; i: number; parts: string[] }[] = [];
  sections.slice(1).forEach((s, i) => {
    const r = s.key ? rank.get(s.key) : undefined;
    if (r === undefined && groups.length) groups[groups.length - 1].parts.push(s.text);
    else groups.push({ r: r ?? -1, i, parts: [s.text] });
  });
  groups.sort((a, b) => a.r - b.r || a.i - b.i);
  const body = groups.map((g) => g.parts.join("\n").replace(/\s+$/, "")).join("\n\n");
  return [pre.text.replace(/\s+$/, ""), body].filter(Boolean).join("\n\n");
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

// ─── Mise en page de l'énoncé : une question par ligne ──────────────────────

const BREAK = "\u0000QBR\u0000";
const MATH_SEG = /(\$\$[\s\S]+?\$\$|\$[^$\n]+?\$)/g;
const DEG_MATH = /^\$\s*\d{1,2}\s*\^\s*\{?\s*\\(?:circ|degree)\s*\}?\s*\$$/;
// Fin de phrase (ou début de texte) : seul endroit où un marqueur ouvre une question.
const ENDS_SENTENCE = /(?:^|[.?!:;)\]])\s*$/;

/**
 * Remet chaque question au début d'un paragraphe quand la lecture de la photo
 * a tout mis sur une seule ligne. Un marqueur (« 2° », « $2^\circ$ », « a) »,
 * « 2. ») n'ouvre une question qu'après une fin de phrase, pour ne pas couper
 * « un angle de 30° ». L'intérieur des formules n'est jamais modifié.
 */
// Un numéro seul juste avant (« 1 » de « 1. a) ») : début de ligne ou espace devant.
const BARE_NUMBER = new RegExp(`(?:^|\\s|${BREAK})\\d{1,2}\\s*$`, "u");

export function layoutStatement(text: string): string {
  if (!text) return text;
  const parts = text.split(MATH_SEG);
  const romanParts = /(?:^|[\s.?!:)])I\s*[.)]\s+\p{Lu}/u.test(text) && /(?:^|[\s.?!:)])II\s*[.)]\s+\p{Lu}/u.test(text);
  let out = "";
  for (let i = 0; i < parts.length; i++) {
    let p = parts[i];
    if (i % 2 === 1) {
      out += DEG_MATH.test(p) && (ENDS_SENTENCE.test(out) || /\n[ \t]*$/.test(out)) ? BREAK + p : p;
      continue;
    }
    const lead = ENDS_SENTENCE.test(out);
    // « 2° » en tête de morceau, juste après une fin de phrase
    if (lead) p = p.replace(/^[ \t]*(?=\d{1,2}\s*[°º])/u, BREAK);
    // « 2° » / « a) » / « 2. » après une fin de phrase (ou après « 1° »)
    p = p.replace(/([.?!:;)\]])[ \t]+(?=\d{1,2}\s*[°º](?!\w))/gu, `$1${BREAK}`);
    // « Exercice 2 (4 points) 1. On considère » : la question 1 commence après le titre.
    p = p.replace(/(\b(?:points?|pts)\s*\))[ \t]+(?=\d{1,2}\s*(?:[.)]|[°º]))/giu, `$1${BREAK}`);
    // Parties « I. » puis « II. » dans un texte d'un seul bloc : une ligne chacune.
    if (romanParts) p = p.replace(/([.?!:)])[ \t]+(?=(?:I{1,3}|IV)\s*[.)]\s+\p{Lu})/gu, `$1${BREAK}`);
    // « 1. a) » : on coupe avant « 1. », jamais entre le numéro et sa lettre.
    p = p.replace(/([.?!:])[ \t]+(?=\d{1,2}\s*[.)]\s*[a-h]\s*\)\s)/gu, `$1${BREAK}`);
    p = p.replace(/([.?!:;)\]])[ \t]+(?=[a-h]\s*\)\s*[\p{Lu}«])/gu, (m, c: string, off: number, s: string) =>
      ".)".includes(c) && BARE_NUMBER.test(s.slice(0, off)) ? m : c + BREAK,
    );
    p = p.replace(/([.?!:])[ \t]+(?=\d{1,2}\s*[.)]\s+[\p{Lu}])/gu, `$1${BREAK}`);
    // Question déjà en début de ligne (simple retour à la ligne) : paragraphe.
    p = p.replace(
      /(?<!\n)\n[ \t]*(?=\d{1,2}\s*[°º](?!\w)|[a-h]\s*\)\s*[\p{Lu}«]|\d{1,2}\s*[.)]\s+\p{Lu})/gu,
      BREAK,
    );
    out += p;
  }
  return fixMisreadB(
    out
      .replace(new RegExp(`[ \\t]*${BREAK}[ \\t]*`, "g"), "\n\n")
      .replace(/^\n+/, "")
      .replace(/\n{3,}/g, "\n\n"),
  );
}

/**
 * « b) » lu « 6) » par l'OCR : une ligne « 6) » juste après « a) » (et pas
 * après une question 5) redevient « b) ».
 */
function fixMisreadB(text: string): string {
  let lastNum = 0;
  let lastLetter = "";
  return text
    .split("\n")
    .map((line) => {
      const m = /^([\s#*_>\-•]*)(?:(\d{1,2})\s*(?:[°º.)])\s*)?(?:([a-h])\s*\))?/u.exec(line);
      const num = m?.[2] ? Number(m[2]) : 0;
      const letter = m?.[3] ?? "";
      if (num === 6 && !letter && lastLetter === "a" && lastNum !== 5 && /^[\s#*_>\-•]*6\s*\)/u.test(line)) {
        lastLetter = "b";
        return line.replace(/6(\s*\))/u, "b$1");
      }
      if (num) {
        lastNum = num;
        lastLetter = letter;
      } else if (letter) {
        lastLetter = letter;
      }
      return line;
    })
    .join("\n");
}

// ─── Photo d'une partie seulement d'un exercice reconnu ─────────────────────
//
// Un élève peut photographier UNE question d'un exercice du bac. La
// reconnaissance retrouve bien l'exercice entier : on ne doit alors donner que
// la correction des questions présentes sur la photo.

/** Clés des questions présentes dans un texte (même une seule : « 2. b) » → ["2.b"]). */
export function questionKeysIn(text: string): string[] {
  const out: string[] = [];
  for (const label of detectSubQuestions(text)) {
    const k = questionKey(label);
    if (k && !out.includes(k)) out.push(k);
  }
  return out;
}

// Étiquette en gras en tête de ligne dans un corrigé rédigé : « **1) a)** »,
// « **2. b)** », « **3°** », « **b)** », « **1.2.** ».
const CORR_LABEL = /^\*\*\s*([^*\n]{1,20}?)\s*\*\*/u;
const CORR_NUM = /^(\d{1,2})\s*(?:°\s*\)?|\.|\))?\s*(?:([a-h])\s*[).])?$/u;
const CORR_DOTTED = /^(\d{1,2})\.(\d{1,2})\.?$/u;
const CORR_SUB = /^([a-h])\s*[).]$/u;

/**
 * Sections d'un corrigé, par question. Renvoie null si le découpage n'est pas
 * sûr (une question qui revient, par exemple avec « Partie A » et « Partie B »
 * numérotées pareil) : on ne découpe alors pas le corrigé.
 */
export function correctionSections(correction: string): Section[] | null {
  const out: Section[] = [{ key: null, text: "" }];
  let parent: string | null = null;
  let inFence = false;
  const seen = new Set<string>();
  for (const line of (correction ?? "").split("\n")) {
    if (/^\s*(```|~~~)/.test(line)) inFence = !inFence;
    let key: string | null = null;
    const m = inFence ? null : CORR_LABEL.exec(line.trim());
    if (m) {
      const label = m[1].replace(/\^\s*\\?circ/g, "°").replace(/º/g, "°").trim();
      let n: RegExpExecArray | null;
      if ((n = CORR_NUM.exec(label))) {
        parent = String(Number(n[1]));
        key = n[2] ? `${parent}.${n[2]}` : parent;
      } else if ((n = CORR_DOTTED.exec(label))) {
        parent = String(Number(n[1]));
        key = `${parent}.${Number(n[2])}`;
      } else if ((n = CORR_SUB.exec(label)) && parent) {
        key = `${parent}.${n[1]}`;
      }
    }
    if (key) {
      if (seen.has(key)) return null;
      seen.add(key);
      out.push({ key, text: line });
    } else {
      const cur = out[out.length - 1];
      cur.text = cur.text ? `${cur.text}\n${line}` : line;
    }
  }
  return out.length > 1 ? out : null;
}

/** La question `k` (ou une de ses sous-questions) est-elle couverte par `keys` ? */
function covers(keys: string[], k: string): boolean {
  return keys.some((p) => p === k || k.startsWith(`${p}.`));
}

/**
 * Corrigé réduit aux questions `keys`, dans l'ordre du corrigé, ou null si une
 * question demandée n'y est pas trouvée (on laisse alors l'IA rédiger la partie).
 */
export function extractCorrection(correction: string, keys: string[]): string | null {
  const sections = correctionSections(correction);
  if (!sections || !keys.length) return null;
  const picked = sections.filter((s) => s.key && covers(keys, s.key));
  for (const k of keys) {
    if (!picked.some((s) => s.key === k || s.key!.startsWith(`${k}.`))) return null;
  }
  return picked
    .map((s) => {
      const [n, sub] = s.key!.split(".");
      // « **b)** » seul devient « **2) b)** » : l'élève voit de quelle question il s'agit.
      const text = sub && /^[a-h]$/.test(sub)
        ? s.text.replace(/^\s*\*\*\s*[a-h]\s*[).]\s*\*\*/u, `**${n}) ${sub})**`)
        : s.text;
      return text.replace(/\s+$/, "");
    })
    .join("\n\n");
}

/**
 * Réponse du corrigé à la question demandée par l'élève (« Question 2° c) »),
 * ou null si ce n'est pas sûr : la question n'est pas dans l'énoncé envoyé, ou
 * une question de l'énoncé n'est pas dans le corrigé (numérotation différente).
 */
export function focusCorrection(correction: string, statement: string, focus: string | undefined): string | null {
  // Seulement un numéro de l'énoncé : « 1° a) et b) » ou une phrase restent à l'IA.
  const label = (focus ?? "").replace(/^\s*(?:Question|السؤال)\s+/iu, "").trim();
  if (!detectSubQuestions(statement).some((l) => l === label || l === focus?.trim())) return null;
  const key = questionKey(label);
  if (!key || !extractCorrection(correction, questionKeysIn(statement))) return null;
  return extractCorrection(correction, [key]);
}

export type PartialPhoto =
  | { kind: "whole" }
  /** Questions repérées sur la photo (clés et étiquettes). */
  | { kind: "questions"; keys: string[]; labels: string[] }
  /** Partie de l'exercice sans numéro lisible. */
  | { kind: "unknown" };

/**
 * La photo contient-elle tout l'exercice reconnu, ou seulement une partie ?
 * `statement` = texte de la photo ; `annale` = énoncé complet ; `correction`
 * = corrigé de l'annale (sert aussi à connaître ses questions).
 */
export function photoPart(statement: string, annale: string, correction: string | null): PartialPhoto {
  const annaleKeys = new Set(questionKeysIn(annale));
  for (const s of correction ? correctionSections(correction) ?? [] : []) if (s.key) annaleKeys.add(s.key);
  // Feuilles : « 2 » n'est pas une question à part si « 2.a » existe.
  const all = [...annaleKeys];
  const leaves = all.filter((k) => !all.some((o) => o.startsWith(`${k}.`)));
  if (leaves.length < 2) return { kind: "whole" };

  const labels = detectSubQuestions(statement);
  const keys = questionKeysIn(statement);
  if (keys.length) {
    // Une question inconnue de l'annale : on ne sait pas découper, on garde tout.
    if (!keys.every((k) => all.includes(k) || all.some((o) => o.startsWith(`${k}.`)))) return { kind: "whole" };
    if (leaves.every((l) => covers(keys, l))) return { kind: "whole" };
    return { kind: "questions", keys, labels };
  }
  // Pas de numéro lu : bien plus court que l'énoncé complet = une partie seulement.
  const words = (t: string) => t.split(/\s+/).filter(Boolean).length;
  return words(statement) < 0.5 * words(annale) ? { kind: "unknown" } : { kind: "whole" };
}

/**
 * Remplace dans `answer` les sections des questions `keys` par celles de
 * `redo` (même titre). Une question absente de `redo` garde son ancienne
 * section. Renvoie `answer` inchangée si le découpage n'est pas sûr.
 */
export function replaceSections(answer: string, redo: string, keys: string[]): string {
  const old = answerSections(answer);
  const fresh = new Map<string, string>();
  for (const s of answerSections(redo)) if (s.key && keys.includes(s.key) && !fresh.has(s.key)) fresh.set(s.key, s.text);
  const seen = new Set<string>();
  for (const s of old) {
    if (!s.key) continue;
    if (seen.has(s.key)) return answer;
    seen.add(s.key);
  }
  return old
    .map((s) => (s.key && fresh.has(s.key) ? fresh.get(s.key)! : s.text).replace(/\s+$/, ""))
    .filter((t, i) => i > 0 || t)
    .join("\n\n");
}

/**
 * Lignes de chaque question d'un corrigé rédigé (étiquettes en gras), avec la
 * partie en préfixe quand le corrigé a des « **Partie A** » : « A.2.b ».
 * `start`/`end` = première et dernière ligne de la section (index de ligne).
 */
export function correctionIndex(correction: string): { key: string; start: number; end: number }[] {
  const lines = (correction ?? "").split("\n");
  const out: { key: string; start: number; end: number }[] = [];
  let parent: string | null = null;
  let partie: string | null = null;
  let inFence = false;
  const close = (i: number) => {
    const last = out[out.length - 1];
    if (last && last.end < 0) {
      let e = i - 1;
      while (e > last.start && !lines[e].trim()) e--;
      last.end = e;
    }
  };
  lines.forEach((line, i) => {
    if (/^\s*(```|~~~)/.test(line)) inFence = !inFence;
    const m = inFence ? null : CORR_LABEL.exec(line.trim());
    if (!m) return;
    let label = m[1].replace(/\^\s*\\?circ/g, "°").replace(/º/g, "°").trim();
    const p = /^Partie\s+([A-Z]|[IVX]+|\d)\b/i.exec(label);
    if (p) {
      close(i);
      partie = p[1].toUpperCase();
      parent = null;
      return;
    }
    // « **II. 1. a)** » : partie en chiffres romains devant la question.
    const r = /^([IVX]+)\s*[.)-]\s*(?=\d)/.exec(label);
    if (r) {
      partie = r[1];
      label = label.slice(r[0].length);
    }
    let key: string | null = null;
    let n: RegExpExecArray | null;
    if ((n = CORR_NUM.exec(label))) {
      parent = String(Number(n[1]));
      key = n[2] ? `${parent}.${n[2]}` : parent;
    } else if ((n = CORR_DOTTED.exec(label))) {
      parent = String(Number(n[1]));
      key = `${parent}.${Number(n[2])}`;
    } else if ((n = CORR_SUB.exec(label)) && parent) {
      key = `${parent}.${n[1]}`;
    }
    if (!key) return;
    close(i);
    out.push({ key: partie ? `${partie}.${key}` : key, start: i, end: -1 });
  });
  close(lines.length);
  return out;
}

export type AnnaleFigure = { apres: string; figure: Record<string, unknown> };

/**
 * Correction avec les blocs ```figure de `figures` insérés à la fin de la
 * section de leur question (`apres`). Le texte de la correction est gardé tel quel.
 */
export function withAnnaleFigures(correction: string | null, figures: AnnaleFigure[] | undefined): string | null {
  if (!correction || !figures?.length) return correction;
  const lines = correction.split("\n");
  const index = correctionIndex(correction);
  // De la fin vers le début : une insertion ne décale pas les suivantes.
  const at = figures
    // Une question qui apparaît deux fois est ambiguë : pas de figure plutôt qu'au mauvais endroit.
    .map((f) => {
      const found = index.filter((s) => s.key === f.apres);
      return { f, sec: found.length === 1 ? found[0] : undefined };
    })
    .filter((x): x is { f: AnnaleFigure; sec: { key: string; start: number; end: number } } => !!x.sec)
    .sort((a, b) => b.sec.end - a.sec.end);
  for (const { f, sec } of at) lines.splice(sec.end + 1, 0, "", "```figure", JSON.stringify(f.figure), "```");
  return lines.join("\n");
}
