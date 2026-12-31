/**
 * Gestion de la session côté Next.js.
 *
 * Le JWT émis par auth-api est stocké dans un cookie httpOnly Secure (web) ou
 * envoyé en `Authorization: Bearer <jwt>` (app mobile).
 *
 * Dans les deux cas, le token est VÉRIFIÉ avant d'être utilisé (voir
 * lib/session-token.ts) : signature HS256 vérifiée localement si
 * AUTH_JWT_SECRET est défini, sinon validation par auth-api `/api/auth/me`.
 * Un cookie httpOnly ne protège pas contre un client qui forge sa propre
 * requête : on ne décode donc plus jamais un token sans vérifier sa signature.
 */

import "server-only";

import { cookies, headers } from "next/headers";

import { etatSessionBacup } from "@/lib/bacup-session";
import { verifySessionToken, type VerifiedSession } from "@/lib/session-token";

const COOKIE_NAME = process.env.SESSION_COOKIE_NAME ?? "debloquemoi_session";
const COOKIE_MAX_AGE = 14 * 24 * 60 * 60; // 14 jours (idem JWT côté auth-api)

export type Session = VerifiedSession;

/**
 * Vérifie le JWT du cookie OU de l'en-tête Authorization Bearer.
 * Renvoie null si pas de session ou token non authentique/expiré.
 *
 * Priorité au Bearer (mobile) ; fallback sur le cookie (web SSR).
 */
export async function getSession(): Promise<Session | null> {
  // 1) Authorization: Bearer <token> (mobile)
  try {
    const h = await headers();
    const auth = h.get("authorization") ?? h.get("Authorization");
    if (auth && /^Bearer\s+/i.test(auth)) {
      const tok = auth.replace(/^Bearer\s+/i, "").trim();
      if (tok) {
        const sess = await verifySessionToken(tok);
        if (sess) return (await sessionFermee(tok, sess)) ? null : sess;
      }
    }
  } catch {
    // headers() lève hors d'un contexte de requête : on continue vers cookie.
  }

  // 2) Cookie httpOnly (web)
  try {
    const store = await cookies();
    const tok = store.get(COOKIE_NAME)?.value;
    if (!tok) return null;
    const sess = await verifySessionToken(tok);
    if (!sess) return null;
    return (await sessionFermee(tok, sess)) ? null : sess;
  } catch {
    return null;
  }
}

/**
 * Session BacUp fermée par auth-api (connexion sur un autre appareil, admin) ?
 * Si auth-api ne répond pas, on laisse passer : une panne ne déconnecte personne
 * (les vidéos payantes, elles, refusent dans ce cas : voir /api/videos/<id>).
 */
async function sessionFermee(tok: string, sess: VerifiedSession): Promise<boolean> {
  const etat = await etatSessionBacup(tok, sess);
  return etat !== null && !etat.valid;
}

/**
 * Récupère le JWT brut (cookie ou Bearer) pour appeler auth-api avec.
 * Bearer prioritaire (mobile), sinon cookie (web).
 */
export async function getJwt(): Promise<string | null> {
  try {
    const h = await headers();
    const auth = h.get("authorization") ?? h.get("Authorization");
    if (auth && /^Bearer\s+/i.test(auth)) {
      const tok = auth.replace(/^Bearer\s+/i, "").trim();
      if (tok) return tok;
    }
  } catch {
    // ignore
  }
  try {
    const store = await cookies();
    return store.get(COOKIE_NAME)?.value ?? null;
  } catch {
    return null;
  }
}

/** Pose le cookie de session après un login/register réussi (web). */
export async function setSessionCookie(jwt: string): Promise<void> {
  const store = await cookies();
  store.set(COOKIE_NAME, jwt, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: COOKIE_MAX_AGE,
  });
}

/**
 * Cookie « mot de passe temporaire » : tant qu'il est posé, le proxy renvoie
 * vers /change-password. Simple garde d'UX (l'auth-api garde la vraie valeur).
 */
export const MUST_CHANGE_COOKIE = "dm_must_change";

export async function setMustChangeCookie(on: boolean): Promise<void> {
  const store = await cookies();
  if (!on) {
    store.delete(MUST_CHANGE_COOKIE);
    return;
  }
  store.set(MUST_CHANGE_COOKIE, "1", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: COOKIE_MAX_AGE,
  });
}

/** Supprime le cookie (logout). */
export async function clearSessionCookie(): Promise<void> {
  const store = await cookies();
  store.delete(COOKIE_NAME);
  store.delete(MUST_CHANGE_COOKIE);
}

export { COOKIE_NAME };
