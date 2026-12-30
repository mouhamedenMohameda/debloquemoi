/**
 * POST /api/admin/videos/migrer → copie vers le stockage objet les fichiers
 * encore gardés sur le serveur (envoyés avant que R2 soit configuré), par lots de 200.
 */
import { NextResponse } from "next/server";

import { requireAdminApi } from "@/lib/admin-guard";
import { stockageVideos } from "@/lib/videos/server";
import { migrerVersStockage } from "@/lib/videos/store";
import { erreur } from "../commun";

export const runtime = "nodejs";

export async function POST() {
  const guard = await requireAdminApi();
  if (guard) return guard;
  const s = stockageVideos();
  if (!s) return NextResponse.json({ erreurs: ["Aucun stockage objet configuré (VIDEOS_S3_… dans .env.local)."] }, { status: 400 });
  try {
    return NextResponse.json(await migrerVersStockage(s.s3));
  } catch (e) {
    return erreur(e);
  }
}
