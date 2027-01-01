/**
 * GET /api/videos/<id> → une vidéo publiée, étape par étape : pour chaque
 * étape, la vidéo en 360p/480p/720p et la voix à part (null tant qu'aucune
 * voix n'est calée sur cette image), avec poids, sha256 et adresse.
 *
 * Les adresses commencent par « / » : l'appli les préfixe par l'adresse du
 * site, qui vérifie l'accès à chaque fichier (/api/videos/fichier/…).
 *
 * Vidéos payantes (allumées par défaut, lib/videos/acces.ts) : une vidéo qui
 * n'est pas d'essai n'est donnée qu'à un abonné, sur son téléphone lié, dans
 * une appli 1.0.4 ou plus (en-tête X-BacUp-Version). Ses adresses portent un
 * jeton de quelques heures, et rien n'est gardé en cache partagé.
 * Refus : { error, raison } avec raison = connexion | version | abonnement | appareil.
 */
import { NextResponse } from "next/server";

import { etatSessionBacup } from "@/lib/bacup-session";
import { cachedJson } from "@/lib/http-cache";
import { getJwt, getSession } from "@/lib/session";
import { decisionVideo, versionMinimale, videosPayantes } from "@/lib/videos/acces";
import { estGratuite, videoPourEleve } from "@/lib/videos/server";
import { ID_VIDEO } from "@/lib/videos/sommaire";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const CACHE_VIDEO = "public, max-age=60, stale-while-revalidate=86400";
const PRIVE = { "Cache-Control": "private, no-store" };

export async function GET(req: Request, ctx: { params: Promise<{ id: string }> }) {
  const { id } = await ctx.params;
  const gratuite = ID_VIDEO.test(id) ? await estGratuite(id) : null;
  if (gratuite === null) return NextResponse.json({ error: "Vidéo introuvable." }, { status: 404 });

  const payantes = videosPayantes();
  if (payantes && !gratuite) {
    const [sess, tok] = await Promise.all([getSession(), getJwt()]);
    const session = sess && tok ? await etatSessionBacup(tok, sess) : null;
    const d = decisionVideo({
      payantes,
      gratuite,
      connecte: !!sess,
      session,
      version: req.headers.get("x-bacup-version"),
      versionMin: versionMinimale(),
    });
    if (!d.ok) return NextResponse.json({ error: d.message, raison: d.raison }, { status: d.status, headers: PRIVE });
  }

  const v = await videoPourEleve(id);
  if (!v) return NextResponse.json({ error: "Vidéo introuvable." }, { status: 404 });
  // Adresses à durée limitée : jamais dans un cache partagé.
  if (payantes) return NextResponse.json({ ...v, gratuite }, { headers: PRIVE });
  return cachedJson(req, { ...v, gratuite }, CACHE_VIDEO);
}
