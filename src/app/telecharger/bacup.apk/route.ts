/**
 * GET /telecharger/bacup.apk → l'appli BacUp pour Android (fichier posé sur le
 * serveur, voir lib/appli-telechargement.ts). Reprise d'un téléchargement
 * coupé par « Range ».
 */
import { NextResponse } from "next/server";

import { apkDisponible } from "@/lib/appli-telechargement";
import { servirPdf } from "@/lib/bibliotheque/servir-pdf";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const apk = await apkDisponible();
  if (!apk) return NextResponse.json({ error: "L'appli Android n'est pas encore disponible ici." }, { status: 404 });
  return servirPdf(
    req,
    {
      chemin: apk.chemin,
      octets: apk.octets,
      // Change à chaque nouvel APK posé : les navigateurs ne gardent pas l'ancien.
      version: `${apk.octets}-${Math.floor(apk.modifie.getTime() / 1000)}`,
      nom: "bacup.apk",
      type: "application/vnd.android.package-archive",
    },
    "public, max-age=300",
  );
}
