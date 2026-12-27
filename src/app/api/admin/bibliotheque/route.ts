/**
 * Ajouts de l'admin à la Bibliothèque et aux annales (/admin/bibliotheque).
 *
 *   GET  /api/admin/bibliotheque   tous les ajouts, brouillons compris
 *   POST /api/admin/bibliotheque   { meta, etat, fichiers, noms } → l'ajout créé
 *
 * Les PDF sont envoyés avant, en morceaux (/api/admin/bibliotheque/envoi), et
 * désignés ici par leur identifiant. Réservé aux comptes admin.
 */
import { NextResponse } from "next/server";

import { requireAdminApi } from "@/lib/admin-guard";
import { creerAjout } from "@/lib/bibliotheque/ajouts-actions";
import { entreesAjouts, nomsAnnalesEnLigne } from "@/lib/bibliotheque/ajouts-server";
import { lireDemande, reponse } from "./commun";

export const runtime = "nodejs";

export async function GET() {
  const guard = await requireAdminApi();
  if (guard) return guard;
  return NextResponse.json({ entrees: await entreesAjouts() }, { headers: { "Cache-Control": "no-store" } });
}

export async function POST(req: Request) {
  const guard = await requireAdminApi();
  if (guard) return guard;
  const d = await lireDemande(req);
  if (!d) return NextResponse.json({ erreurs: ["Demande illisible."] }, { status: 400 });
  return reponse(await creerAjout(d.demande, { nomsPris: nomsAnnalesEnLigne }, d.noms), 201);
}
