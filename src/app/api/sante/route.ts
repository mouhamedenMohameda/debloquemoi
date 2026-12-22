/**
 * GET /api/sante : le site répond, et l'IA ? Appelé chaque minute par la
 * surveillance d'auth-api, et depuis GitHub (.github/workflows/surveillance.yml).
 * Public : aucune donnée d'élève ni détail du compte Groq.
 */
import { NextResponse } from "next/server";

import { aiStatus } from "@/lib/groq";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  return NextResponse.json({ ok: true, ia: await aiStatus() }, { headers: { "Cache-Control": "no-store" } });
}
