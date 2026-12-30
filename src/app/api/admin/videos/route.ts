/**
 * Vidéos par notion de l'admin (/admin/videos).
 *
 *   GET  /api/admin/videos   toutes les vidéos (brouillons compris) et le stockage utilisé
 *   POST /api/admin/videos   { meta, etat, sommaire, qualites } → la vidéo créée
 *
 * Les fichiers sont envoyés avant (/api/admin/videos/envoi) ; le sommaire n'est
 * accepté que si tous ses fichiers sont reçus. Réservé aux comptes admin.
 */
import { NextResponse } from "next/server";

import { requireAdminApi } from "@/lib/admin-guard";
import { catalogueVideos, stockageVideos } from "@/lib/videos/server";
import { creerVideo, dossierVideos } from "@/lib/videos/store";
import { erreur, illisible, lireJson, reponse } from "./commun";

export const runtime = "nodejs";

export async function GET() {
  const guard = await requireAdminApi();
  if (guard) return guard;
  const c = await catalogueVideos();
  const stockage = stockageVideos();
  const locaux = Object.values(c.fichiers).filter((f) => f.ou === "local").length;
  return NextResponse.json(
    {
      videos: c.videos,
      stockage: stockage ? { type: "objet", url: stockage.urlPublique } : { type: "local", dossier: dossierVideos() },
      fichiers_sur_le_serveur: locaux,
    },
    { headers: { "Cache-Control": "no-store" } },
  );
}

export async function POST(req: Request) {
  const guard = await requireAdminApi();
  if (guard) return guard;
  const o = await lireJson(req);
  if (!o) return illisible();
  try {
    return reponse(await creerVideo(o), 201);
  } catch (e) {
    return erreur(e);
  }
}
