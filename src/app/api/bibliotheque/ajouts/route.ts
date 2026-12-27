/**
 * GET /api/bibliotheque/ajouts → les cours et les sujets d'olympiades publiés
 * depuis l'admin, pour la Bibliothèque de l'appli (le site les lit directement).
 *
 *   { cours: OpenCourse[], olympiades: OlympiadPaper[] }
 *
 * Les adresses des PDF sont relatives (/api/bibliotheque/fichier/<id>.pdf) :
 * l'appli les préfixe par l'adresse du site. Sans IA, ouvert comme les PDF de
 * cours de /static/cours.
 */
import { ajoutsPublics } from "@/lib/bibliotheque/ajouts";
import { entreesAjouts } from "@/lib/bibliotheque/ajouts-server";
import { cachedJson } from "@/lib/http-cache";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** Une minute sur l'appareil, puis vérifié : un ajout publié arrive vite. */
const CACHE_AJOUTS = "public, max-age=60, stale-while-revalidate=86400";

export async function GET(req: Request) {
  return cachedJson(req, ajoutsPublics(await entreesAjouts()), CACHE_AJOUTS);
}
