/**
 * GET /api/bac/annales-pc?filiere=C → annales de physique-chimie en PDF :
 * années → sessions → sujets et corrigés, puis les recueils.
 *
 * Gratuit, sans IA, ouvert aux visiteurs, comme /api/bac/annales (maths).
 */
import { NextRequest, NextResponse } from "next/server";

import { browseAnnalesPc, CatalogError } from "@/lib/catalog";

export const runtime = "nodejs";

export async function GET(req: NextRequest) {
  const filiere = (req.nextUrl.searchParams.get("filiere") ?? "").trim().toUpperCase();
  if (filiere !== "C" && filiere !== "D") {
    return NextResponse.json({ error: "Choisis ta série (C ou D)." }, { status: 400 });
  }
  try {
    return NextResponse.json(await browseAnnalesPc(filiere));
  } catch (e) {
    console.error("[bac/annales-pc]", e instanceof CatalogError ? `${e.status} ${e.message}` : e);
    return NextResponse.json({ error: "Service indisponible, réessaie dans un instant." }, { status: 502 });
  }
}
