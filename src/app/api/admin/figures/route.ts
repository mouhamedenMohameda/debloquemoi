/** POST /api/admin/figures — envoi d'une image (corps brut). Renvoie {url}. */
import { NextRequest, NextResponse } from "next/server";

import { requireAdminApi } from "@/lib/admin-guard";

export const runtime = "nodejs";

const BASE = process.env.RAG_SERVICE_URL ?? "http://127.0.0.1:8001";
const S2S_KEY = process.env.RAG_S2S_KEY ?? "";

export async function POST(req: NextRequest) {
  const guard = await requireAdminApi();
  if (guard) return guard;
  const body = await req.arrayBuffer();
  if (body.byteLength > 6_000_000) {
    return NextResponse.json({ error: "Image trop lourde (max 1,5 Mo)." }, { status: 413 });
  }
  const res = await fetch(`${BASE}/admin/figures`, {
    method: "POST",
    headers: { "X-Api-Key": S2S_KEY, "Content-Type": "application/octet-stream" },
    body,
    cache: "no-store",
  });
  const text = await res.text();
  if (!res.ok) {
    let msg = text;
    try { msg = JSON.parse(text).detail ?? text; } catch {}
    return NextResponse.json({ error: msg }, { status: res.status });
  }
  return new NextResponse(text, { headers: { "Content-Type": "application/json" } });
}
