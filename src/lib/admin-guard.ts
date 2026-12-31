/**
 * Garde admin commun pour toutes les routes /api/admin/*.
 *
 * Vérifie via auth-api que l'utilisateur connecté est admin. Renvoie
 * la réponse NextResponse 401/403 si non, ou null si OK.
 *
 * Un compte reconnu admin est gardé 2 minutes (lib/admin-cache.ts) : un envoi
 * de vidéos en morceaux ne fait plus une vérification par morceau, qui
 * dépassait la limite d'auth-api (429).
 */
import "server-only";

import { createHash } from "node:crypto";

import { NextResponse } from "next/server";

import { creerMemoireAdmin } from "@/lib/admin-cache";
import { AuthApiError, me } from "@/lib/auth-api";
import { getJwt } from "@/lib/session";

const memoire = creerMemoireAdmin();

export async function requireAdminApi(): Promise<NextResponse | null> {
  const jwt = await getJwt();
  if (!jwt) {
    return NextResponse.json({ error: "Non connecté." }, { status: 401 });
  }
  const cle = createHash("sha256").update(jwt).digest("hex");
  if (memoire.admin(cle)) return null;
  try {
    const r = await me(jwt);
    if (!r.user.is_admin) {
      return NextResponse.json({ error: "Accès admin requis." }, { status: 403 });
    }
    memoire.retenir(cle);
    return null;
  } catch (e) {
    if (e instanceof AuthApiError && e.status === 401) {
      return NextResponse.json({ error: "Session expirée." }, { status: 401 });
    }
    if (e instanceof AuthApiError && e.status === 429) {
      return NextResponse.json(
        { error: "Trop de vérifications d'un coup : attends une minute puis relance ; ce qui est déjà envoyé ne repartira pas." },
        { status: 503 },
      );
    }
    return NextResponse.json({ error: "Erreur de vérification admin." }, { status: 502 });
  }
}
