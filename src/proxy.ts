/**
 * Proxy Next.js 16 (anciennement middleware) — auth gate.
 *
 * Toute requête qui n'est PAS dans la whitelist (login, register, assets...)
 * doit avoir un cookie de session non expiré. Sinon : redirect vers /login.
 *
 * Le JWT est vérifié (signature + expiration) par lib/session-token.ts,
 * comme dans les pages et les API routes : un cookie forgé ne passe pas.
 */

import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { verifySessionToken } from "@/lib/session-token";

const COOKIE_NAME = process.env.SESSION_COOKIE_NAME ?? "debloquemoi_session";

const MUST_CHANGE_COOKIE = "dm_must_change";

// Chemins publics (pas besoin d'être connecté). / : présentation pour un
// visiteur (l'appli pour un élève connecté). /bac : aperçu gratuit des
// contenus vérifiés (annales, corrigés) — sans IA. robots.txt et sitemap.xml
// doivent rester lisibles par Google.
const PUBLIC_PATHS = new Set<string>([
  "/",
  "/login",
  "/register",
  "/forgot-password",
  "/bac",
  "/confidentialite",
  // Téléchargement de l'appli (Android et iPhone), partagé par lien.
  "/telecharger",
  "/robots.txt",
  "/sitemap.xml",
  // Cache local des annales : sinon le navigateur recevrait la page de connexion.
  "/sw.js",
]);

// Préfixes publics (assets, internals Next, API routes, etc.).
// Les API routes gèrent elles-mêmes leur auth via les handlers et la session
// (Bearer mobile ou cookie web) ; on ne les redirige pas vers /login.
const PUBLIC_PREFIXES = [
  "/_next",
  "/api",
  "/favicon",
  "/static",
  // Fiches de rappel de 5e et 6e : ouvertes aussi depuis l'appli (navigateur).
  "/rappels",
  // Le fichier de l'appli Android (/telecharger/bacup.apk).
  "/telecharger/",
  // Icônes et image de partage générées par Next (icon.png, opengraph-image.png…).
  "/icon",
  "/apple-icon",
  "/opengraph-image",
  "/twitter-image",
];

// Fichier de validation Google Search Console (public/googleXXXX.html).
const GOOGLE_VERIFICATION_RE = /^\/google[0-9a-f]+\.html$/;

function isPublic(pathname: string): boolean {
  if (PUBLIC_PATHS.has(pathname)) return true;
  if (GOOGLE_VERIFICATION_RE.test(pathname)) return true;
  return PUBLIC_PREFIXES.some((p) => pathname.startsWith(p));
}

function extractToken(req: NextRequest): string | null {
  // Mobile : Authorization: Bearer <jwt>.
  const auth = req.headers.get("authorization");
  if (auth && /^Bearer\s+/i.test(auth)) {
    const t = auth.replace(/^Bearer\s+/i, "").trim();
    if (t) return t;
  }
  // Web : cookie httpOnly.
  return req.cookies.get(COOKIE_NAME)?.value ?? null;
}

async function hasValidSession(req: NextRequest): Promise<boolean> {
  return (await verifySessionToken(extractToken(req))) !== null;
}

export async function proxy(req: NextRequest) {
  const { pathname, search } = req.nextUrl;

  // Ancienne adresse de la présentation : une seule URL pour Google, « / ».
  if (pathname === "/landing" || pathname === "/landing/") {
    return NextResponse.redirect(new URL("/" + search, req.url), 301);
  }

  const loggedIn = await hasValidSession(req);

  // Mot de passe temporaire : rien d'autre tant qu'il n'est pas remplacé.
  if (
    loggedIn &&
    req.cookies.get(MUST_CHANGE_COOKIE)?.value === "1" &&
    pathname !== "/change-password" &&
    !PUBLIC_PREFIXES.some((p) => pathname.startsWith(p))
  ) {
    return NextResponse.redirect(new URL("/change-password", req.url));
  }

  if (isPublic(pathname)) {
    // Si déjà connecté et qu'on tente /login ou /register → renvoyer à l'accueil
    if ((pathname === "/login" || pathname === "/register") && loggedIn) {
      return NextResponse.redirect(new URL("/", req.url));
    }
    return NextResponse.next();
  }

  if (!loggedIn) {
    const url = new URL("/login", req.url);
    // Garde l'URL d'origine pour rediriger après login (à brancher plus tard)
    url.searchParams.set("next", pathname + search);
    return NextResponse.redirect(url);
  }

  return NextResponse.next();
}

export const config = {
  // Applique à tout, sauf assets, fichiers lus par les robots et icônes :
  // ils ne doivent jamais être redirigés vers /login.
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|robots.txt|sitemap.xml|icon.png|apple-icon.png|opengraph-image|twitter-image).*)",
  ],
};
