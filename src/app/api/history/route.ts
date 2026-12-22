/**
 * Historique « Mes exercices » du compte, partagé avec l'appli.
 *
 * GET  /api/history → { sessions }            (les plus récentes d'abord)
 * POST /api/history → { sessions } fusionnées (envoi de l'historique local
 *                     de ce navigateur, une seule fois après la mise à jour)
 *
 * Le navigateur n'a pas accès au JWT (cookie httpOnly) : on relaie vers auth-api.
 */
import { NextRequest, NextResponse } from "next/server";

import { AuthApiError, historyImport, historyList } from "@/lib/auth-api";
import { CACHE_COMPTE, cachedJson } from "@/lib/http-cache";
import { getJwt } from "@/lib/session";

export const runtime = "nodejs";

function fail(e: unknown) {
  const status = e instanceof AuthApiError ? e.status : 502;
  const error = e instanceof AuthApiError ? e.message : "Historique indisponible.";
  return NextResponse.json({ error }, { status });
}

export async function GET(req: NextRequest) {
  const jwt = await getJwt();
  if (!jwt) return NextResponse.json({ error: "Connecte-toi pour continuer." }, { status: 401 });
  try {
    // Inchangé depuis la dernière visite : 304, rien à retélécharger.
    return await cachedJson(req, await historyList(jwt), CACHE_COMPTE);
  } catch (e) {
    return fail(e);
  }
}

export async function POST(req: NextRequest) {
  const jwt = await getJwt();
  if (!jwt) return NextResponse.json({ error: "Connecte-toi pour continuer." }, { status: 401 });
  let sessions: unknown;
  try {
    sessions = (await req.json())?.sessions;
  } catch {
    return NextResponse.json({ error: "JSON invalide" }, { status: 400 });
  }
  if (!Array.isArray(sessions)) {
    return NextResponse.json({ error: "Liste de sessions attendue." }, { status: 400 });
  }
  try {
    return NextResponse.json(await historyImport(jwt, sessions));
  } catch (e) {
    return fail(e);
  }
}
