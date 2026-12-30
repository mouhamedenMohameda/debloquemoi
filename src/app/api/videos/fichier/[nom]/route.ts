/**
 * GET /api/videos/fichier/<sha256>.mp4|.m4a → un fichier d'étape gardé sur le
 * serveur (stockage « local », avant que R2 soit configuré). Reprise d'un
 * téléchargement coupé par « Range » (206). Le nom est l'empreinte du
 * contenu : il ne change jamais, il se garde sans limite.
 *
 * Avec un stockage objet, les fichiers n'y sont plus : l'appli les lit à
 * l'adresse publique du compartiment.
 */
import { NextResponse } from "next/server";

import { servirPdf } from "@/lib/bibliotheque/servir-pdf";
import { CACHE_PDF_VERSION } from "@/lib/http-cache";
import { TYPE_MIME } from "@/lib/videos/sommaire";
import { fichierLocal } from "@/lib/videos/store";

export const runtime = "nodejs";

export async function GET(req: Request, ctx: { params: Promise<{ nom: string }> }) {
  const { nom } = await ctx.params;
  const m = /^([0-9a-f]{64})\.(mp4|m4a)$/.exec(nom);
  const f = m ? await fichierLocal(m[1], m[2]) : null;
  if (!f) return NextResponse.json({ error: "Fichier introuvable." }, { status: 404 });
  return servirPdf(req, { chemin: f.chemin, octets: f.octets, version: nom.slice(0, 64), nom, type: TYPE_MIME[f.ext] }, CACHE_PDF_VERSION);
}
