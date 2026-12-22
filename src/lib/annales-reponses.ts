/**
 * Réponses publiques des annales, gardées une minute en mémoire du serveur :
 * lors d'un pic, le rag-service est appelé une fois par minute et par liste,
 * quel que soit le nombre d'élèves. Une correction publiée dans l'espace admin
 * apparaît donc au bout d'une minute côté serveur, et de cinq minutes au plus
 * sur un appareil qui vient de charger la liste.
 *
 * Les clés viennent de paramètres déjà validés (série, année, matière) : le
 * nombre d'entrées est borné.
 */
import "server-only";

import { CACHE_ANNALES, memo, prepareJson, sendPrepared, type Prepared } from "./http-cache";

const get = memo<Prepared>(60_000);

export async function annalesResponse(req: Request, key: string, load: () => Promise<unknown>): Promise<Response> {
  return sendPrepared(req, await get(key, async () => prepareJson(await load())), CACHE_ANNALES);
}
