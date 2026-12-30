/**
 * Morceaux d'un envoi de fichier vidéo ou voix :
 *
 *   PUT  /api/admin/videos/envoi/<envoi>?n=0   corps brut, 512 Ko au plus
 *   POST /api/admin/videos/envoi/<envoi>       assemble, contrôle le sha256, range le fichier
 *                                              (dans le stockage objet s'il est configuré)
 */
import { NextResponse } from "next/server";

import { requireAdminApi } from "@/lib/admin-guard";
import { stockageVideos } from "@/lib/videos/server";
import { MORCEAU_OCTETS } from "@/lib/videos/sommaire";
import { ajouterMorceau, terminerEnvoi } from "@/lib/videos/store";
import { erreur } from "../../commun";

export const runtime = "nodejs";

type Ctx = { params: Promise<{ envoi: string }> };

export async function PUT(req: Request, ctx: Ctx) {
  const guard = await requireAdminApi();
  if (guard) return guard;
  const { envoi } = await ctx.params;
  const n = Number(new URL(req.url).searchParams.get("n"));
  if (Number(req.headers.get("content-length") ?? 0) > MORCEAU_OCTETS) {
    return NextResponse.json({ erreurs: ["Morceau trop gros."] }, { status: 413 });
  }
  const data = new Uint8Array(await req.arrayBuffer());
  if (data.byteLength > MORCEAU_OCTETS) return NextResponse.json({ erreurs: ["Morceau trop gros."] }, { status: 413 });
  try {
    await ajouterMorceau(envoi, n, data);
    return NextResponse.json({ ok: true });
  } catch (e) {
    return erreur(e);
  }
}

export async function POST(_req: Request, ctx: Ctx) {
  const guard = await requireAdminApi();
  if (guard) return guard;
  const { envoi } = await ctx.params;
  try {
    return NextResponse.json({ fichier: await terminerEnvoi(envoi, { s3: stockageVideos()?.s3 ?? null }) });
  } catch (e) {
    return erreur(e);
  }
}
