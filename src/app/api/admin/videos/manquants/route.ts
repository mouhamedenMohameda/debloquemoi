/**
 * POST /api/admin/videos/manquants   { sommaire, qualites }
 *   → { fichiers: [{ sha256, octets, ext }] } : ceux qu'il reste à envoyer.
 *
 * Un fichier déjà reçu (même sha256) n'est jamais renvoyé : pour une nouvelle
 * voix d'étape, seule la nouvelle piste part.
 */
import { NextResponse } from "next/server";

import { requireAdminApi } from "@/lib/admin-guard";
import { fichiersDuSommaire, lireSommaire } from "@/lib/videos/sommaire";
import { fichiersManquants } from "@/lib/videos/store";
import { erreur, illisible, lireJson } from "../commun";

export const runtime = "nodejs";

export async function POST(req: Request) {
  const guard = await requireAdminApi();
  if (guard) return guard;
  const o = await lireJson(req);
  if (!o) return illisible();
  const q = Array.isArray(o.qualites) ? o.qualites.filter((x): x is string => typeof x === "string") : undefined;
  const s = lireSommaire(o.sommaire, q);
  if (!s.ok) return NextResponse.json({ erreurs: s.erreurs }, { status: 400 });
  try {
    const tous = fichiersDuSommaire(s.valeur);
    return NextResponse.json(
      { fichiers: await fichiersManquants(tous), total: tous.length, qualites: s.valeur.qualites },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (e) {
    return erreur(e);
  }
}
