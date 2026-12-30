/**
 * GET /api/videos/<id> → une vidéo publiée, étape par étape : pour chaque
 * étape, la vidéo en 360p/480p/720p et la voix à part (null tant qu'aucune
 * voix n'est calée sur cette image), avec poids, sha256 et adresse.
 *
 * Une adresse commençant par « / » est servie par le site (stockage local) :
 * l'appli la préfixe par l'adresse du site.
 */
import { NextResponse } from "next/server";

import { cachedJson } from "@/lib/http-cache";
import { videoPourEleve } from "@/lib/videos/server";
import { ID_VIDEO } from "@/lib/videos/sommaire";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const CACHE_VIDEO = "public, max-age=60, stale-while-revalidate=86400";

export async function GET(req: Request, ctx: { params: Promise<{ id: string }> }) {
  const { id } = await ctx.params;
  const v = ID_VIDEO.test(id) ? await videoPourEleve(id) : null;
  if (!v) return NextResponse.json({ error: "Vidéo introuvable." }, { status: 404 });
  return cachedJson(req, v, CACHE_VIDEO);
}
