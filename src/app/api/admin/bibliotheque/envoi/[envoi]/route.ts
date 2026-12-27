/**
 * Morceaux d'un envoi de PDF :
 *
 *   PUT  /api/admin/bibliotheque/envoi/<envoi>?n=0   corps brut, 512 Ko au plus
 *   POST /api/admin/bibliotheque/envoi/<envoi>       assemble → { fichier: { id, octets, nom } }
 */
import { NextResponse } from "next/server";

import { requireAdminApi } from "@/lib/admin-guard";
import { MORCEAU_OCTETS } from "@/lib/bibliotheque/ajouts";
import { ajouterMorceau, ErreurEnvoi, terminerEnvoi } from "@/lib/bibliotheque/ajouts-store";

export const runtime = "nodejs";

type Ctx = { params: Promise<{ envoi: string }> };

function erreur(e: unknown) {
  if (e instanceof ErreurEnvoi) return NextResponse.json({ erreurs: [e.message] }, { status: e.status });
  throw e;
}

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
    return NextResponse.json({ fichier: await terminerEnvoi(envoi) });
  } catch (e) {
    return erreur(e);
  }
}
