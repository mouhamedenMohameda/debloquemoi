/** Lecture des demandes et forme des réponses, communes aux routes de /api/admin/bibliotheque. */
import "server-only";

import { NextResponse } from "next/server";

import type { Resultat } from "@/lib/bibliotheque/ajouts";
import type { Demande, NomsOrigine } from "@/lib/bibliotheque/ajouts-actions";

const EMPLACEMENTS = ["fichier", "sujet", "corrige"] as const;

/** { meta, etat, fichiers: { sujet: "<id>" | null }, noms: { sujet: "original.pdf" } } */
export async function lireDemande(req: Request): Promise<{ demande: Demande; noms: NomsOrigine } | null> {
  let corps: unknown;
  try {
    corps = await req.json();
  } catch {
    return null;
  }
  if (!corps || typeof corps !== "object") return null;
  const o = corps as Record<string, unknown>;
  const fichiers: Demande["fichiers"] = {};
  const noms: NomsOrigine = {};
  const f = (o.fichiers ?? {}) as Record<string, unknown>;
  const n = (o.noms ?? {}) as Record<string, unknown>;
  for (const k of EMPLACEMENTS) {
    if (f[k] === null) fichiers[k] = null;
    else if (typeof f[k] === "string") fichiers[k] = f[k] as string;
    if (typeof n[k] === "string") noms[k] = (n[k] as string).replace(/[\u0000-\u001f/\\]/g, "").slice(0, 120);
  }
  return { demande: { meta: o.meta, etat: o.etat, fichiers }, noms };
}

export function reponse<T>(r: Resultat<T>, status = 200): NextResponse {
  return r.ok
    ? NextResponse.json({ entree: r.valeur }, { status, headers: { "Cache-Control": "no-store" } })
    : NextResponse.json({ erreurs: r.erreurs }, { status: 400 });
}
