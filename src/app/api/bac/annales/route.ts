/**
 * GET /api/bac/annales?filiere=C            → années de la série (maths)
 * GET /api/bac/annales?filiere=C&annee=2019 → exercices de l'année, par session
 *
 * Parcourir les annales : gratuit, aucune IA, ouvert aux visiteurs. Seuls les
 * exercices validés des chapitres publiés ont leur correction ; les autres sont
 * listés comme « en cours de vérification ». L'énoncé retapé n'est plus envoyé :
 * chaque session porte le sujet en PDF (sujets_pdf, lib/annales-sujets.ts).
 */
import { NextRequest, NextResponse } from "next/server";

import { annalesResponse } from "@/lib/annales-reponses";
import { yearForStudents } from "@/lib/annales-sujets";
import { browseAnnales, CatalogError } from "@/lib/catalog";

export const runtime = "nodejs";

export async function GET(req: NextRequest) {
  const sp = req.nextUrl.searchParams;
  const filiere = (sp.get("filiere") ?? "").trim().toUpperCase();
  if (filiere !== "C" && filiere !== "D") {
    return NextResponse.json({ error: "Choisis ta série (C ou D)." }, { status: 400 });
  }
  const raw = sp.get("annee");
  let annee: number | undefined;
  if (raw !== null) {
    annee = Number(raw);
    if (!Number.isInteger(annee) || annee < 1990 || annee > 2100) {
      return NextResponse.json({ error: "Année invalide." }, { status: 400 });
    }
  }
  try {
    return await annalesResponse(req, `annales-${filiere}-${annee ?? "index"}`, async () =>
      annee === undefined ? browseAnnales(filiere) : yearForStudents(await browseAnnales(filiere, annee)),
    );
  } catch (e) {
    console.error("[bac/annales]", e instanceof CatalogError ? `${e.status} ${e.message}` : e);
    return NextResponse.json({ error: "Service indisponible, réessaie dans un instant." }, { status: 502 });
  }
}
