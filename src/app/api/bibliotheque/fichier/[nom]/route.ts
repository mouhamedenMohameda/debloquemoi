/**
 * GET /api/bibliotheque/fichier/<id>.pdf → le PDF d'un cours ou d'un sujet
 * d'olympiade publié depuis l'admin. Un brouillon ou un ajout retiré répond 404.
 * L'identifiant change à chaque remplacement du fichier : l'adresse se garde
 * sans limite sur l'appareil.
 */
import { NextResponse } from "next/server";

import { fichierPublie } from "@/lib/bibliotheque/ajouts";
import { entreesAjouts } from "@/lib/bibliotheque/ajouts-server";
import { statPdf } from "@/lib/bibliotheque/ajouts-store";
import { servirPdf } from "@/lib/bibliotheque/servir-pdf";
import { CACHE_PDF_VERSION } from "@/lib/http-cache";

export const runtime = "nodejs";

export async function GET(req: Request, ctx: { params: Promise<{ nom: string }> }) {
  const { nom } = await ctx.params;
  const id = /^([0-9a-f]{24})\.pdf$/.exec(nom)?.[1];
  const f = id ? fichierPublie(await entreesAjouts(), id) : null;
  const st = f ? await statPdf(f.id) : null;
  if (!f || !st) return NextResponse.json({ error: "PDF introuvable." }, { status: 404 });
  return servirPdf(req, { ...st, version: f.id, nom: f.nom }, CACHE_PDF_VERSION);
}
