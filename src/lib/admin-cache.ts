/**
 * Mémoire courte des comptes admin déjà vérifiés, pour requireAdminApi.
 *
 * Sans elle, chaque requête admin demande à auth-api « qui es-tu ? ». Un envoi
 * de vidéos en morceaux en fait des centaines en quelques minutes et dépasse la
 * limite d'auth-api (120 par minute et par compte) : auth-api répond 429 et la
 * page admin affichait « Erreur de vérification admin. ». Un compte reconnu admin
 * est gardé ici `ttlMs` (2 minutes) ; un refus n'est jamais gardé.
 *
 * Sans dépendance : testé par admin-cache.test.ts.
 */
export function creerMemoireAdmin(opts: { ttlMs?: number; max?: number; now?: () => number } = {}) {
  const { ttlMs = 2 * 60_000, max = 200, now = Date.now } = opts;
  const vus = new Map<string, number>();
  return {
    /** Ce jeton a-t-il été reconnu admin il y a moins de `ttlMs` ? */
    admin(cle: string): boolean {
      const jusqua = vus.get(cle);
      if (jusqua === undefined) return false;
      if (jusqua <= now()) {
        vus.delete(cle);
        return false;
      }
      return true;
    },
    retenir(cle: string): void {
      if (vus.size >= max) vus.delete(vus.keys().next().value as string);
      vus.set(cle, now() + ttlMs);
    },
    oublier(cle: string): void {
      vus.delete(cle);
    },
  };
}
