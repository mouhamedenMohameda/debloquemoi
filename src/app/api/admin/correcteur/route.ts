/**
 * /api/admin/correcteur — réglages du correcteur (/api/hint).
 * Gated par is_admin ; proxy vers rag-service /admin/correcteur/reglages.
 *
 * GET                          { fiches_cours }
 * PUT { fiches_cours: bool }   allume ou éteint les fiches des cours BacUp dans la consigne
 */
import { NextRequest, NextResponse } from "next/server";

import { requireAdminApi } from "@/lib/admin-guard";
import { getCorrecteurReglages, RagAdminError, setCorrecteurReglages } from "@/lib/rag-admin";

export const runtime = "nodejs";

function fail(e: unknown) {
  if (e instanceof RagAdminError) {
    return NextResponse.json({ error: e.message }, { status: e.status });
  }
  return NextResponse.json({ error: String(e) }, { status: 502 });
}

export async function GET() {
  const guard = await requireAdminApi();
  if (guard) return guard;
  try {
    return NextResponse.json(await getCorrecteurReglages());
  } catch (e) {
    return fail(e);
  }
}

export async function PUT(req: NextRequest) {
  const guard = await requireAdminApi();
  if (guard) return guard;
  let body: { fiches_cours?: unknown };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "JSON invalide" }, { status: 400 });
  }
  if (typeof body.fiches_cours !== "boolean") {
    return NextResponse.json({ error: "fiches_cours doit être vrai ou faux" }, { status: 400 });
  }
  try {
    return NextResponse.json(await setCorrecteurReglages({ fiches_cours: body.fiches_cours }));
  } catch (e) {
    return fail(e);
  }
}
