/**
 * Garde un moment les résultats réussis, par clé. Une demande identique, pendant
 * ou juste après la première, reçoit le même résultat sans refaire le travail.
 *
 * En mémoire du serveur : vidé au redémarrage. Testé par
 * `node --test src/lib/recent.test.ts`.
 */
export function createRecent<T>(opts: { ttlMs: number; max: number; keep: (value: T) => boolean; now?: () => number }) {
  const { ttlMs, max, keep, now = Date.now } = opts;
  const done = new Map<string, { until: number; value: T }>();
  const running = new Map<string, Promise<T>>();

  return async function run(key: string, work: () => Promise<T>): Promise<{ value: T; reused: boolean }> {
    const hit = done.get(key);
    if (hit && now() < hit.until) return { value: hit.value, reused: true };
    const current = running.get(key);
    if (current) {
      const value = await current.catch(() => null);
      if (value !== null && keep(value)) return { value, reused: true };
      return run(key, work); // la première a échoué : on essaie à notre tour
    }
    const p = work();
    running.set(key, p);
    try {
      const value = await p;
      if (keep(value)) {
        done.delete(key);
        done.set(key, { until: now() + ttlMs, value });
        // Map garde l'ordre d'ajout : les plus anciens partent d'abord.
        for (const k of done.keys()) {
          if (done.size <= max) break;
          done.delete(k);
        }
      }
      return { value, reused: false };
    } finally {
      running.delete(key);
    }
  };
}
