/**
 * Registre « déjà payé » (voir paid-key.ts), rangé dans le cache des indices
 * de rag-service : une petite entrée par élève, exercice, niveau et portée,
 * sans aucun texte de l'élève. Best-effort : si rag-service ne répond pas,
 * on retombe sur le débit normal.
 */
import "server-only";
import { getCachedHint, putCachedHint } from "@/lib/hint-cache";
import { paidKey } from "@/lib/paid-key";

const MARK = { content: "paid", model: "paid", usage_total: 0 };

/** Vrai si l'élève a déjà payé cette demande, ou l'exercice entier à ce niveau. */
export async function alreadyPaid(
  userId: number,
  identities: string[],
  level: number,
  scope: string,
): Promise<boolean> {
  const scopes = scope === "all" ? ["all"] : ["all", scope];
  const keys = identities.flatMap((id) => scopes.map((s) => paidKey(userId, id, level, s)));
  const found = await Promise.all(keys.map((k) => getCachedHint(k, { peek: true })));
  return found.some((f) => f?.content === MARK.content);
}

export async function markPaid(userId: number, identities: string[], level: number, scope: string): Promise<void> {
  await Promise.all(identities.map((id) => putCachedHint(paidKey(userId, id, level, scope), MARK)));
}
