/**
 * GET /api/videos/fichier/<sha256>.mp4|.m4a → un fichier d'étape. Toutes les
 * adresses de fichiers données à l'appli passent par ici, pour que le site
 * vérifie l'accès (une adresse publique du stockage se lirait sans contrôle) :
 *   - fichier d'une vidéo d'essai : ouvert à tous ;
 *   - sinon : l'adresse doit porter le jeton donné par /api/videos/<id> à un
 *     abonné (?exp=…&sig=…), valable quelques heures.
 * Fichier rangé dans le stockage objet : renvoi (302) vers son adresse signée
 * du stockage. Fichier gardé sur le serveur : servi ici, avec reprise d'un
 * téléchargement coupé par « Range » (206).
 */
import { NextResponse } from "next/server";

import { servirPdf } from "@/lib/bibliotheque/servir-pdf";
import { jetonLocalValide, secretJeton } from "@/lib/videos/acces";
import { adresseDansStockage, fichierOuvertATous } from "@/lib/videos/server";
import { TYPE_MIME } from "@/lib/videos/sommaire";
import { fichierLocal } from "@/lib/videos/store";

export const runtime = "nodejs";

const PRIVE = { "Cache-Control": "private, no-store" };

export async function GET(req: Request, ctx: { params: Promise<{ nom: string }> }) {
  const { nom } = await ctx.params;
  const m = /^([0-9a-f]{64})\.(mp4|m4a)$/.exec(nom);
  if (!m) return NextResponse.json({ error: "Fichier introuvable." }, { status: 404 });
  const [, sha, ext] = m;
  const q = new URL(req.url).searchParams;
  const avecJeton = q.has("sig") && jetonLocalValide(nom, q.get("exp"), q.get("sig"), secretJeton());
  const ouvert = avecJeton || (await fichierOuvertATous(sha));
  if (!ouvert) {
    return NextResponse.json(
      { error: q.has("sig") ? "Adresse expirée : rouvre la vidéo." : "Vidéo réservée aux abonnés.", raison: "abonnement" },
      { status: 403, headers: PRIVE },
    );
  }

  const ailleurs = await adresseDansStockage(sha, ext);
  if (ailleurs) return NextResponse.redirect(ailleurs, { status: 302, headers: PRIVE });

  const f = await fichierLocal(sha, ext);
  if (!f) return NextResponse.json({ error: "Fichier introuvable." }, { status: 404 });
  // Fichier payant : pas de cache partagé (un relais le garderait sans le jeton).
  const cache = avecJeton ? "private, max-age=21600" : "public, max-age=3600";
  return servirPdf(req, { chemin: f.chemin, octets: f.octets, version: nom.slice(0, 64), nom, type: TYPE_MIME[f.ext] }, cache);
}
