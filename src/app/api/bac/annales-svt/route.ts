/**
 * GET /api/bac/annales-svt?filiere=D → annales de SVT en PDF :
 * années → sessions → sujets et corrigés (mention « non officiel » ou
 * « ressaisi » quand il y a lieu), puis les recueils.
 *
 * Gratuit, sans IA, ouvert aux visiteurs, comme la physique-chimie.
 */
import { annalesPdfIndexRoute } from "@/lib/annales-pdf-routes";
import { svtIndexForStudents } from "@/lib/annales-sujets";

export const runtime = "nodejs";

export const GET = annalesPdfIndexRoute("svt", svtIndexForStudents);
