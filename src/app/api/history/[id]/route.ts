/**
 * Une session de l'historique « Mes exercices ».
 *
 * PUT    /api/history/:id → crée ou met à jour (la version la plus récente gagne)
 * DELETE /api/history/:id → supprime, sur tous les appareils du compte
 */
import { NextRequest, NextResponse } from "next/server";

import { AuthApiError, historyDelete, historyPut } from "@/lib/auth-api";
import { getJwt } from "@/lib/session";

export const runtime = "nodejs";

const ID_RE = /^[A-Za-z0-9_-]{1,64}$/;

function fail(e: unknown) {
  const status = e instanceof AuthApiError ? e.status : 502;
  const error = e instanceof AuthApiError ? e.message : "Historique indisponible.";
  return NextResponse.json({ error }, { status });
}

export async function PUT(req: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  const jwt = await getJwt();
  if (!jwt) return NextResponse.json({ error: "Connecte-toi pour continuer." }, { status: 401 });
  const { id } = await ctx.params;
  if (!ID_RE.test(id)) return NextResponse.json({ error: "Identifiant invalide." }, { status: 400 });
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "JSON invalide" }, { status: 400 });
  }
  try {
    return NextResponse.json(await historyPut(jwt, id, body));
  } catch (e) {
    return fail(e);
  }
}

export async function DELETE(_req: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  const jwt = await getJwt();
  if (!jwt) return NextResponse.json({ error: "Connecte-toi pour continuer." }, { status: 401 });
  const { id } = await ctx.params;
  if (!ID_RE.test(id)) return NextResponse.json({ error: "Identifiant invalide." }, { status: 400 });
  try {
    return NextResponse.json(await historyDelete(jwt, id));
  } catch (e) {
    return fail(e);
  }
}
