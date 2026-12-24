import { createHash } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";

import { extractTextFromImage, VISION_MODEL } from "@/lib/groq";
import { aiError } from "@/lib/ai-error";
import { AuthApiError, dmCreditsConsume, dmCreditsMe, dmCreditsRefund } from "@/lib/auth-api";
import { retablirCongruences } from "@/lib/congruences";
import { CostBudget } from "@/lib/cost-budget";
import { getLocaleServer } from "@/lib/i18n";
import { createRecent } from "@/lib/recent";
import { getSession } from "@/lib/session";
import { layoutStatement } from "@/lib/sub-questions";

/**
 * Estimation prudente des tokens d'entrée d'une photo (image ≤ 1600 px + consigne).
 * Sert à plafonner la sortie pour rester sous le budget de coût par crédit.
 */
const OCR_INPUT_TOKENS_ESTIMATE = Number(process.env.OCR_INPUT_TOKENS_ESTIMATE) || 3000;

export const runtime = "nodejs";
export const maxDuration = 30;

type Body = { imageDataUrl: string };

type Result = { status: number; body: Record<string, unknown> };

/**
 * Photo déjà lue pour cet élève il y a moins de 30 minutes. Quand la connexion
 * coupe avant la réponse, l'élève renvoie la même photo : il reçoit le texte
 * sans payer un deuxième crédit.
 */
const recentPhotos = createRecent<Result>({ ttlMs: 30 * 60_000, max: 1000, keep: (r) => r.status === 200 });

export async function POST(req: NextRequest) {
  // ─── 1. Auth obligatoire ───────────────────────────────────────────────
  const session = await getSession();
  if (!session) {
    return NextResponse.json(
      { error: "Connecte-toi pour utiliser l'OCR." },
      { status: 401 },
    );
  }

  if (!process.env.GROQ_API_KEY) {
    return NextResponse.json({ error: "GROQ_API_KEY manquante." }, { status: 500 });
  }

  // ─── 2. Parse body ─────────────────────────────────────────────────────
  let body: Body;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "JSON invalide" }, { status: 400 });
  }
  const { imageDataUrl } = body;
  if (!imageDataUrl?.startsWith("data:image/")) {
    return NextResponse.json(
      { error: "Image attendue (data URL)." },
      { status: 400 },
    );
  }
  // Limite ~6 MB de payload après base64 (Groq accepte jusqu'à ~20 MB mais on évite les abus)
  if (imageDataUrl.length > 8_000_000) {
    return NextResponse.json(
      { error: "Image trop lourde (>6 MB). Réduis la résolution." },
      { status: 413 },
    );
  }

  const headerLocale = req.headers.get("x-locale");
  const ar = headerLocale ? headerLocale === "ar" : (await getLocaleServer()) === "ar";
  const key = `${session.user_id}:${createHash("sha256").update(imageDataUrl).digest("base64url")}`;
  const { value, reused } = await recentPhotos(key, () => readPhoto(session.user_id, imageDataUrl, ar));
  if (!reused) return NextResponse.json(value.body, { status: value.status });
  console.info("[ocr] photo déjà lue : texte resservi, rien débité");
  const credits = await dmCreditsMe(session.user_id).then((c) => c.credits, () => value.body.credits);
  return NextResponse.json({ ...value.body, debited_credits: 0, credits });
}

async function readPhoto(userId: number, imageDataUrl: string, ar: boolean): Promise<Result> {
  // ─── 3. Un crédit = une photo, débité AVANT l'appel IA ───────────────
  let creditTx: number | null = null;
  let creditsLeft = 0;
  try {
    const c = await dmCreditsConsume({
      user_id: userId,
      external_ref: `ocr-${Date.now()}`,
      note: "OCR énoncé",
    });
    if (!c.consumed) {
      return { status: 402, body: { error: "Plus de crédits. Recharge pour continuer.", code: "no_credits", blocked: true, credits: c.credits } };
    }
    creditTx = c.transaction_id;
    creditsLeft = c.credits;
  } catch (e) {
    if (e instanceof AuthApiError && e.status === 404) {
      return { status: 401, body: { error: "Compte introuvable. Reconnecte-toi." } };
    }
    console.error("[ocr] dmCreditsConsume error", e);
    return { status: 503, body: { error: "Service temporairement indisponible. Réessaie dans quelques instants." } };
  }
  const refundCredit = async (why: string) => {
    if (creditTx == null) return;
    try {
      creditsLeft = (await dmCreditsRefund({ user_id: userId, transaction_id: creditTx, note: why })).credits;
    } catch (e) {
      console.error("[ocr] dmCreditsRefund FAILED — user_id=%s tx=%s", userId, creditTx, e);
    }
  };

  // ─── 4. Appel Groq Vision, sortie plafonnée par le budget ────────────
  const budget = new CostBudget();
  const maxTokens = budget.maxOutputTokens(VISION_MODEL, OCR_INPUT_TOKENS_ESTIMATE, 1500);
  let text: string;
  let usage;
  try {
    const r = await extractTextFromImage(imageDataUrl, { maxTokens });
    text = r.text;
    usage = r.usage;
    budget.add(VISION_MODEL, usage.prompt, usage.completion);
  } catch (err) {
    await refundCredit("Échec de l'OCR");
    console.error("[ocr] IA", err);
    const { status, ...message } = aiError(err, ar);
    return { status, body: { ...message, credits: creditsLeft } };
  }

  if (text === "IMAGE_INVALIDE" || text.length < 5) {
    // Image inutilisable : le crédit est rendu.
    await refundCredit("Image illisible");
    return { status: 422, body: { error: "Énoncé illisible. Reprends la photo, bien cadrée et nette.", usage, credits: creditsLeft } };
  }
  // Une question par paragraphe (« 1° a) », « b) »…), formules intactes.
  text = layoutStatement(retablirCongruences(text));
  console.info(`[ocr] coût fournisseur ${budget.spentMRU.toFixed(4)} MRU (budget ${budget.limitMRU.toFixed(4)}, sortie max ${maxTokens})`);

  return { status: 200, body: {
    text,
    usage,
    debited_units: 0,
    debit_status: "ok",
    free_hint_used: false,
    debited_credits: 1,
    credits: creditsLeft,
  } };
}
