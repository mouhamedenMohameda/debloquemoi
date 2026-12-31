/**
 * Session BacUp (auth-api sessions.py) vue du site : la signature du jeton ne
 * dit pas si la session a été fermée (connexion sur un autre appareil, admin)
 * ni s'il s'agit du téléphone lié de l'abonné. On le demande à auth-api, avec
 * une réponse gardée 30 secondes par session.
 */
import "server-only";

import { decodeJwt } from "jose";

import { bacupSessionCheck, type BacupSessionCheck } from "@/lib/auth-api";
import type { VerifiedSession } from "@/lib/session-token";

const TTL_MS = 30_000;
/** Sans réponse d'auth-api : on ne redemande pas avant 10 s, pour ne pas ralentir chaque page. */
const TTL_ECHEC_MS = 10_000;
const MAX = 2000;
const cache = new Map<string, { etat: BacupSessionCheck | null; until: number }>();

/** Identifiant de session BacUp du jeton (null : jeton d'avant les sessions, ou illisible). */
export function sidDuJeton(tok: string): string | null {
  try {
    const sid = decodeJwt(tok).sid;
    return typeof sid === "string" && sid ? sid : null;
  } catch {
    return null;
  }
}

/** État de la session auprès d'auth-api, ou null s'il ne répond pas. */
export async function etatSessionBacup(tok: string, sess: VerifiedSession): Promise<BacupSessionCheck | null> {
  const sid = sidDuJeton(tok);
  const cle = `${sess.user_id}:${sid ?? "-"}`;
  const now = Date.now();
  const hit = cache.get(cle);
  if (hit && hit.until > now) return hit.etat;
  let etat: BacupSessionCheck | null;
  try {
    etat = await bacupSessionCheck(sess.user_id, sid);
  } catch {
    etat = null;
  }
  if (cache.size >= MAX) {
    const oldest = cache.keys().next().value;
    if (oldest !== undefined) cache.delete(oldest);
  }
  cache.set(cle, { etat, until: now + (etat ? TTL_MS : TTL_ECHEC_MS) });
  return etat;
}
