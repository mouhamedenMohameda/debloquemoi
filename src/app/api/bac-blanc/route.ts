/**
 * GET /api/bac-blanc — banque du « bac blanc du jour » pour le compte connecté
 * (site et appli, cookie ou Bearer) :
 *   { acces, filiere, apercu, chapitres }
 * `acces` est faux quand la bêta est coupée pour ce compte (chapitres vide).
 * Les chapitres sont ceux publiés dans /admin/qcm, de la série de l'élève et
 * jouables : un chapitre ajouté dans l'admin arrive dans l'appli sans mise à jour.
 */
import { NextResponse } from "next/server";

import { seulementRelus } from "@/lib/bac-blanc";
import { accesBacBlanc, chapitresVisibles, profilBacBlanc } from "@/lib/bac-blanc-acces";
import { CACHE_COMPTE, cachedJson } from "@/lib/http-cache";
import { getJwt, getSession } from "@/lib/session";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Connecte-toi pour continuer." }, { status: 401 });
  const profil = await profilBacBlanc(await getJwt());
  if (!profil) return NextResponse.json({ error: "Session expirée." }, { status: 401 });
  if (!accesBacBlanc(session.user_id, profil.isAdmin)) {
    return NextResponse.json({ acces: false, filiere: profil.filiere, apercu: false, chapitres: [] });
  }
  // L'appli la redemande à chaque ouverture : 304 tant que rien n'a changé.
  return cachedJson(
    req,
    {
      acces: true,
      filiere: profil.filiere,
      apercu: !seulementRelus(),
      chapitres: await chapitresVisibles(profil.filiere),
    },
    CACHE_COMPTE,
  );
}
