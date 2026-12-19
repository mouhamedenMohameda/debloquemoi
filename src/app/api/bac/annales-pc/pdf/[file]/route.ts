/**
 * GET /api/bac/annales-pc/pdf/PC_C_2019_sn_sujet.pdf → le PDF, affiché dans
 * le navigateur. Seuls les noms rangés par le rag-service sont acceptés.
 */
import { annalesPdfFileRoute } from "@/lib/annales-pdf-routes";

export const runtime = "nodejs";

export const GET = annalesPdfFileRoute("pc");
