/**
 * Sujet et corrigé en PDF d'un exercice du bac, à la place de l'énoncé retapé
 * en KaTeX (sans React, testé par lib/annalesPc.test.ts).
 *
 * Le site envoie, avec chaque exercice, `sujets_pdf` et `corriges_pdf` :
 *   - « /api/bac/annales-<maths|pc|svt>/pdf/<fichier> » pour un PDF rangé par BacUp ;
 *   - « https://maurimath.net/… » pour un sujet de maths.
 * Seules ces adresses s'ouvrent. Quand le site ne les envoie pas encore (site
 * pas encore mis à jour), le sujet de maths est retrouvé dans BAC_PAPERS.
 */
import { BAC_PAPERS } from "./bacPapers";
import { isAnnalePdfFile, type AnnalesPcIndex, type PcSession, type PdfMatiere, type PdfNote } from "./annalesPc";

export type PdfLink = { url: string; source: string; note?: PdfNote };

const OWN = /^\/api\/bac\/annales-(maths|pc|svt)\/pdf\/([^/?#]+)$/;
const MAURIMATH = /^https:\/\/maurimath\.net\/documents\/sbac\/[^/?#]+\.pdf$/i;

/** Adresse complète à ouvrir, ou null pour une adresse inattendue. */
export function pdfLinkUrl(apiBase: string, url: unknown): string | null {
  if (typeof url !== "string") return null;
  const m = OWN.exec(url);
  if (m) {
    let file: string;
    try {
      file = decodeURIComponent(m[2]);
    } catch {
      return null;
    }
    if (!isAnnalePdfFile(m[1] as PdfMatiere, file)) return null;
    return `${apiBase.replace(/\/+$/, "")}${url}`;
  }
  return MAURIMATH.test(url) ? url : null;
}

/** Les liens bien formés d'une liste reçue du site. */
export function pdfLinks(list: unknown): PdfLink[] {
  if (!Array.isArray(list)) return [];
  return list.filter(
    (l): l is PdfLink => !!l && typeof l === "object" && typeof (l as PdfLink).url === "string" && typeof (l as PdfLink).source === "string",
  );
}

/** Index de maths de secours (site pas encore à jour) : les sujets maurimath.net de la Bibliothèque. */
export function localMathsIndex(filiere: string): AnnalesPcIndex {
  const years: AnnalesPcIndex["years"] = [];
  for (const p of BAC_PAPERS) {
    if (p.series !== filiere.toUpperCase() || !p.files[0]?.url) continue;
    const session: PcSession = p.id.endsWith("-sc") ? "complementaire" : "normale";
    let y = years.find((x) => x.annee === p.year);
    if (!y) {
      y = { annee: p.year, sessions: [] };
      years.push(y);
    }
    if (!y.sessions.some((s) => s.session === session)) {
      y.sessions.push({ session, sujets: [{ file: "", bytes: 0, url: p.files[0].url, source: p.source }], corriges: [] });
    }
  }
  years.sort((a, b) => b.annee - a.annee);
  for (const y of years) y.sessions.sort((a, b) => (a.session === b.session ? 0 : a.session === "normale" ? -1 : 1));
  return { years, recueils: [] };
}

/** Sujet de maths (maurimath.net) d'une épreuve, d'après la liste de la Bibliothèque. */
export function mathSujetLocal(filiere: string, annee: number, session: string): PdfLink | null {
  const code = /compl/i.test(session) ? "sc" : "sn";
  const p = BAC_PAPERS.find((x) => x.id === `bac-${filiere.toLowerCase()}-${annee}-${code}`);
  const url = p?.files[0]?.url;
  return url ? { url, source: p!.source } : null;
}

// ── Corrigé BacUp : les corrections rédigées d'une session, sans énoncé ─────

export type SessionRow = { exercice_numero: string | number; available?: boolean; correction?: string | null };

/** Les corrections rédigées d'une session (exercices vérifiés seulement), dans l'ordre du sujet. */
export function sessionCorrections(rows: SessionRow[] | null | undefined): { numero: string; correction: string }[] {
  return (rows ?? [])
    .filter((r) => r.available !== false && typeof r.correction === "string" && r.correction.trim() !== "")
    .map((r) => ({ numero: String(r.exercice_numero), correction: r.correction as string }));
}

/** Une seule page : « Exercice 1 », sa correction, puis l'exercice suivant. */
export function correctionsMarkdown(list: { numero: string; correction: string }[], ar = false): string {
  return list.map((c) => `### ${ar ? "التمرين" : "Exercice"} ${c.numero}\n\n${c.correction.trim()}`).join("\n\n---\n\n");
}
