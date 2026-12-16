/**
 * Registre « déjà payé » (voir paid-key.ts), rangé dans le cache des indices
 * de rag-service : une petite entrée par élève, exercice, niveau et portée,
 * sans aucun texte de l'élève. Best-effort : si rag-service ne répond pas,
 * on retombe sur le débit normal.
 */
import "server-only";
import { getCachedHint, putCachedHint } from "@/lib/hint-cache";
import { paidAmount, paidKey } from "@/lib/paid-key";

/** Crédits déjà payés par l'élève pour cette demande ou pour l'exercice entier à ce niveau (0 : rien). */
export async function alreadyPaid(
  userId: number,
  identities: string[],
  level: number,
  scope: string,
): Promise<number> {
  const scopes = scope === "all" ? ["all"] : ["all", scope];
  const keys = identities.flatMap((id) => scopes.map((s) => paidKey(userId, id, level, s)));
  const found = await Promise.all(keys.map((k) => getCachedHint(k, { peek: true })));
  return Math.max(0, ...found.map((f) => (f?.model === "paid" ? paidAmount(f.content) : 0)));
}

export async function markPaid(
  userId: number,
  identities: string[],
  level: number,
  scope: string,
  credits: number,
): Promise<void> {
  const mark = { content: `paid:${Math.max(1, Math.floor(credits))}`, model: "paid", usage_total: 0 };
  await Promise.all(identities.map((id) => putCachedHint(paidKey(userId, id, level, scope), mark)));
}
