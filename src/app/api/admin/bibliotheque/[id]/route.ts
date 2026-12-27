/**
 * Un ajout de l'admin :
 *
 *   PATCH  /api/admin/bibliotheque/<id>   { etat } seul : publier ou retirer ;
 *                                         { meta, etat?, fichiers?, noms? } : modifier
 *   DELETE /api/admin/bibliotheque/<id>   supprimer (l'entrée et ses PDF partent à la corbeille)
 */
import { NextResponse } from "next/server";

import { requireAdminApi } from "@/lib/admin-guard";
import { changerEtat, modifierAjout, supprimerAjout } from "@/lib/bibliotheque/ajouts-actions";
import { nomsAnnalesEnLigne } from "@/lib/bibliotheque/ajouts-server";
import { lireDemande, reponse } from "../commun";

export const runtime = "nodejs";

type Ctx = { params: Promise<{ id: string }> };

export async function PATCH(req: Request, ctx: Ctx) {
  const guard = await requireAdminApi();
  if (guard) return guard;
  const { id } = await ctx.params;
  const d = await lireDemande(req);
  if (!d) return NextResponse.json({ erreurs: ["Demande illisible."] }, { status: 400 });
  const opts = { nomsPris: nomsAnnalesEnLigne };
  if (d.demande.meta === undefined) {
    const etat = d.demande.etat;
    if (etat !== "publie" && etat !== "brouillon") return NextResponse.json({ erreurs: ["État inconnu."] }, { status: 400 });
    return reponse(await changerEtat(id, etat, opts));
  }
  return reponse(await modifierAjout(id, d.demande, opts, d.noms));
}

export async function DELETE(_req: Request, ctx: Ctx) {
  const guard = await requireAdminApi();
  if (guard) return guard;
  const { id } = await ctx.params;
  return reponse(await supprimerAjout(id));
}
