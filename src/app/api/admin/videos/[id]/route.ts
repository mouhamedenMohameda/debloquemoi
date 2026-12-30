/**
 * Une vidéo de l'admin :
 *
 *   PATCH  /api/admin/videos/<id>   { etat } : publier ou retirer ; { meta } : changer titre, chapitre, consignes… ;
 *                                   { sommaire, qualites } : nouvelle version (nouvelle voix d'une étape, image refaite)
 *   DELETE /api/admin/videos/<id>   supprimer (sa fiche part à la corbeille)
 */
import { NextResponse } from "next/server";

import { requireAdminApi } from "@/lib/admin-guard";
import { modifierVideo, supprimerVideo } from "@/lib/videos/store";
import { erreur, illisible, lireJson, reponse } from "../commun";

export const runtime = "nodejs";

type Ctx = { params: Promise<{ id: string }> };

export async function PATCH(req: Request, ctx: Ctx) {
  const guard = await requireAdminApi();
  if (guard) return guard;
  const { id } = await ctx.params;
  const o = await lireJson(req);
  if (!o) return illisible();
  try {
    return reponse(await modifierVideo(id, o));
  } catch (e) {
    return erreur(e);
  }
}

export async function DELETE(_req: Request, ctx: Ctx) {
  const guard = await requireAdminApi();
  if (guard) return guard;
  const { id } = await ctx.params;
  try {
    return (await supprimerVideo(id))
      ? NextResponse.json({ ok: true })
      : NextResponse.json({ erreurs: ["Vidéo inconnue."] }, { status: 404 });
  } catch (e) {
    return erreur(e);
  }
}
