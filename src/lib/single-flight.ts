/**
 * Une seule rédaction à la fois pour la même demande.
 *
 * Quand beaucoup d'élèves envoient le même exercice en même temps (une vidéo
 * TikTok), le cache est encore vide : sans ceci, l'IA rédigerait la même
 * correction pour chacun. Le premier la fait rédiger ; les autres attendent
 * qu'elle soit dans le cache.
 *
 * En mémoire du serveur : valable pour un seul processus Next.js. Avec
 * plusieurs, chaque processus rédige au pire une fois.
 *
 * Testé par `node --test src/lib/single-flight.test.ts`.
 */
export type Flight = {
  /**
   * `null` : personne ne rédige cette demande, elle nous revient (jusqu'à
   * `release`). Sinon : attend la fin de celle en cours (au plus `maxMs`).
   */
  join(keys: (string | null)[], maxMs?: number): Promise<void> | null;
  /** À appeler dans tous les cas (réponse, erreur, refus). */
  release(): void;
};

const running = new Map<string, Promise<void>>();

export const inFlight = () => running.size;

export function newFlight(): Flight {
  let mine: string[] = [];
  let done: (() => void) | null = null;
  return {
    join(keys, maxMs = 90_000) {
      const wanted = keys.filter((k): k is string => !!k);
      const other = wanted.filter((k) => !mine.includes(k)).map((k) => running.get(k)).find(Boolean);
      if (other) {
        let timer: ReturnType<typeof setTimeout>;
        const limit = new Promise<void>((r) => {
          timer = setTimeout(r, maxMs);
        });
        return Promise.race([other, limit]).finally(() => clearTimeout(timer));
      }
      if (!done) {
        const p = new Promise<void>((r) => {
          done = r;
        });
        mine = wanted;
        for (const k of wanted) running.set(k, p);
      }
      return null;
    },
    release() {
      for (const k of mine) running.delete(k);
      mine = [];
      done?.();
      done = null;
    },
  };
}
