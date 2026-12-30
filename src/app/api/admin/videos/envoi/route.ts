/**
 * POST /api/admin/videos/envoi   { sha256, octets, ext }
 *   → { deja: true } (déjà reçu) ou { deja: false, envoi, morceaux, taille_morceau }
 */
import { NextResponse } from "next/server";

import { requireAdminApi } from "@/lib/admin-guard";
import { commencerEnvoi } from "@/lib/videos/store";
import { erreur, illisible, lireJson } from "../commun";

export const runtime = "nodejs";

export async function POST(req: Request) {
  const guard = await requireAdminApi();
  if (guard) return guard;
  const o = await lireJson(req);
  if (!o) return illisible();
  try {
    return NextResponse.json(await commencerEnvoi(o));
  } catch (e) {
    return erreur(e);
  }
}
