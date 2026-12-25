import Groq from "groq-sdk";

import { createAiHealth } from "@/lib/ai-health";

// Lazy : on n'instancie le client qu'au premier appel, pour éviter
// que l'app crashe au chargement si la clé n'est pas (encore) fournie.
let _client: Groq | null = null;
function client(): Groq {
  if (!_client) {
    const apiKey = process.env.GROQ_API_KEY;
    if (!apiKey || apiKey.startsWith("gsk_xxx") || apiKey.length < 20) {
      throw new Error(
        "GROQ_API_KEY manquante ou invalide. Édite app/.env.local et relance `npm run dev`.",
      );
    }
    _client = new Groq({ apiKey });
  }
  return _client;
}

// Modèle de raisonnement : GPT-OSS-120B d'OpenAI (open weights, servi par Groq).
// MoE 120B paramètres — très solide en maths et raisonnement.
export const DEFAULT_MODEL = "openai/gpt-oss-120b";
// Modèle vision (OCR des photos). Llama 4 Scout a été retiré par Groq (17/07/2026) :
// remplacé par Qwen3.8-27B (multimodal). Surchargeable via GROQ_VISION_MODEL pour
// changer de modèle sans redéployer le code.
export const VISION_MODEL = process.env.GROQ_VISION_MODEL || "qwen/qwen3.8-27b";

// Partagé par toutes les routes, même si Next charge ce module plusieurs fois.
const shared = globalThis as { __aiHealth?: ReturnType<typeof createAiHealth> };
const health = (shared.__aiHealth ??= createAiHealth());

/** État de l'IA pour /api/sante. */
export function aiStatus() {
  return health.status((kind) =>
    client().chat.completions.create(
      {
        model: kind === "photo" ? VISION_MODEL : DEFAULT_MODEL,
        messages: [{ role: "user", content: "Réponds OK." }],
        max_completion_tokens: 16,
      },
      { timeout: 6_000, maxRetries: 0 },
    ),
  );
}

// Retire les blocs <think>...</think> émis par les modèles de raisonnement.
function stripThinking(text: string): string {
  return text
    .replace(/<think>[\s\S]*?<\/think>/g, "")
    .replace(/<thinking>[\s\S]*?<\/thinking>/g, "")
    .trim();
}

export type ChatMessage = {
  role: "system" | "user" | "assistant";
  content: string;
};

export type Usage = {
  prompt: number;
  completion: number;
  total: number;
  model: string;
};

function toUsage(
  raw: { prompt_tokens?: number; completion_tokens?: number; total_tokens?: number } | undefined,
  model: string,
): Usage {
  return {
    prompt: raw?.prompt_tokens ?? 0,
    completion: raw?.completion_tokens ?? 0,
    total: raw?.total_tokens ?? 0,
    model,
  };
}

// Plafond généreux par défaut (16k tokens) : sans ça, Groq applique un plafond
// par défaut (souvent 8k) qui tronque les réponses longues (exercices à plusieurs
// questions, démonstrations détaillées, etc.).
const DEFAULT_MAX_TOKENS = 16384;

// Délai par appel (le SDK attend 10 minutes par défaut, puis réessaie) : une
// longue correction de 16k tokens tient en une minute chez Groq ; au-delà,
// l'appel est bloqué et l'élève attendrait pour rien.
const CHAT_TIMEOUT_MS = 120_000;
// Lecture d'une photo : quelques secondes d'habitude.
const VISION_TIMEOUT_MS = 60_000;

export async function chat(
  messages: ChatMessage[],
  opts: {
    model?: string;
    maxTokens?: number;
    /** Petits appels (étiquette des questions) : raisonnement court, sans hasard, délai bref. */
    reasoningEffort?: "low" | "medium" | "high";
    temperature?: number;
    timeoutMs?: number;
  } = {},
): Promise<{ content: string; usage: Usage; finishReason?: string }> {
  const model = opts.model ?? DEFAULT_MODEL;
  const completion = await health.watch("texte", async () =>
    client().chat.completions.create({
      model,
      messages,
      temperature: opts.temperature ?? 0.4,
      max_completion_tokens: opts.maxTokens ?? DEFAULT_MAX_TOKENS,
      ...(opts.reasoningEffort ? { reasoning_effort: opts.reasoningEffort } : {}),
    }, { timeout: opts.timeoutMs ?? CHAT_TIMEOUT_MS, ...(opts.timeoutMs ? { maxRetries: 0 } : {}) }),
  );
  const finishReason = completion.choices[0]?.finish_reason;
  if (finishReason === "length" && process.env.NODE_ENV !== "production") {
    console.warn(
      `[groq] Response truncated at ${completion.usage?.completion_tokens} tokens. Consider increasing max.`,
    );
  }
  const raw = completion.choices[0]?.message?.content ?? "";
  return {
    content: stripThinking(raw),
    usage: toUsage(completion.usage, model),
    finishReason,
  };
}

export async function extractTextFromImage(
  imageDataUrl: string,
  opts: { maxTokens?: number } = {},
): Promise<{ text: string; usage: Usage }> {
  const completion = await health.watch("photo", async () => client().chat.completions.create({
    model: VISION_MODEL,
    temperature: 0,
    // Un énoncé complet de bac en LaTeX dépasse parfois 800 tokens.
    max_completion_tokens: opts.maxTokens ?? 1500,
    // Transcription pure : pas de raisonnement (moins cher, pas de <think> dans le texte).
    reasoning_effort: "none",
    messages: [
      {
        role: "user",
        content: [
          {
            type: "text",
            text: `Tu es un OCR spécialisé dans les sujets du Bac (mathématiques, physique, chimie).
Transcris fidèlement le texte de l'image ci-dessous (énoncé d'un exercice de Bac).
- Utilise LaTeX entre $...$ pour les formules.
- Garde la numérotation exacte des questions (1°, 2°, a), b)…) et commence chaque question sur une nouvelle ligne.
- Recopie les couples, intervalles et ensembles avec leur séparateur exact, par exemple $(10 ; 5)$ ou $[0 ; 1]$.
- Congruences : recopie le signe à trois barres avec $\\equiv$, jamais « = » : « A ≡ 24 [35] » s'écrit $A \\equiv 24\\ [35]$.
- L'énoncé peut s'appuyer sur un tableau, un graphe ou un schéma : ne l'ignore jamais, transcris-le en texte à l'endroit où il apparaît.
  - Tableau : recopie-le en tableau Markdown, avec toutes ses lignes, ses colonnes et ses unités.
  - Graphe ou courbe : une ligne « [Graphe : … ] » qui donne les grandeurs et unités des axes, les graduations, les points dont les coordonnées se lisent nettement, et les tangentes, asymptotes ou droites tracées avec les points qu'elles traversent.
  - Schéma (montage, circuit, dispositif, figure géométrique) : une ligne « [Schéma : … ] » qui décrit les éléments, leur disposition et toutes les valeurs et lettres écrites dessus.
  - N'invente aucune valeur : si une valeur ne se lit pas avec certitude, écris « (illisible) ».
- Ne réponds PAS à l'exercice, transcris seulement.
- Si l'image ne contient pas un énoncé lisible, réponds exactement: "IMAGE_INVALIDE".`,
          },
          {
            type: "image_url",
            image_url: { url: imageDataUrl },
          },
        ],
      },
    ],
  }, { timeout: VISION_TIMEOUT_MS }));
  return {
    text: stripThinking(completion.choices[0]?.message?.content ?? ""),
    usage: toUsage(completion.usage, VISION_MODEL),
  };
}
