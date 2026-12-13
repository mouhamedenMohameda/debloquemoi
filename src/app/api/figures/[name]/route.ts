/** GET /api/figures/{nom} — image d'une figure d'exercice (relais de rag-service). */
import { NextRequest, NextResponse } from "next/server";

export const runtime = "nodejs";

const BASE = process.env.RAG_SERVICE_URL ?? "http://127.0.0.1:8001";
const NAME_RE = /^[0-9a-f]{16}\.(png|jpg|webp)$/;

export async function GET(_req: NextRequest, ctx: { params: Promise<{ name: string }> }) {
  const { name } = await ctx.params;
  if (!NAME_RE.test(name)) return NextResponse.json({ error: "introuvable" }, { status: 404 });
  const res = await fetch(`${BASE}/figures/${name}`, { cache: "no-store" });
  if (!res.ok) return NextResponse.json({ error: "introuvable" }, { status: 404 });
  const type = name.endsWith(".png") ? "image/png" : name.endsWith(".webp") ? "image/webp" : "image/jpeg";
  return new NextResponse(await res.arrayBuffer(), {
    headers: {
      "Content-Type": type,
      "Cache-Control": "public, max-age=31536000, immutable",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
