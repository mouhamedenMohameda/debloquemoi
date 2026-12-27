/**
 * GET /api/admin/bibliotheque/fichier/<id> → n'importe quel PDF envoyé, brouillon
 * compris, pour le relire avant de publier. Réservé aux comptes admin.
 */
import { NextResponse } from "next/server";

import { requireAdminApi } from "@/lib/admin-guard";
import { statPdf } from "@/lib/bibliotheque/ajouts-store";
import { servirPdf } from "@/lib/bibliotheque/servir-pdf";

export const runtime = "nodejs";

export async function GET(req: Request, ctx: { params: Promise<{ id: string }> }) {
  const guard = await requireAdminApi();
  if (guard) return guard;
  const { id } = await ctx.params;
  const st = await statPdf(id);
  if (!st) return NextResponse.json({ error: "PDF introuvable." }, { status: 404 });
  return servirPdf(req, { ...st, version: id, nom: `${id}.pdf` }, "private, no-store");
}
