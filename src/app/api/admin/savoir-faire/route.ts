/**
 * /api/admin/savoir-faire — relecture des savoir-faire des annales.
 * Gated par is_admin ; proxy vers rag-service /admin/savoir-faire.
 *
 * GET  ?vue=chapitres            chapitres → savoir-faire (par défaut)
 * GET  ?vue=detail&id=…          notions et questions d'un savoir-faire
 * GET  ?vue=a-classer            notions et questions sans savoir-faire
 * POST { action, … }             skill | nouveau | fusion | notion | question
 */
import { NextRequest, NextResponse } from "next/server";

import { requireAdminApi } from "@/lib/admin-guard";
import {
  applySkillAction,
  getSkillDetail,
  getSkillOverview,
  getSkillsToClassify,
  RagAdminError,
} from "@/lib/rag-admin";
import type { SkillAction } from "@/lib/rag-admin";

export const runtime = "nodejs";

const ACTIONS = new Set(["skill", "nouveau", "fusion", "notion", "question"]);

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
  const matiere = sp.get("matiere") || "math";
  const vue = sp.get("vue") || "chapitres";
  try {
    if (vue === "detail") {
      const id = sp.get("id");
      if (!id) return NextResponse.json({ error: "id manquant" }, { status: 400 });
      return NextResponse.json(await getSkillDetail(id, matiere));
    }
    if (vue === "a-classer") return NextResponse.json(await getSkillsToClassify(matiere));
    return NextResponse.json(await getSkillOverview(matiere));
  } catch (e) {
    return fail(e);
  }
}

export async function POST(req: NextRequest) {
  const guard = await requireAdminApi();
  if (guard) return guard;
  let body: SkillAction & { matiere?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "JSON invalide" }, { status: 400 });
  }
  if (!body || !ACTIONS.has(body.action)) {
    return NextResponse.json({ error: "action inconnue" }, { status: 400 });
  }
  try {
    return NextResponse.json(await applySkillAction(body, body.matiere || "math"));
  } catch (e) {
    return fail(e);
  }
}
