/**
 * « Même exercice » : reconnaître qu'un énoncé envoyé par un élève est le même
 * exercice qu'un énoncé déjà corrigé (autre photo, autre élève), pour resservir
 * la correction au lieu de redemander l'IA.
 *
 * La décision est prise par rag-service (/exercises/resolve) avec une règle
 * stricte : mêmes formules et mêmes nombres, mêmes questions, et texte presque
 * identique (sinon : pas de réutilisation). Seul l'énoncé est envoyé, jamais la
 * copie de l'élève ; rag-service ne garde que des empreintes, pas le texte.
 *
 * Mode (REUSE_MATCH) :
 *   - "log" (défaut) : on calcule et on journalise ce qui aurait été réutilisé,
 *     sans rien changer pour l'élève (période d'observation) ;
 *   - "on"  : la correction est réutilisée ;
 *   - "off" : rien n'est appelé.
 *
 * Best-effort : une erreur ou un délai dépassé = pas de réutilisation.
 */
import "server-only";

const BASE = process.env.RAG_SERVICE_URL ?? "http://127.0.0.1:8001";
const S2S_KEY = process.env.RAG_S2S_KEY ?? "";
const TIMEOUT_MS = 1500;

export type ReuseMode = "off" | "log" | "on";

export function reuseMode(): ReuseMode {
  const v = (process.env.REUSE_MATCH ?? "log").trim().toLowerCase();
  return v === "on" || v === "off" ? v : "log";
}

export type Resolved = { id: string | null; matched: boolean; score: number; created: boolean };

async function post(path: string, body: unknown): Promise<Response | null> {
  if (!S2S_KEY) return null;
  try {
    return await fetch(`${BASE}${path}`, {
      method: "POST",
      headers: { "X-Api-Key": S2S_KEY, "Content-Type": "application/json" },
      body: JSON.stringify(body),
      cache: "no-store",
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
  } catch (e) {
    console.error("[exercise-match] rag-service injoignable", e instanceof Error ? e.message : e);
    return null;
  }
}

/**
 * Identifiant canonique de l'exercice. `register` = l'ajouter à l'index s'il
 * est nouveau (seulement après une correction IA complète).
 */
export async function resolveExercise(statement: string, register: boolean): Promise<Resolved | null> {
  const r = await post("/exercises/resolve", { text: statement.slice(0, 20000), register });
  // 404 = rag-service pas encore à jour : simplement pas de réutilisation.
  if (!r || !r.ok) return null;
  try {
    const j = (await r.json()) as Partial<Resolved>;
    return {
      id: typeof j.id === "string" ? j.id : null,
      matched: !!j.matched,
      score: Number(j.score ?? 0),
      created: !!j.created,
    };
  } catch {
    return null;
  }
}

/** Journal de la période d'observation (aucun texte, seulement l'id et l'évènement). */
export async function logMatchEvent(event: string, id: string | null, detail?: string): Promise<void> {
  await post("/exercises/events", { event, id, detail: detail?.slice(0, 200) });
}
