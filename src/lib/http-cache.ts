/**
 * Réponses économes en données pour l'élève (site et appli).
 *
 *  - compressées : Next.js ne compresse pas les réponses JSON des routes /api,
 *    et nginx ne le fait que pour le HTML ;
 *  - avec un ETag : l'appareil qui a déjà cette version reçoit « 304 », sans
 *    corps ;
 *  - avec une durée de garde (Cache-Control) : pendant ce temps, l'appareil
 *    n'appelle même pas le serveur.
 *
 * Sans dépendance à Next : testé par `node --test src/lib/http-cache.test.ts`.
 */
import { createHash } from "node:crypto";
import { promisify } from "node:util";
import { gzip } from "node:zlib";

const gzipAsync = promisify(gzip);

/** Annales (publiques) : 5 minutes sans appel, puis affichage immédiat de la
 *  copie pendant que le navigateur vérifie s'il y a du nouveau. */
export const CACHE_ANNALES = "public, max-age=300, stale-while-revalidate=604800";
/** Données d'un compte : gardées sur l'appareil, toujours vérifiées avant usage. */
export const CACHE_COMPTE = "private, no-cache";
/** PDF demandé avec sa version (« ?v= ») : l'adresse change avec le fichier. */
export const CACHE_PDF_VERSION = "public, max-age=31536000, immutable";
/** PDF sans version (appli, liens partagés) : une semaine, puis vérifié. */
export const CACHE_PDF = "public, max-age=604800, stale-while-revalidate=2592000";

/** Corps prêt à envoyer : texte, version compressée et ETag. */
export type Prepared = { text: string; gz: Buffer | null; etag: string };

/** En dessous, la compression ne fait rien gagner. */
const MIN_GZIP = 1000;

export async function prepareJson(data: unknown): Promise<Prepared> {
  const text = JSON.stringify(data);
  // « W/ » : même contenu, compressé ou non.
  const etag = `W/"${createHash("sha256").update(text).digest("base64url").slice(0, 22)}"`;
  return { text, gz: text.length >= MIN_GZIP ? await gzipAsync(text) : null, etag };
}

const bare = (etag: string) => etag.trim().replace(/^W\//, "");

/** L'appareil a-t-il déjà cette version ? */
export function sameEtag(ifNoneMatch: string | null, etag: string): boolean {
  if (!ifNoneMatch) return false;
  return ifNoneMatch.split(",").some((t) => t.trim() === "*" || bare(t) === bare(etag));
}

function acceptsGzip(req: Request): boolean {
  return (req.headers.get("accept-encoding") ?? "")
    .split(",")
    .some((e) => /^\s*gzip\s*(;\s*q=(?!0(\.0*)?\s*$).*)?$/i.test(e));
}

/** La réponse JSON : 304 si l'appareil l'a déjà, sinon le corps compressé. */
export function sendPrepared(req: Request, p: Prepared, cacheControl: string): Response {
  const headers: Record<string, string> = { ETag: p.etag, "Cache-Control": cacheControl, Vary: "Accept-Encoding" };
  if (sameEtag(req.headers.get("if-none-match"), p.etag)) return new Response(null, { status: 304, headers });
  headers["Content-Type"] = "application/json";
  if (p.gz && acceptsGzip(req)) {
    headers["Content-Encoding"] = "gzip";
    headers["Content-Length"] = String(p.gz.byteLength);
    return new Response(new Uint8Array(p.gz), { headers });
  }
  return new Response(p.text, { headers });
}

export async function cachedJson(req: Request, data: unknown, cacheControl: string): Promise<Response> {
  return sendPrepared(req, await prepareJson(data), cacheControl);
}

/**
 * Garde en mémoire du serveur le résultat de `load`, par clé.
 *  - des demandes simultanées partagent le même appel ;
 *  - après `ttlMs`, on recharge ; si le service ne répond pas, la dernière
 *    réponse connue est resservie plutôt qu'une erreur, puis on réessaie
 *    après `retryMs`.
 */
export function memo<T>(ttlMs: number, now: () => number = Date.now, retryMs = 5_000) {
  const values = new Map<string, { until: number; value: T }>();
  const running = new Map<string, Promise<T>>();
  return (key: string, load: () => Promise<T>): Promise<T> => {
    const hit = values.get(key);
    if (hit && now() < hit.until) return Promise.resolve(hit.value);
    const current = running.get(key);
    if (current) return current;
    const p = (async () => {
      try {
        const value = await load();
        values.set(key, { until: now() + ttlMs, value });
        return value;
      } catch (e) {
        if (!hit) throw e;
        console.error(`[http-cache] ${key} : dernière réponse connue resservie`, e instanceof Error ? e.message : e);
        hit.until = now() + retryMs;
        return hit.value;
      } finally {
        running.delete(key);
      }
    })();
    running.set(key, p);
    return p;
  };
}
