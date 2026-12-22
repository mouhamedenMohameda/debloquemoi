/**
 * L'IA répond-elle ? On le sait par les vraies demandes des élèves : surveiller
 * ne coûte donc rien tant que tout va bien. Une fois l'IA en panne, une très
 * petite question d'essai (`probe`) dit quand elle est revenue.
 *
 * Lu par /api/sante, que la surveillance d'auth-api appelle chaque minute.
 * Testé par `node --test src/lib/ai-health.test.ts`.
 */
export type AiKind = "texte" | "photo";

/** Échecs d'affilée avant de parler de panne : un raté isolé n'en est pas une. */
const FAILURES = 3;
const PROBE_EVERY_MS = 2 * 60_000;

type State = { failures: number; detail: string; lastTry: number };

const LABEL: Record<AiKind, string> = { texte: "corrections", photo: "lecture des photos" };

/** Cause en clair, ou null si l'erreur vient de la demande (photo illisible, texte trop long). */
export function outageCause(e: unknown): string | null {
  const err = e as { status?: unknown; error?: { error?: { code?: unknown } } } | null;
  const status = typeof err?.status === "number" ? err.status : null;
  if (status === null) return "Groq est injoignable";
  if (status === 401 || status === 403) return "clé Groq refusée";
  if (status === 404 || err?.error?.error?.code === "model_decommissioned") return "modèle retiré par Groq";
  if (status === 429 || status === 498) return "limite Groq atteinte";
  if (status >= 500) return "panne chez Groq";
  return null;
}

export function createAiHealth(now: () => number = Date.now) {
  const states = new Map<AiKind, State>();

  function success(kind: AiKind) {
    states.delete(kind);
  }

  function failure(kind: AiKind, e: unknown) {
    const detail = outageCause(e);
    if (!detail) return;
    states.set(kind, { failures: (states.get(kind)?.failures ?? 0) + 1, detail, lastTry: now() });
  }

  const down = () => [...states].filter(([, s]) => s.failures >= FAILURES);

  return {
    /** Entoure un appel à l'IA et retient s'il a réussi. */
    async watch<T>(kind: AiKind, call: () => Promise<T>): Promise<T> {
      try {
        const r = await call();
        success(kind);
        return r;
      } catch (e) {
        failure(kind, e);
        throw e;
      }
    },

    /** `probe` n'est appelée que pendant une panne, au plus toutes les deux minutes. */
    async status(probe: (kind: AiKind) => Promise<unknown>): Promise<{ ok: boolean; detail?: string }> {
      await Promise.all(
        down().map(async ([kind, s]) => {
          if (now() - s.lastTry < PROBE_EVERY_MS) return;
          s.lastTry = now();
          try {
            await probe(kind);
            success(kind);
          } catch (e) {
            failure(kind, e);
          }
        }),
      );
      const still = down();
      if (still.length === 0) return { ok: true };
      return { ok: false, detail: still.map(([kind, s]) => `${LABEL[kind]} : ${s.detail}`).join(" ; ") };
    },
  };
}
