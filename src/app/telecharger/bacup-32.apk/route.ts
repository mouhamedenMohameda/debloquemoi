/**
 * GET /telecharger/bacup-32.apk → l'appli BacUp pour les anciens téléphones Android (32 bits) (fichier posé sur le
 * serveur, voir lib/appli-telechargement.ts). Reprise d'un téléchargement
 * coupé par « Range ».
 */
import { NextResponse } from "next/server";

import { apkDisponible, cheminApk32 } from "@/lib/appli-telechargement";
import { servirPdf } from "@/lib/bibliotheque/servir-pdf";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const apk = await apkDisponible(cheminApk32());
  if (!apk) return NextResponse.json({ error: "Cette version de l'appli Android n'est pas disponible ici." }, { status: 404 });
  return servirPdf(
    req,
    {
      chemin: apk.chemin,
      octets: apk.octets,
      // Change à chaque nouvel APK posé : les navigateurs ne gardent pas l'ancien.
      version: `${apk.octets}-${Math.floor(apk.modifie.getTime() / 1000)}`,
      nom: "bacup-32.apk",
      type: "application/vnd.android.package-archive",
    },
    "public, max-age=300",
  );
}
