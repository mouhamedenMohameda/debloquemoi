/**
 * POST /api/bac/search — question écrite (« exercice nombres complexes 2019 »)
 * → exercices du bac cités avec leur source. Gratuit, aucune IA.
 *
 * Seuls les exercices validés des chapitres publiés sont cités. La série du
 * profil sert de filtre par défaut ; « bac C » dans la question la remplace.
 */
import { NextRequest, NextResponse } from "next/server";

import { AuthApiError, me } from "@/lib/auth-api";
import { CatalogError, searchExercises } from "@/lib/catalog";
import { getJwt, getSession } from "@/lib/session";

export const runtime = "nodejs";

export async function POST(req: NextRequest) {
  const jwt = await getJwt();
  const session = await getSession();
  if (!jwt || !session) return NextResponse.json({ error: "Connecte-toi pour continuer." }, { status: 401 });

  let query = "";
  try {
    query = String((await req.json())?.query ?? "").trim();
  } catch {
    return NextResponse.json({ error: "JSON invalide" }, { status: 400 });
  }
  if (query.length < 2) return NextResponse.json({ error: "Écris ce que tu cherches." }, { status: 400 });

  let filiere: string | null = null;
  try {
    filiere = (await me(jwt)).user.bac_filiere ?? null;
  } catch (e) {
    if (e instanceof AuthApiError && e.status === 401) {
      return NextResponse.json({ error: "Session expirée." }, { status: 401 });
    }
    return NextResponse.json({ error: "Profil indisponible, réessaie." }, { status: 502 });
  }

  try {
    return NextResponse.json(await searchExercises(filiere, query.slice(0, 500), String(session.user_id)));
  } catch (e) {
    console.error("[bac/search]", e instanceof CatalogError ? `${e.status} ${e.message}` : e);
    return NextResponse.json({ error: "Service indisponible, réessaie dans un instant." }, { status: 502 });
  }
}
