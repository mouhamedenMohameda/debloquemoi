/**
 * POST /api/guide — « Réponse guidée » (bêta).
 *
 * Une photo d'exercice (déjà lue par /api/ocr) ouvre une courte discussion :
 *   - action "start" : première réponse guidée (méthode par question, première
 *     étape sans résultat) + mention d'un vrai sujet de bac tiré de la base +
 *     l'exercice de bac du même type. Débite GUIDED_CHAT_PRICE_CREDITS une fois.
 *   - action "reply" : un message de l'élève (ou « plan détaillé »). Gratuit,
 *     compté côté serveur ; au-delà de GUIDED_CHAT_MAX_STUDENT_MESSAGES la
 *     discussion est close. Le compteur n'est jamais montré à l'élève.
 *
 * Accès : coupé par défaut (GUIDED_CHAT_BETA=off). Voir src/lib/guided-chat.ts.
 */
import { NextRequest, NextResponse } from "next/server";

import { hidesStoredCorrection } from "@/lib/annales-pdf";
import { pdfRefs } from "@/lib/annales-sujets";
import { AuthApiError, dmCreditsConsume, dmCreditsRefund, me } from "@/lib/auth-api";
import { analyzeExercise, type AnalyzeResult } from "@/lib/catalog";
import { CostBudget, estimateTokens, MIN_CREDIT_PRICE_MRU } from "@/lib/cost-budget";
import { chat, DEFAULT_MODEL, type ChatMessage } from "@/lib/groq";
import {
  bacMention,
  chatTokenAvailable,
  closedMessage,
  followUpMessages,
  GUIDED_CHAT_MAX_STUDENT_MESSAGES,
  GUIDED_CHAT_PRICE_CREDITS,
  GUIDED_CHAT_TTL_MS,
  hasBetaAccess,
  makeChatToken,
  matchedAnnale,
  newConversationId,
  openerMessages,
  pickSameTypeAnnale,
  readChatToken,
  SeenCounts,
  statementFingerprint,
  type AnnaleRef,
  type ChatTurn,
  type GuideContext,
} from "@/lib/guided-chat";
import { getLocaleServer } from "@/lib/i18n";
import { getJwt, getSession } from "@/lib/session";
import { getSubject } from "@/lib/subjects";

export const runtime = "nodejs";

/**
 * Budget fournisseur d'une discussion entière : 3 crédits au prix le plus bas
 * (0,80 MRU) / 3 pour garder 200 % de profit = 0,80 MRU, réparti également
 * entre la première réponse et les messages de l'élève.
 */
const CONVERSATION_BUDGET_MRU = (GUIDED_CHAT_PRICE_CREDITS * MIN_CREDIT_PRICE_MRU) / 3;
const CALL_BUDGET_MRU = CONVERSATION_BUDGET_MRU / (1 + GUIDED_CHAT_MAX_STUDENT_MESSAGES);
const MAX_OUTPUT = 3000;

const seen = new SeenCounts();

type Body = {
  action?: "start" | "reply";
  exercise?: string;
  subjectId?: string;
  token?: string;
  history?: ChatTurn[];
  message?: string;
  kind?: "message" | "plan";
};

function err(error: string, status: number, extra: Record<string, unknown> = {}) {
  return NextResponse.json({ error, ...extra }, { status });
}

async function context(
  exercise: string,
  filiere: string | null,
  subjectId: string,
  ar: boolean,
): Promise<{ ctx: GuideContext; analysis: AnalyzeResult | null }> {
  const subject = getSubject(subjectId) ?? getSubject("math");
  let analysis: AnalyzeResult | null = null;
  if (filiere) {
    try {
      analysis = await analyzeExercise(filiere, exercise.slice(0, 20000), exercise.slice(0, 20000));
    } catch (e) {
      console.error("[guide] analyzeExercise", e instanceof Error ? e.message : e);
    }
  }
  const self = matchedAnnale(analysis);
  return {
    analysis,
    ctx: {
      filiere,
      subjectName: subject?.name ?? "Mathématiques",
      pedagogy: subject?.pedagogy,
      lesson: analysis?.notions?.[0]?.lesson ?? null,
      referenceCorrection: self?.correction ?? null,
      ar,
    },
  };
}

async function callModel(messages: ChatMessage[]) {
  const budget = new CostBudget(CALL_BUDGET_MRU);
  const input = estimateTokens(messages.map((m) => m.content).join("\n"));
  const max = budget.maxOutputTokens(DEFAULT_MODEL, input, MAX_OUTPUT);
  if (max < 300) throw new Error("budget");
  const r = await chat(messages, { maxTokens: max });
  budget.add(DEFAULT_MODEL, r.usage.prompt, r.usage.completion);
  console.info(`[guide] coût ${budget.spentMRU.toFixed(4)} MRU (plafond ${budget.limitMRU.toFixed(4)})`);
  return r;
}

/**
 * Ce que l'élève voit de l'exercice de bac du même type : le sujet en PDF (plus
 * l'énoncé retapé), et le corrigé gardé pour le bouton (sauf en SVT, où aucune
 * correction rédigée n'est encore vérifiée : le corrigé en PDF à la place).
 */
async function publicAnnale(a: AnnaleRef | null, filiere: string | null, matiereId: string | null | undefined) {
  if (!a) return null;
  const pdf = filiere ? await pdfRefs(matiereId, filiere, a.annee, a.session) : { sujets_pdf: [], corriges_pdf: [] };
  return {
    id: a.id,
    annee: a.annee,
    session: a.session,
    exercice_numero: a.exercice_numero,
    filiere,
    notion: a.notion,
    correction: hidesStoredCorrection(matiereId) ? null : a.correction,
    verified: a.verified,
    ...pdf,
  };
}

export async function POST(req: NextRequest) {
  const session = await getSession();
  if (!session) return err("Non connecté.", 401);

  let body: Body;
  try {
    body = (await req.json()) as Body;
  } catch {
    return err("JSON invalide", 400);
  }

  const jwt = await getJwt();
  let isAdmin = false;
  let filiere: string | null = null;
  try {
    if (jwt) {
      const u = (await me(jwt)).user;
      isAdmin = !!u.is_admin;
      filiere = u.bac_filiere ?? null;
    }
  } catch (e) {
    if (e instanceof AuthApiError && e.status === 401) return err("Session expirée.", 401);
  }
  if (!hasBetaAccess({ userId: session.user_id, isAdmin })) {
    return err("Fonction non disponible.", 404);
  }
  if (!process.env.GROQ_API_KEY) return err("GROQ_API_KEY manquant côté serveur.", 500);
  // Sans secret, on ne peut pas signer le compteur : pas de discussion sans plafond.
  if (!chatTokenAvailable()) return err("Fonction non disponible.", 503);

  const ar = (req.headers.get("x-locale") ?? (await getLocaleServer())) === "ar";
  const exercise = (body.exercise ?? "").trim();
  if (exercise.length < 15) return err(ar ? "النص قصير جداً." : "Énoncé trop court.", 400);
  const subjectId = body.subjectId ?? "math";

  // ─── Première réponse ────────────────────────────────────────────────
  if (body.action === "start") {
    let tx: number | null = null;
    let credits = 0;
    try {
      const c = await dmCreditsConsume({
        user_id: session.user_id,
        amount: GUIDED_CHAT_PRICE_CREDITS,
        external_ref: `guide-${Date.now()}`,
        note: `réponse guidée bêta (${subjectId}) ${GUIDED_CHAT_PRICE_CREDITS} crédits`,
      });
      if (!c.consumed) {
        return err(ar ? "لم يبق لديك رصيد. اشحن للمتابعة." : "Plus de crédits. Recharge pour continuer.", 402, {
          code: "no_credits",
          credits: c.credits,
        });
      }
      tx = c.transaction_id;
      credits = c.credits;
    } catch (e) {
      if (e instanceof AuthApiError && e.status === 404) return err("Compte introuvable. Reconnecte-toi.", 401);
      console.error("[guide] dmCreditsConsume", e);
      return err("Service temporairement indisponible. Réessaie dans quelques instants.", 503);
    }
    const refund = async (why: string) => {
      if (tx == null) return;
      try {
        credits = (await dmCreditsRefund({ user_id: session.user_id, transaction_id: tx, note: why })).credits;
      } catch (e) {
        console.error("[guide] dmCreditsRefund FAILED user_id=%s tx=%s", session.user_id, tx, e);
      }
    };

    const { ctx, analysis } = await context(exercise, filiere, subjectId, ar);
    const self = matchedAnnale(analysis);
    const same = pickSameTypeAnnale(analysis);
    let reply: string;
    try {
      reply = (await callModel(openerMessages(exercise, ctx))).content.trim();
    } catch (e) {
      await refund("Échec de l'IA");
      console.error("[guide] start", e);
      return err(ar ? "تعذر الرد. أعد المحاولة." : "L'IA n'a pas pu répondre. Réessaie.", 502, { credits });
    }
    if (!reply) {
      await refund("Réponse vide");
      return err(ar ? "رد فارغ. أعد المحاولة." : "Réponse vide de l'IA. Réessaie.", 502, { credits });
    }

    const now = Date.now();
    const conv = newConversationId();
    const exp = now + GUIDED_CHAT_TTL_MS;
    seen.record(conv, 0, exp, now);
    return NextResponse.json({
      reply,
      mention: bacMention(self, same, filiere, ar),
      annale: await publicAnnale(same, filiere, analysis?.matiere_id),
      token: makeChatToken({ userId: session.user_id, conv, fp: statementFingerprint(exercise), count: 0, exp }),
      closed: false,
      credits,
    });
  }

  // ─── Message de l'élève ──────────────────────────────────────────────
  if (body.action === "reply") {
    const now = Date.now();
    const state = readChatToken(body.token, session.user_id, exercise, now);
    if (!state) return err(closedMessage(ar), 409, { closed: true });
    if (!seen.isFresh(state.conv, state.count, now)) return err(closedMessage(ar), 409, { closed: true });
    const turn = state.count + 1;
    if (turn > GUIDED_CHAT_MAX_STUDENT_MESSAGES) return err(closedMessage(ar), 409, { closed: true });

    const kind = body.kind === "plan" ? "plan" : "message";
    const message = (body.message ?? "").trim();
    if (kind === "message" && !message) return err(ar ? "الرسالة فارغة." : "Message vide.", 400);
    const history = Array.isArray(body.history) ? body.history : [];

    const { ctx } = await context(exercise, filiere, subjectId, ar);
    let reply: string;
    try {
      reply = (await callModel(followUpMessages(exercise, history, message, turn, kind, ctx))).content.trim();
    } catch (e) {
      console.error("[guide] reply", e);
      return err(ar ? "تعذر الرد. أعد المحاولة." : "L'IA n'a pas pu répondre. Réessaie.", 502);
    }
    if (!reply) return err(ar ? "رد فارغ. أعد المحاولة." : "Réponse vide de l'IA. Réessaie.", 502);

    seen.record(state.conv, turn, state.exp, now);
    const closed = turn >= GUIDED_CHAT_MAX_STUDENT_MESSAGES;
    return NextResponse.json({
      reply,
      token: makeChatToken({ ...state, count: turn }),
      closed,
      closing: closed ? closedMessage(ar) : undefined,
    });
  }

  return err("Action inconnue.", 400);
}
