/** Réponses communes aux routes de /api/admin/videos. */
import "server-only";

import { NextResponse } from "next/server";

import type { Resultat } from "@/lib/videos/sommaire";
import { ErreurVideo } from "@/lib/videos/store";

export async function lireJson(req: Request): Promise<Record<string, unknown> | null> {
  try {
    const o = await req.json();
    return o && typeof o === "object" && !Array.isArray(o) ? (o as Record<string, unknown>) : null;
  } catch {
    return null;
  }
}

export const illisible = () => NextResponse.json({ erreurs: ["Demande illisible."] }, { status: 400 });

export function reponse<T>(r: Resultat<T>, status = 200): NextResponse {
  return r.ok
    ? NextResponse.json({ video: r.valeur }, { status, headers: { "Cache-Control": "no-store" } })
    : NextResponse.json({ erreurs: r.erreurs }, { status: 400 });
}

/** Une ErreurVideo devient une réponse lisible par la page admin ; une autre erreur aussi, sans détail interne. */
export function erreur(e: unknown): NextResponse {
  if (e instanceof ErreurVideo) return NextResponse.json({ erreurs: [e.message] }, { status: e.status });
  console.error("[videos] erreur :", e instanceof Error ? e.message : e);
  const msg = e instanceof Error && e.message.startsWith("Stockage") ? e.message : "Erreur du serveur : réessaie.";
  return NextResponse.json({ erreurs: [msg] }, { status: 502 });
}
