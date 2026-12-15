/**
 * « Réponse guidée » (bêta) : une photo d'exercice ouvre une courte discussion.
 *
 * Logique pure (sans réseau) partagée par la route /api/guide et ses tests :
 *   - qui a accès à la bêta ;
 *   - le plafond caché de messages de l'élève ;
 *   - le choix d'un exercice de bac « du même type » pris dans la base ;
 *   - le jeton signé qui porte le compteur de la discussion ;
 *   - les consignes envoyées au modèle.
 *
 * La mention du bac n'est JAMAIS écrite par le modèle : le serveur la construit
 * à partir de la base (analyzeExercise), pour ne citer que des sujets réels.
 */
import { createHash, createHmac, randomBytes, timingSafeEqual } from "node:crypto";

import type { AnalyzeOccurrence, AnalyzeResult } from "./catalog";

/** Nombre maximal de messages de l'élève après la première réponse (caché côté élève). */
export const GUIDED_CHAT_MAX_STUDENT_MESSAGES = 5;

/** Prix d'une discussion entière (première réponse + messages), débité une fois. */
export const GUIDED_CHAT_PRICE_CREDITS = 3;

/** Durée de vie d'une discussion. */
export const GUIDED_CHAT_TTL_MS = 2 * 3600 * 1000;

/** Longueurs maximales acceptées (caractères) : bornent le coût de chaque appel. */
export const LIMITS = {
  exercise: 4000,
  message: 600,
  assistant: 2000,
  /** Corrigé de référence caché. */
  context: 3000,
  /** Leçon / méthode validée de la notion. */
  lesson: 2000,
  pedagogy: 800,
  /** Messages de l'historique renvoyés au modèle à chaque tour. */
  historyMessages: 4,
} as const;

// ─── Accès à la bêta ─────────────────────────────────────────────────────

export type BetaMode = "off" | "admin" | "on";

export function betaMode(env: Record<string, string | undefined> = process.env): BetaMode {
  const v = (env.GUIDED_CHAT_BETA ?? "").trim().toLowerCase();
  return v === "on" || v === "admin" ? v : "off";
}

export function betaUsers(env: Record<string, string | undefined> = process.env): Set<number> {
  return new Set(
    (env.GUIDED_CHAT_USERS ?? "")
      .split(",")
      .map((s) => Number(s.trim()))
      .filter((n) => Number.isInteger(n) && n > 0),
  );
}

/**
 * Accès : coupé par défaut. « admin » = admins + comptes listés ; « on » = tout le monde.
 * Les comptes listés dans GUIDED_CHAT_USERS ont accès dès que le mode n'est pas « off ».
 */
export function hasBetaAccess(
  who: { userId: number; isAdmin: boolean },
  env: Record<string, string | undefined> = process.env,
): boolean {
  const mode = betaMode(env);
  if (mode === "off") return false;
  if (mode === "on") return true;
  return who.isAdmin || betaUsers(env).has(who.userId);
}

// ─── Exercice de bac du même type ────────────────────────────────────────

export type AnnaleRef = {
  id: string;
  annee: number;
  session: "normale" | "complementaire";
  exercice_numero: string;
  chapitre: string;
  notion: string;
  enonce: string;
  correction: string | null;
  verified: boolean;
};

function sessionOf(s: string): "normale" | "complementaire" {
  return /compl/i.test(s) ? "complementaire" : "normale";
}

function toRef(o: AnalyzeOccurrence, notion: string): AnnaleRef {
  return {
    id: o.id,
    annee: o.annee,
    session: sessionOf(o.session),
    exercice_numero: String(o.exercice_numero),
    chapitre: o.chapitre,
    notion,
    enonce: o.enonce,
    correction: o.correction,
    verified: !!o.correction && o.correction_officielle !== false,
  };
}

/**
 * Choisit dans la base un exercice de bac du même type que celui de l'élève :
 * une occurrence de la première notion détectée (la plus probable), autre que
 * l'exercice lui-même, avec un énoncé. Préférence : corrigé officiel, puis
 * corrigé quelconque, puis la plus récente.
 */
export function pickSameTypeAnnale(analysis: AnalyzeResult | null | undefined): AnnaleRef | null {
  if (!analysis?.notions?.length) return null;
  const selfId = analysis.status === "matched" ? analysis.exercise?.id : undefined;
  for (const notion of analysis.notions) {
    const candidates = (notion.occurrences ?? []).filter(
      (o) => o.id !== selfId && typeof o.enonce === "string" && o.enonce.trim().length > 0,
    );
    if (!candidates.length) continue;
    const score = (o: AnalyzeOccurrence) =>
      (o.correction && o.correction_officielle !== false ? 2 : o.correction ? 1 : 0) * 10_000 + o.annee;
    const best = [...candidates].sort((a, b) => score(b) - score(a))[0];
    return toRef(best, notion.label);
  }
  return null;
}

/** L'exercice de l'élève, s'il a été reconnu comme un sujet de bac de la base. */
export function matchedAnnale(analysis: AnalyzeResult | null | undefined): AnnaleRef | null {
  if (analysis?.status !== "matched" || !analysis.exercise) return null;
  const e = analysis.exercise;
  return {
    id: e.id,
    annee: e.annee,
    session: sessionOf(e.session),
    exercice_numero: String(e.exercice_numero),
    chapitre: analysis.chapitre ?? "",
    notion: analysis.notions?.[0]?.label ?? "",
    enonce: e.enonce,
    correction: e.correction,
    verified: !!e.correction && e.correction_officielle !== false,
  };
}

/** « Bac 2021 – session normale – série C – exercice 2 » (ou en arabe). */
export function examLabel(a: Pick<AnnaleRef, "annee" | "session" | "exercice_numero">, filiere: string | null, ar = false): string {
  if (ar) {
    const s = a.session === "complementaire" ? "الدورة التكميلية" : "الدورة العادية";
    return `باك ${a.annee} – ${s}${filiere ? ` – شعبة ${filiere}` : ""} – التمرين ${a.exercice_numero}`;
  }
  const s = a.session === "complementaire" ? "complémentaire" : "normale";
  return `Bac ${a.annee} – session ${s}${filiere ? ` – série ${filiere}` : ""} – exercice ${a.exercice_numero}`;
}

/** Ligne écrite par le serveur (jamais par le modèle) sous la première réponse. */
export function bacMention(
  self: AnnaleRef | null,
  same: AnnaleRef | null,
  filiere: string | null,
  ar = false,
): string {
  if (self) {
    return ar
      ? `📌 هذا التمرين وقع في **${examLabel(self, filiere, true)}**.`
      : `📌 Cet exercice est tombé au **${examLabel(self, filiere)}**.`;
  }
  if (same) {
    const notion = same.notion ? ` (${same.notion})` : "";
    return ar
      ? `📌 تمرين من نفس النوع${notion} وقع في **${examLabel(same, filiere, true)}**.`
      : `📌 Un exercice du même type${notion} est tombé au **${examLabel(same, filiere)}**.`;
  }
  return ar
    ? "لم أجد في قاعدة البكالوريا تمريناً من نفس النوع. يمكنني أن أقترح عليك خطة مفصلة."
    : "Je n'ai pas trouvé d'exercice du même type dans nos sujets de bac. Je peux te proposer un plan détaillé.";
}

// ─── Jeton de discussion (compteur signé) ────────────────────────────────

export type ChatState = { userId: number; conv: string; fp: string; count: number; exp: number };

function secret(env: Record<string, string | undefined> = process.env): string {
  return env.EXERCISE_PASS_SECRET || env.AUTH_API_S2S_KEY || "";
}

export function chatTokenAvailable(env: Record<string, string | undefined> = process.env): boolean {
  return secret(env) !== "";
}

/** Empreinte de l'énoncé (espaces et casse ignorés). */
export function statementFingerprint(text: string): string {
  const norm = (text ?? "").normalize("NFKC").toLowerCase().replace(/\s+/g, " ").trim();
  return createHash("sha256").update(norm).digest("base64url").slice(0, 22);
}

function sign(payload: string, key: string): string {
  return createHmac("sha256", key).update(payload).digest("base64url");
}

export function newConversationId(): string {
  return randomBytes(12).toString("base64url");
}

export function makeChatToken(s: ChatState, env: Record<string, string | undefined> = process.env): string | null {
  const key = secret(env);
  if (!key) return null;
  const payload = `g1.${s.userId}.${s.conv}.${s.fp}.${s.count}.${s.exp}`;
  return `${payload}.${sign(payload, key)}`;
}

/** État signé, ou null s'il est faux, expiré, ou pour un autre élève / énoncé. */
export function readChatToken(
  token: unknown,
  userId: number,
  exercise: string,
  now = Date.now(),
  env: Record<string, string | undefined> = process.env,
): ChatState | null {
  const key = secret(env);
  if (!key || typeof token !== "string" || token.length > 300) return null;
  const parts = token.split(".");
  if (parts.length !== 7 || parts[0] !== "g1") return null;
  const [, uid, conv, fp, count, exp, mac] = parts;
  const want = Buffer.from(sign(parts.slice(0, 6).join("."), key));
  const got = Buffer.from(mac);
  if (want.length !== got.length || !timingSafeEqual(want, got)) return null;
  if (uid !== String(userId) || fp !== statementFingerprint(exercise)) return null;
  const c = Number(count);
  const e = Number(exp);
  if (!Number.isInteger(c) || c < 0 || !Number.isFinite(e) || e <= now) return null;
  return { userId, conv, fp, count: c, exp: e };
}

/**
 * Compteur de secours en mémoire : empêche de rejouer un ancien jeton (compteur
 * plus bas) sur le même serveur. Avec plusieurs instances, le jeton seul reste.
 */
export class SeenCounts {
  private m = new Map<string, { count: number; exp: number }>();
  private readonly max: number;
  constructor(max = 5000) {
    this.max = max;
  }
  /** Vrai si `count` est au moins le plus haut déjà vu pour cette discussion. */
  isFresh(conv: string, count: number, now = Date.now()): boolean {
    const v = this.m.get(conv);
    return !v || v.exp <= now || count >= v.count;
  }
  record(conv: string, count: number, exp: number, now = Date.now()): void {
    if (this.m.size >= this.max) {
      for (const [k, v] of this.m) if (v.exp <= now) this.m.delete(k);
      if (this.m.size >= this.max) this.m.delete(this.m.keys().next().value as string);
    }
    const v = this.m.get(conv);
    if (!v || count > v.count) this.m.set(conv, { count, exp });
  }
}

// ─── Consignes du modèle ─────────────────────────────────────────────────

export type ChatTurn = { role: "user" | "assistant"; content: string };
export type ModelMessage = { role: "system" | "user" | "assistant"; content: string };

function clip(s: string, n: number): string {
  const t = (s ?? "").trim();
  return t.length > n ? `${t.slice(0, n)}…` : t;
}

const LANG_FR = "Réponds en français, en tutoyant l'élève, avec des phrases courtes.";
const LANG_AR = "أجب باللغة العربية الفصحى المبسطة، مع إبقاء الصيغ الرياضية بالرموز المعتادة (LaTeX).";

export type GuideContext = {
  filiere: string | null;
  subjectName: string;
  pedagogy?: string;
  /** Leçon de la notion (rédigée / validée dans l'espace admin), si elle existe. */
  lesson?: string | null;
  /** Corrigé de référence de l'exercice lui-même s'il vient de la base. */
  referenceCorrection?: string | null;
  ar?: boolean;
};

function commonRules(c: GuideContext): string {
  const parts = [
    `Tu es le guide de BacUp pour le bac mauritanien${c.filiere ? `, série ${c.filiere}` : ""}, en ${c.subjectName}.`,
    "Mode « réponse guidée » : tu aides l'élève à trouver lui-même. Tu ne donnes PAS la correction complète d'un coup.",
    "Utilise les méthodes et la rédaction attendues par les correcteurs du bac mauritanien : justifie chaque étape, cite la propriété utilisée.",
    "Ne cite AUCUN sujet de bac, aucune année, aucune session : l'application ajoute elle-même la référence du bac, tirée de sa base.",
    "Reste sur cet exercice. Si l'élève parle d'autre chose, dis-lui en une phrase d'envoyer une nouvelle photo.",
    "Si tu n'es pas sûr d'un résultat, dis-le plutôt que d'inventer.",
    "Formules en LaTeX entre $...$ ou $$...$$.",
    c.ar ? LANG_AR : LANG_FR,
  ];
  if (c.pedagogy) parts.push(`Repères pédagogiques de la matière :\n${clip(c.pedagogy, LIMITS.pedagogy)}`);
  if (c.lesson) parts.push(`Méthode de cours validée (à suivre en priorité) :\n${clip(c.lesson, LIMITS.lesson)}`);
  if (c.referenceCorrection) {
    parts.push(
      `Corrigé de référence (CACHÉ : sers-t'en pour vérifier, ne le recopie jamais en entier) :\n${clip(c.referenceCorrection, LIMITS.context)}`,
    );
  }
  return parts.join("\n\n");
}

/** Messages pour la première réponse (photo → réponse guidée). */
export function openerMessages(exercise: string, c: GuideContext): ModelMessage[] {
  const system = [
    commonRules(c),
    "Première réponse. Pour chaque question de l'exercice, dans l'ordre :",
    "- un titre « **Méthode : …** » qui nomme la méthode attendue (ex. « raisonnement par récurrence », « théorème des valeurs intermédiaires ») ;",
    "- en une ou deux lignes, la propriété ou la formule à rappeler ;",
    "- la première étape à faire, SANS le résultat final.",
    "Termine par une seule question à l'élève : par quelle question veut-il commencer, ou qu'il t'envoie ce qu'il a trouvé.",
    "Reste court : au plus 250 mots.",
  ].join("\n");
  return [
    { role: "system", content: system },
    { role: "user", content: `Énoncé de l'exercice (issu d'une photo, peut contenir des erreurs de lecture) :\n\n${clip(exercise, LIMITS.exercise)}` },
  ];
}

export type FollowUpKind = "message" | "plan";

/**
 * Messages pour un tour de discussion. `turn` = numéro du message de l'élève
 * (1 … GUIDED_CHAT_MAX_STUDENT_MESSAGES). Au dernier tour, on clôt la discussion.
 */
export function followUpMessages(
  exercise: string,
  history: ChatTurn[],
  student: string,
  turn: number,
  kind: FollowUpKind,
  c: GuideContext,
): ModelMessage[] {
  const last = turn >= GUIDED_CHAT_MAX_STUDENT_MESSAGES;
  const sys = [
    commonRules(c),
    "Suite de la discussion. Si l'élève propose un calcul ou un résultat, vérifie-le : dis s'il est juste, et sinon montre précisément où est l'erreur.",
    "Donne ensuite l'étape suivante seulement. Si l'élève a déjà essayé et reste bloqué, tu peux détailler davantage.",
    "Au plus 200 mots.",
  ];
  if (kind === "plan") {
    sys.push(
      "L'élève demande un PLAN DÉTAILLÉ : pour chaque question, liste numérotée des étapes à rédiger (quoi faire, quelle propriété, quoi vérifier), sans écrire les résultats numériques.",
    );
  }
  if (last) {
    sys.push(
      "C'est la DERNIÈRE réponse de cette discussion : réponds, puis termine par une section « **À retenir** » de 2 ou 3 points de méthode. Ne pose pas de nouvelle question.",
    );
  }
  const recent = history
    .filter((m) => (m.role === "user" || m.role === "assistant") && typeof m.content === "string")
    .slice(-LIMITS.historyMessages)
    .map((m) => ({ role: m.role, content: clip(m.content, m.role === "assistant" ? LIMITS.assistant : LIMITS.message) }));
  const ask =
    kind === "plan"
      ? c.ar
        ? "أعطني خطة مفصلة لهذا التمرين."
        : "Donne-moi un plan détaillé pour cet exercice."
      : clip(student, LIMITS.message);
  return [
    { role: "system", content: sys.join("\n") },
    { role: "user", content: `Énoncé de l'exercice :\n\n${clip(exercise, LIMITS.exercise)}` },
    { role: "assistant", content: "D'accord, je garde cet énoncé en tête." },
    ...recent,
    { role: "user", content: ask },
  ];
}

/** Message affiché quand la discussion est close (plafond atteint). */
export function closedMessage(ar = false): string {
  return ar
    ? "انتهت هذه المحادثة. لسؤال آخر، أرسل صورة جديدة."
    : "Cette discussion est terminée. Pour une autre question, envoie une nouvelle photo.";
}
