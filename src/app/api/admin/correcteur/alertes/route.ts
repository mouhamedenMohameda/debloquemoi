/**
 * /api/admin/correcteur/alertes — alertes « cours à revoir » du correcteur.
 * Gated par is_admin ; proxy vers rag-service /admin/correcteur/alertes.
 *
 * GET ?statut=…&matiere=…        liste
 * PUT { id, statut }             nouvelle | corrigee | faux_signal
 */
import { NextRequest, NextResponse } from "next/server";

import { requireAdminApi } from "@/lib/admin-guard";
import { getAlertesCours, RagAdminError, setAlerteCoursStatut } from "@/lib/rag-admin";

export const runtime = "nodejs";

const STATUTS = new Set(["nouvelle", "corrigee", "faux_signal"]);

function fail(e: unknown) {
  if (e instanceof RagAdminError) {
    return NextResponse.json({ error: e.message }, { status: e.status });
  }
  return NextResponse.json({ error: String(e) }, { status: 502 });
}

export async function GET(req: NextRequest) {
  const guard = await requireAdminApi();
  if (guard) return guard;
  const sp = req.nextUrl.searchParams;
  try {
    return NextResponse.json(await getAlertesCours(sp.get("statut") || undefined, sp.get("matiere") || undefined));
  } catch (e) {
    return fail(e);
  }
}

export async function PUT(req: NextRequest) {
  const guard = await requireAdminApi();
  if (guard) return guard;
  let body: { id?: unknown; statut?: unknown };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "JSON invalide" }, { status: 400 });
  }
  if (typeof body.id !== "string" || typeof body.statut !== "string" || !STATUTS.has(body.statut)) {
    return NextResponse.json({ error: "id et statut (nouvelle, corrigee, faux_signal) requis" }, { status: 400 });
  }
  try {
    return NextResponse.json(await setAlerteCoursStatut(body.id, body.statut));
  } catch (e) {
    return fail(e);
  }
}
