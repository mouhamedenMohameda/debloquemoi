/**
 * GET /api/plot?s={description encodée} — figure d'une correction, dessinée en
 * SVG à partir de la description donnée par l'IA (voir lib/figure.ts).
 * Sans état : la description est dans l'adresse, la même adresse donne
 * toujours la même image.
 */
import { NextRequest, NextResponse } from "next/server";
import { decodeSpec, renderFigureSvg } from "@/lib/figure";

export const runtime = "nodejs";

export async function GET(req: NextRequest) {
  const spec = decodeSpec(req.nextUrl.searchParams.get("s") ?? "");
  if (!spec) return NextResponse.json({ error: "figure illisible" }, { status: 400 });
  return new NextResponse(renderFigureSvg(spec), {
    headers: {
      "Content-Type": "image/svg+xml; charset=utf-8",
      "Cache-Control": "public, max-age=31536000, immutable",
      "X-Content-Type-Options": "nosniff",
      // Image seule : aucun script, aucune ressource externe.
      "Content-Security-Policy": "default-src 'none'; style-src 'unsafe-inline'",
    },
  });
}
