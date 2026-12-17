/**
 * GET /api/bac/annales-pc/pdf/PC_C_2019_sn_sujet.pdf → le PDF, affiché dans
 * le navigateur. Seuls les noms rangés par le rag-service sont acceptés.
 */
import { NextResponse } from "next/server";

import { ANNALE_PC_FILE_RE, CatalogError, fetchAnnalePcPdf } from "@/lib/catalog";

export const runtime = "nodejs";

export async function GET(_req: Request, ctx: { params: Promise<{ file: string }> }) {
  const { file } = await ctx.params;
  if (!ANNALE_PC_FILE_RE.test(file)) {
    return NextResponse.json({ error: "Annale introuvable." }, { status: 404 });
  }
  try {
    const res = await fetchAnnalePcPdf(file);
    if (res.status === 404) return NextResponse.json({ error: "Annale introuvable." }, { status: 404 });
    if (!res.ok || !res.body) throw new CatalogError(res.status, res.statusText);
    return new Response(res.body, {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `inline; filename="${file}"`,
        "Cache-Control": "public, max-age=86400",
        "X-Content-Type-Options": "nosniff",
        ...(res.headers.get("content-length") ? { "Content-Length": res.headers.get("content-length")! } : {}),
      },
    });
  } catch (e) {
    console.error("[bac/annales-pc/pdf]", e instanceof CatalogError ? `${e.status} ${e.message}` : e);
    return NextResponse.json({ error: "Service indisponible, réessaie dans un instant." }, { status: 502 });
  }
}
