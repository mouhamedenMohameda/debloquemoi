/**
 * POST /api/admin/bibliotheque/envoi  { octets, nom } → { envoi, morceaux, taille_morceau }
 *
 * Ouvre l'envoi d'un PDF. Les morceaux suivent (PUT …/envoi/<envoi>?n=0, 1…),
 * puis POST …/envoi/<envoi> les assemble. Réservé aux comptes admin.
 */
import { NextResponse } from "next/server";

import { requireAdminApi } from "@/lib/admin-guard";
import { commencerEnvoi, ErreurEnvoi, rangerOrphelins } from "@/lib/bibliotheque/ajouts-store";

export const runtime = "nodejs";

export async function POST(req: Request) {
  const guard = await requireAdminApi();
  if (guard) return guard;
  let corps: { octets?: unknown; nom?: unknown };
  try {
    corps = (await req.json()) as typeof corps;
  } catch {
    return NextResponse.json({ erreurs: ["Demande illisible."] }, { status: 400 });
  }
  try {
    await rangerOrphelins().catch((e) => console.error("[bibliotheque] rangement des PDF orphelins :", e));
    return NextResponse.json(await commencerEnvoi({ octets: corps.octets, nom: corps.nom }));
  } catch (e) {
    if (e instanceof ErreurEnvoi) return NextResponse.json({ erreurs: [e.message] }, { status: e.status });
    throw e;
  }
}
