/**
 * GET /api/videos → les vidéos par notion publiées depuis l'admin, en résumé
 * (titre, chapitre, consignes, durée, poids par taille), pour l'appli.
 *
 *   { videos: ResumeVideo[] }
 *
 * Le détail d'une vidéo (étapes et adresses des fichiers) : /api/videos/<id>.
 */
import { cachedJson } from "@/lib/http-cache";
import { listeVideos } from "@/lib/videos/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** Une minute sur l'appareil, puis vérifié : une vidéo publiée arrive vite. */
const CACHE_LISTE = "public, max-age=60, stale-while-revalidate=86400";

export async function GET(req: Request) {
  return cachedJson(req, { videos: await listeVideos() }, CACHE_LISTE);
}
