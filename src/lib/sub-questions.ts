// Détection des questions d'un énoncé — partagée par le client (bouton
// « Corriger les N questions ») et le serveur (contrôle de couverture).

// Détecte les marqueurs de sous-questions (1°, 2° a), b), Question 3...).
// - Normalise la sortie OCR LaTeX (^\circ, \circ, \degree) en ° littéral.
// - Évite les faux positifs comme "(1)" en exigeant le symbole °.
export function detectSubQuestions(text: string): string[] {
  if (!text) return [];

  const norm = text
    .replace(/\^\s*\\?circ/g, "°")
    .replace(/\\degree/g, "°")
    .replace(/º/g, "°");

  type Hit = { type: "num" | "sub" | "q"; value: string; pos: number };
  const hits: Hit[] = [];

  // Préfixes Markdown acceptés en début de ligne avant le marqueur de question :
  // - `#` titres (## 1., ### 2., etc.)
  // - `*`/`_` gras (**1.** , __1__)
  // - `>` blockquote
  // - puces (`-`, `•`)
  // - espaces
  const MD = `[\\s#*_>\\-•]*`;

  // NB: toutes les regex utilisent le flag `u` (Unicode) pour reconnaître
  // les lettres accentuées (É, È, Œ, Ç, etc.) via la classe \p{L}.

  // Style "1°" (Bac C classique). Peut apparaître après marqueurs MD ou
  // mid-texte après un non-mot.
  for (const m of norm.matchAll(
    new RegExp(`(?:^|\\n|[^\\w])${MD}(\\d{1,2})\\s*°`, "gu"),
  )) {
    hits.push({ type: "num", value: `${m[1]}°`, pos: m.index ?? 0 });
  }
  // Style "1." en début de ligne (avec marqueurs MD optionnels), suivi d'espace
  // + n'importe quelle lettre Unicode (couvre É, È, Œ, Ç, Î, etc.) ou `(`.
  for (const m of norm.matchAll(
    new RegExp(`(?:^|\\n)${MD}(\\d{1,2})\\.\\s+(?=[\\p{L}(])`, "gu"),
  )) {
    hits.push({ type: "num", value: `${m[1]}.`, pos: m.index ?? 0 });
  }
  // Style "1)" en début de ligne (avec marqueurs MD), pas précédé de "(".
  for (const m of norm.matchAll(
    new RegExp(`(?:^|\\n)${MD}(?<!\\()(\\d{1,2})\\)\\s+(?=\\p{L})`, "gu"),
  )) {
    hits.push({ type: "num", value: `${m[1]})`, pos: m.index ?? 0 });
  }
  // Sous-lettre "a)" suivie d'une majuscule Unicode (ou guillemet français).
  for (const m of norm.matchAll(
    /(?:^|[^\w°])([a-z])\s*\)(?=\s*[\p{Lu}«])/gu,
  )) {
    hits.push({ type: "sub", value: `${m[1]})`, pos: m.index ?? 0 });
  }
  // "Question N" avec lettre optionnelle.
  for (const m of norm.matchAll(/(?:^|[^\w])Question\s+(\d+[a-z]?)/giu)) {
    hits.push({ type: "q", value: `Question ${m[1]}`, pos: m.index ?? 0 });
  }
  // Style "N-M" ou "N.M" (sous-numérotation par tiret ou point : 2-1, 3.1...).
  // Très utilisé dans les sujets de physique-chimie du Bac. On accepte aussi
  // les espaces autour du séparateur (3 - 1, 3 .1) et les démarrages mid-ligne
  // après une ponctuation de phrase.
  for (const m of norm.matchAll(
    new RegExp(
      `(?:^|\\n|(?<=[.;)])\\s+)${MD}(\\d{1,2}\\s*[-‑–.]\\s*(?:\\d{1,2}|[a-z]))\\s+(?=\\p{L})`,
      "gu",
    ),
  )) {
    // Normalise : enlève les espaces internes pour avoir "3-1" propre.
    const value = m[1].replace(/\s+/g, "");
    hits.push({ type: "q", value, pos: m.index ?? 0 });
  }
  // Style "N " (chiffre seul + espace + majuscule, sans ponctuation).
  // Pour les sujets où "1 Ecrire ...", "2 Tracer ..." apparaissent en début
  // de ligne. Plus risqué : on exige une majuscule juste après pour éviter
  // de prendre "il y a 5 espèces..." comme un marqueur.
  for (const m of norm.matchAll(
    new RegExp(`(?:^|\\n)${MD}(\\d{1,2})\\s+(?=\\p{Lu})`, "gu"),
  )) {
    // On crée des marqueurs "N°" qui s'agrègent comme les autres.
    hits.push({ type: "num", value: `${m[1]}`, pos: m.index ?? 0 });
  }

  hits.sort((a, b) => a.pos - b.pos);

  let currentSection: string | null = null;
  const results: string[] = [];
  const sectionsWithChildren = new Set<string>();

  let lastNum = 0;
  for (const h of hits) {
    if (h.type === "num") {
      // Un nombre suivi de « ° » qui saute la numérotation (« un angle de 30° »
      // après la question 3°) n'est pas une question : on l'ignore.
      const n = Number(/^\d+/.exec(h.value)?.[0] ?? 0);
      if (lastNum > 0 && n > lastNum + 1) continue;
      lastNum = n;
      currentSection = h.value;
      results.push(currentSection);
    } else if (h.type === "sub") {
      const label = currentSection ? `${currentSection} ${h.value}` : h.value;
      if (currentSection) sectionsWithChildren.add(currentSection);
      results.push(label);
    } else {
      // type "q" — peut être "Question N", "N-M" ou "N.M".
      // Si c'est sous-numérotation, on marque le parent comme ayant des enfants.
      const parent = /^(\d{1,2})[-‑–.]/.exec(h.value);
      if (parent) {
        // Le parent peut exister sous différents formats : "3", "3.", "3°"
        sectionsWithChildren.add(parent[1]);
        sectionsWithChildren.add(`${parent[1]}.`);
        sectionsWithChildren.add(`${parent[1]}°`);
        sectionsWithChildren.add(`${parent[1]})`);
      }
      currentSection = null;
      results.push(h.value);
    }
  }

  const seen = new Set<string>();
  return results.filter((r) => {
    if (sectionsWithChildren.has(r)) return false;
    if (seen.has(r)) return false;
    seen.add(r);
    return true;
  });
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

/** Clé stable d'une question : « 1° a) » → "1.a", « Question 2 » → "2", « 3-1 » → "3.1". */
export function questionKey(label: string): string | null {
  const t = label
    .replace(/\^\s*\\?circ/g, "°")
    .replace(/º/g, "°")
    .replace(/^\s*(?:Question|Q|السؤال)\s*/iu, "");
  const m = /^(\d{1,2})\s*(?:°|\.|\)|[-‑–])?\s*(?:([a-h])\b\s*\)?|(\d{1,2})\b)?/u.exec(t);
  if (!m) return null;
  const sub = m[2] ?? m[3];
  return sub ? `${Number(m[1])}.${sub}` : String(Number(m[1]));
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

const HEADING = /^#{1,6}\s*(?:\*\*)?\s*((?:Question|Q|السؤال)?\s*\d{1,2}\s*(?:°|\^\s*\\?circ|º|\.|\)|[-‑–])?\s*(?:[a-h]\s*\)|\d{1,2}\b)?)/iu;
// Titre en gras seulement s'il dit « Question » : « **Question 2° a)** ».
// (« **1.** » seul est souvent une étape de calcul, pas une question.)
const BOLD_HEADING = /^\*\*\s*((?:Question|السؤال)\s*\d{1,2}\s*(?:°|\^\s*\\?circ|º|\.|\)|[-‑–])?\s*(?:[a-h]\s*\)|\d{1,2}\b)?)/iu;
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
      if (!key.includes(".")) parent = key;
      else parent = key.split(".")[0];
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
export function layoutStatement(text: string): string {
  if (!text) return text;
  const parts = text.split(MATH_SEG);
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
    p = p.replace(/([.?!:;)\]])[ \t]+(?=[a-h]\s*\)\s*[\p{Lu}«])/gu, `$1${BREAK}`);
    p = p.replace(/([.?!:])[ \t]+(?=\d{1,2}\s*[.)]\s+[\p{Lu}])/gu, `$1${BREAK}`);
    // Question déjà en début de ligne (simple retour à la ligne) : paragraphe.
    p = p.replace(
      /(?<!\n)\n[ \t]*(?=\d{1,2}\s*[°º](?!\w)|[a-h]\s*\)\s*[\p{Lu}«]|\d{1,2}\s*[.)]\s+\p{Lu})/gu,
      BREAK,
    );
    out += p;
  }
  return out
    .replace(new RegExp(`[ \\t]*${BREAK}[ \\t]*`, "g"), "\n\n")
    .replace(/^\n+/, "")
    .replace(/\n{3,}/g, "\n\n");
}
