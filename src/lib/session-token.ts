/**
 * Vérification d'un JWT de session émis par auth-api.
 *
 * Module pur (pas de next/headers) : utilisé par lib/session.ts (pages, API
 * routes) ET par proxy.ts. Il ne fait JAMAIS confiance à un token sans avoir
 * vérifié sa signature, d'une de ces deux façons :
 *
 *  1. AUTH_JWT_SECRET défini (même valeur que JWT_SECRET d'auth-api) :
 *     signature HS256 + expiration vérifiées localement. Rapide, aucun appel
 *     réseau. C'est la configuration recommandée en production.
 *  2. Sinon : on demande à auth-api (`GET /api/auth/me`) si le token est
 *     valide. Le résultat positif est gardé en mémoire 60 s par token pour ne
 *     pas appeler auth-api à chaque requête.
 *
 * Un cookie httpOnly n'empêche pas un client de fabriquer sa propre requête
 * avec le cookie de son choix : le cookie doit donc être vérifié comme un
 * Bearer.
 */

import { decodeJwt, jwtVerify, type JWTPayload } from "jose";

export type VerifiedSession = {
  user_id: number;
  email: string;
  expires_at: number; // epoch secondes
};

/** Durée pendant laquelle une réponse positive d'auth-api est réutilisée. */
const REMOTE_CACHE_TTL_MS = 60_000;
const REMOTE_CACHE_MAX = 1000;

type CacheEntry = { session: VerifiedSession; until: number };
const remoteCache = new Map<string, CacheEntry>();

function sessionSecret(): Uint8Array | null {
  const s = (process.env.AUTH_JWT_SECRET ?? "").trim();
  // Même règle que auth-api (min. 16 caractères) : un secret trop court est
  // ignoré plutôt que d'affaiblir la vérification.
  return s.length >= 16 ? new TextEncoder().encode(s) : null;
}

function authApiBase(): string {
  return process.env.AUTH_API_URL ?? "https://api.radar-mr.com";
}

/** Transforme un payload (déjà authentifié) en session, ou null s'il est incomplet/expiré. */
function toSession(p: JWTPayload & { email?: unknown }): VerifiedSession | null {
  const sub = typeof p.sub === "string" && /^\d+$/.test(p.sub) ? Number(p.sub) : NaN;
  if (!Number.isSafeInteger(sub) || sub <= 0) return null;
  if (typeof p.exp !== "number" || p.exp * 1000 <= Date.now()) return null;
  return {
    user_id: sub,
    email: typeof p.email === "string" ? p.email : "",
    expires_at: p.exp,
  };
}

async function verifyLocally(tok: string, secret: Uint8Array): Promise<VerifiedSession | null> {
  try {
    const { payload } = await jwtVerify(tok, secret, { algorithms: ["HS256"] });
    return toSession(payload);
  } catch {
    return null;
  }
}

async function verifyWithAuthApi(
  tok: string,
  fetchImpl: typeof fetch,
): Promise<VerifiedSession | null> {
  const now = Date.now();
  const hit = remoteCache.get(tok);
  if (hit) {
    if (hit.until > now && hit.session.expires_at * 1000 > now) return hit.session;
    remoteCache.delete(tok);
  }

  // Inutile de déranger auth-api pour un token illisible ou déjà expiré.
  let claimed: VerifiedSession | null;
  try {
    claimed = toSession(decodeJwt(tok));
  } catch {
    return null;
  }
  if (!claimed) return null;

  try {
    const res = await fetchImpl(`${authApiBase()}/api/auth/me`, {
      headers: { Authorization: `Bearer ${tok}` },
      cache: "no-store",
    });
    if (!res.ok) return null;
    // Avec AUTH_REQUIRED=false, auth-api répond 200 {authenticated:false} :
    // un simple res.ok ne prouve donc PAS que la signature est valide.
    const body = (await res.json().catch(() => null)) as { authenticated?: unknown } | null;
    if (!body || body.authenticated !== true) return null;
  } catch {
    return null;
  }

  if (remoteCache.size >= REMOTE_CACHE_MAX) {
    // Map garde l'ordre d'insertion : on retire la plus ancienne entrée.
    const oldest = remoteCache.keys().next().value;
    if (oldest !== undefined) remoteCache.delete(oldest);
  }
  remoteCache.set(tok, { session: claimed, until: now + REMOTE_CACHE_TTL_MS });
  return claimed;
}

/**
 * Renvoie la session si le token est authentique et non expiré, sinon null.
 * Ne lève jamais.
 */
export async function verifySessionToken(
  tok: string | null | undefined,
  opts: { fetchImpl?: typeof fetch } = {},
): Promise<VerifiedSession | null> {
  if (!tok) return null;
  const secret = sessionSecret();
  if (secret) return verifyLocally(tok, secret);
  return verifyWithAuthApi(tok, opts.fetchImpl ?? fetch);
}

/** Pour les tests uniquement. */
export function __clearSessionCacheForTests(): void {
  remoteCache.clear();
}
