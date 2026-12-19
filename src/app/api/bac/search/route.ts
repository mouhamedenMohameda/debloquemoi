/**
 * POST /api/bac/search — question écrite (« exercice nombres complexes 2019 »)
 * → exercices du bac cités avec leur source. Gratuit, aucune IA.
 *
 * Seuls les exercices validés des chapitres publiés sont cités, sans leur
 * énoncé retapé : le sujet et le corrigé en PDF (lib/annales-sujets.ts). La série du
 * profil sert de filtre par défaut ; « bac C » dans la question la remplace.
 */
import { NextRequest, NextResponse } from "next/server";

import { AuthApiError, me } from "@/lib/auth-api";
import { searchForStudents } from "@/lib/annales-sujets";
import { CatalogError, searchExercises } from "@/lib/catalog";
import { getJwt, getSession } from "@/lib/session";

export const runtime = "nodejs";

function guestFiliere(v: unknown): string | null {
  const f = String(v ?? "").trim().toUpperCase();
  return f === "C" || f === "D" ? f : null;
}

export async function POST(req: NextRequest) {
  // Sans compte : aperçu gratuit (aucune IA), la série vient du corps.
  const jwt = await getJwt();
  const session = await getSession();

  let query = "";
  let bodyFiliere: string | null = null;
  try {
    const body = await req.json();
    query = String(body?.query ?? "").trim();
    bodyFiliere = guestFiliere(body?.filiere);
  } catch {
    return NextResponse.json({ error: "JSON invalide" }, { status: 400 });
  }
  if (query.length < 2) return NextResponse.json({ error: "Écris ce que tu cherches." }, { status: 400 });

  let filiere: string | null = bodyFiliere;
  if (jwt && session) {
    try {
      filiere = (await me(jwt)).user.bac_filiere ?? bodyFiliere;
    } catch (e) {
      if (e instanceof AuthApiError && e.status === 401) {
        return NextResponse.json({ error: "Session expirée." }, { status: 401 });
      }
      return NextResponse.json({ error: "Profil indisponible, réessaie." }, { status: 502 });
    }
  }

  try {
    return NextResponse.json(
      await searchForStudents(
        await searchExercises(filiere, query.slice(0, 500), session ? String(session.user_id) : "guest"),
      ),
    );
  } catch (e) {
    console.error("[bac/search]", e instanceof CatalogError ? `${e.status} ${e.message}` : e);
    return NextResponse.json({ error: "Service indisponible, réessaie dans un instant." }, { status: 502 });
  }
}
