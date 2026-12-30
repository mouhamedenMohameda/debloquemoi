/**
 * Envoie un PDF rangé sur le disque du serveur : en entier (200), rien si
 * l'appareil a déjà cette version (304), ou la partie demandée (206, reprise
 * d'un téléchargement coupé), comme les annales du rag-service.
 */
import "server-only";

import { createReadStream } from "node:fs";
import { Readable } from "node:stream";

import { sameEtag } from "../http-cache";

/** « bytes=100-199 » → [100, 199] ; null : pas de plage utilisable ; "hors" : 416. */
function plage(header: string | null, taille: number): [number, number] | null | "hors" {
  const m = /^bytes=(\d*)-(\d*)$/.exec((header ?? "").trim());
  if (!m || (!m[1] && !m[2])) return null;
  if (!m[1]) {
    const n = Number(m[2]);
    return n === 0 ? "hors" : [Math.max(0, taille - n), taille - 1];
  }
  const debut = Number(m[1]);
  const fin = m[2] ? Math.min(Number(m[2]), taille - 1) : taille - 1;
  if (debut >= taille) return "hors";
  return debut <= fin ? [debut, fin] : null;
}

function flux(chemin: string, start?: number, end?: number): ReadableStream<Uint8Array> {
  return Readable.toWeb(createReadStream(chemin, { start, end })) as ReadableStream<Uint8Array>;
}

export function servirPdf(
  req: Request,
  pdf: { chemin: string; octets: number; version: string; nom: string; type?: string },
  cacheControl: string,
): Response {
  const etag = `"${pdf.version}"`;
  const base: Record<string, string> = {
    ETag: etag,
    "Cache-Control": cacheControl,
    "Accept-Ranges": "bytes",
  };
  if (sameEtag(req.headers.get("if-none-match"), etag)) return new Response(null, { status: 304, headers: base });
  const headers = {
    ...base,
    "Content-Type": pdf.type ?? "application/pdf",
    "Content-Disposition": `inline; filename="${pdf.nom.replace(/[^\w.-]/g, "_")}"`,
    "X-Content-Type-Options": "nosniff",
  };
  const ifRange = req.headers.get("if-range");
  const p = !ifRange || ifRange.trim() === etag ? plage(req.headers.get("range"), pdf.octets) : null;
  if (p === "hors") return new Response(null, { status: 416, headers: { "Content-Range": `bytes */${pdf.octets}` } });
  if (p) {
    const [debut, fin] = p;
    return new Response(flux(pdf.chemin, debut, fin), {
      status: 206,
      headers: { ...headers, "Content-Range": `bytes ${debut}-${fin}/${pdf.octets}`, "Content-Length": String(fin - debut + 1) },
    });
  }
  return new Response(flux(pdf.chemin), { headers: { ...headers, "Content-Length": String(pdf.octets) } });
}
