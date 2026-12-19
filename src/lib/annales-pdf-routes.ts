/**
 * Routes publiques des annales en PDF (physique-chimie, SVT), relais du
 * rag-service. Gratuit, sans IA, ouvert aux visiteurs, comme /api/bac/annales.
 *
 *   GET /api/bac/annales-<pc|svt>?filiere=C        années → sessions → sujets et corrigés, puis recueils
 *   GET /api/bac/annales-<pc|svt>/pdf/<fichier>    le PDF, affiché dans le navigateur
 */
import "server-only";

import { NextRequest, NextResponse } from "next/server";

import { isAnnalePdfFile, type PdfMatiere } from "./annales-pdf";
import { browseAnnalesPdf, CatalogError, fetchAnnalePdf, type AnnalesPdfIndex } from "./catalog";

/** `load` : l'index à renvoyer (par défaut celui du rag-service). */
export function annalesPdfIndexRoute(
  matiere: PdfMatiere,
  load: (filiere: string) => Promise<AnnalesPdfIndex> = (f) => browseAnnalesPdf(matiere, f),
) {
  return async function GET(req: NextRequest) {
    const filiere = (req.nextUrl.searchParams.get("filiere") ?? "").trim().toUpperCase();
    if (filiere !== "C" && filiere !== "D") {
      return NextResponse.json({ error: "Choisis ta série (C ou D)." }, { status: 400 });
    }
    try {
      return NextResponse.json(await load(filiere));
    } catch (e) {
      console.error(`[bac/annales-${matiere}]`, e instanceof CatalogError ? `${e.status} ${e.message}` : e);
      return NextResponse.json({ error: "Service indisponible, réessaie dans un instant." }, { status: 502 });
    }
  };
}

export function annalesPdfFileRoute(matiere: PdfMatiere) {
  return async function GET(_req: Request, ctx: { params: Promise<{ file: string }> }) {
    const { file } = await ctx.params;
    if (!isAnnalePdfFile(matiere, file)) {
      return NextResponse.json({ error: "Annale introuvable." }, { status: 404 });
    }
    try {
      const res = await fetchAnnalePdf(matiere, file);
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
      console.error(`[bac/annales-${matiere}/pdf]`, e instanceof CatalogError ? `${e.status} ${e.message}` : e);
      return NextResponse.json({ error: "Service indisponible, réessaie dans un instant." }, { status: 502 });
    }
  };
}
