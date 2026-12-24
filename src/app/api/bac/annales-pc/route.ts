/**
 * GET /api/bac/annales-pc?filiere=C → annales de physique-chimie en PDF :
 * années → sessions → sujets et corrigés, puis les recueils.
 *
 * Gratuit, sans IA, ouvert aux visiteurs, comme /api/bac/annales (maths).
 */
import { annalesPdfIndexRoute } from "@/lib/annales-pdf-routes";
import { pcIndexForStudents } from "@/lib/annales-sujets";

export const runtime = "nodejs";

export const GET = annalesPdfIndexRoute("pc", pcIndexForStudents);
