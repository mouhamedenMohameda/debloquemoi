/**
 * Routes publiques des annales en PDF (maths, physique-chimie, SVT), relais du
 * rag-service, plus les annales publiées depuis l'admin (/admin/bibliotheque),
 * que le site sert lui-même. Gratuit, sans IA, ouvert aux visiteurs.
 *
 *   GET /api/bac/annales-<pc|svt>?filiere=C        années → sessions → sujets et corrigés, puis recueils
 *   GET /api/bac/annales-<pc|svt>/pdf/<fichier>    le PDF, affiché dans le navigateur
 */
import "server-only";

import { NextRequest, NextResponse } from "next/server";

import { isAnnalePdfFile, type PdfMatiere } from "./annales-pdf";
import { annalesResponse } from "./annales-reponses";
import { browseAnnalesPdf, CatalogError, fetchAnnalePdf, type AnnalesPdfIndex } from "./catalog";
import { pdfAnnaleAjoutee } from "./bibliotheque/ajouts-server";
import { servirPdf } from "./bibliotheque/servir-pdf";
import { corrigeBacupPdf } from "./corriges-bacup";
import { CACHE_PDF, CACHE_PDF_VERSION, sameEtag } from "./http-cache";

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
      return await annalesResponse(req, `${matiere}-${filiere}`, () => load(filiere));
    } catch (e) {
      console.error(`[bac/annales-${matiere}]`, e instanceof CatalogError ? `${e.status} ${e.message}` : e);
      return NextResponse.json({ error: "Service indisponible, réessaie dans un instant." }, { status: 502 });
    }
  };
}

/** En-têtes de l'élève transmis au rag-service : version déjà gardée, reprise d'un téléchargement. */
const ALLER = ["if-none-match", "range", "if-range"];
/** En-têtes du rag-service rendus à l'élève. */
const RETOUR = ["etag", "last-modified", "accept-ranges", "content-range", "content-length"];

function pick(from: Headers, names: string[]): Record<string, string> {
  return Object.fromEntries(names.flatMap((n) => (from.has(n) ? [[n, from.get(n)!]] : [])));
}

/** « ?v= » est la version actuelle du fichier : l'appareil peut le garder sans jamais redemander. */
function isCurrentVersion(req: Request, etag: string | null): boolean {
  const v = new URL(req.url).searchParams.get("v");
  return !!v && etag?.replace(/^W\//, "") === `"${v}"`;
}

export function annalesPdfFileRoute(matiere: PdfMatiere) {
  return async function GET(req: Request, ctx: { params: Promise<{ file: string }> }) {
    const { file } = await ctx.params;
    if (!isAnnalePdfFile(matiere, file)) {
      return NextResponse.json({ error: "Annale introuvable." }, { status: 404 });
    }
    // Annale publiée depuis l'admin (/admin/bibliotheque) : servie par le site.
    const ajout = await pdfAnnaleAjoutee(matiere, file);
    if (ajout) {
      const etag = `"${ajout.fichier.id}"`;
      return servirPdf(
        req,
        { chemin: ajout.chemin, octets: ajout.octets, version: ajout.fichier.id, nom: file },
        isCurrentVersion(req, etag) ? CACHE_PDF_VERSION : CACHE_PDF,
      );
    }
    const bacup = await corrigeBacupPdf(file);
    if (bacup) {
      const etag = `"${bacup.v}"`;
      const headers = { ETag: etag, "Cache-Control": isCurrentVersion(req, etag) ? CACHE_PDF_VERSION : CACHE_PDF };
      if (sameEtag(req.headers.get("if-none-match"), etag)) return new Response(null, { status: 304, headers });
      return new Response(bacup.data, {
        headers: {
          ...headers,
          "Content-Type": "application/pdf",
          "Content-Length": String(bacup.bytes),
          "Content-Disposition": `inline; filename="${file}"`,
          "X-Content-Type-Options": "nosniff",
        },
      });
    }
    try {
      const res = await fetchAnnalePdf(matiere, file, pick(req.headers, ALLER));
      if (res.status === 404) return NextResponse.json({ error: "Annale introuvable." }, { status: 404 });
      const cache = {
        "Cache-Control": isCurrentVersion(req, res.headers.get("etag")) ? CACHE_PDF_VERSION : CACHE_PDF,
      };
      if (res.status === 304) return new Response(null, { status: 304, headers: { ...pick(res.headers, ["etag"]), ...cache } });
      if (res.status === 416) return new Response(null, { status: 416, headers: pick(res.headers, ["content-range"]) });
      if (!res.ok || !res.body) throw new CatalogError(res.status, res.statusText);
      return new Response(res.body, {
        status: res.status, // 200, ou 206 pour une partie du fichier
        headers: {
          "Content-Type": "application/pdf",
          "Content-Disposition": `inline; filename="${file}"`,
          "X-Content-Type-Options": "nosniff",
          ...pick(res.headers, RETOUR),
          ...cache,
        },
      });
    } catch (e) {
      console.error(`[bac/annales-${matiere}/pdf]`, e instanceof CatalogError ? `${e.status} ${e.message}` : e);
      return NextResponse.json({ error: "Service indisponible, réessaie dans un instant." }, { status: 502 });
    }
  };
}
