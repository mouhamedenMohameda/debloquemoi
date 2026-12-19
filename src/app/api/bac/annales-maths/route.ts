/**
 * GET /api/bac/annales-maths?filiere=C → annales de maths en PDF : années →
 * sessions → sujets et corrigés, puis recueils. L'archive rangée par BacUp
 * d'abord ; une session dont elle n'a pas le sujet reçoit le lien maurimath.net.
 *
 * Gratuit, sans IA, ouvert aux visiteurs, comme la physique-chimie et la SVT.
 */
import { annalesPdfIndexRoute } from "@/lib/annales-pdf-routes";
import { mathsIndexForStudents } from "@/lib/annales-sujets";

export const runtime = "nodejs";

export const GET = annalesPdfIndexRoute("maths", mathsIndexForStudents);
