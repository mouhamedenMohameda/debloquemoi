/**
 * GET /api/videos/fichier/<sha256>.mp4|.m4a → un fichier d'étape gardé sur le
 * serveur (stockage « local », avant que R2 soit configuré). Reprise d'un
 * téléchargement coupé par « Range » (206). Le nom est l'empreinte du
 * contenu : il ne change jamais, il se garde sans limite.
 *
 * Avec un stockage objet, les fichiers n'y sont plus : l'appli les lit à
 * l'adresse du compartiment.
 *
 * Avec VIDEOS_ADRESSES_SIGNEES=on : l'adresse doit porter le jeton donné par
 * /api/videos/<id> (?exp=…&sig=…), valable quelques heures.
 */
import { NextResponse } from "next/server";

import { servirPdf } from "@/lib/bibliotheque/servir-pdf";
import { CACHE_PDF_VERSION } from "@/lib/http-cache";
import { adressesSignees, jetonLocalValide, secretJeton } from "@/lib/videos/acces";
import { TYPE_MIME } from "@/lib/videos/sommaire";
import { fichierLocal } from "@/lib/videos/store";

export const runtime = "nodejs";

export async function GET(req: Request, ctx: { params: Promise<{ nom: string }> }) {
  const { nom } = await ctx.params;
  const m = /^([0-9a-f]{64})\.(mp4|m4a)$/.exec(nom);
  if (m && adressesSignees()) {
    const q = new URL(req.url).searchParams;
    if (!jetonLocalValide(nom, q.get("exp"), q.get("sig"), secretJeton())) {
      return NextResponse.json({ error: "Adresse expirée : rouvre la vidéo." }, { status: 403, headers: { "Cache-Control": "private, no-store" } });
    }
  }
  const f = m ? await fichierLocal(m[1], m[2]) : null;
  if (!f) return NextResponse.json({ error: "Fichier introuvable." }, { status: 404 });
  // Vidéos payantes : pas de cache partagé (un relais garderait le fichier sans le jeton).
  const cache = adressesSignees() ? "private, max-age=21600" : CACHE_PDF_VERSION;
  return servirPdf(req, { chemin: f.chemin, octets: f.octets, version: nom.slice(0, 64), nom, type: TYPE_MIME[f.ext] }, cache);
}
