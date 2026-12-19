/**
 * Sujet et corrigé en PDF d'un exercice du bac, à la place de l'énoncé retapé
 * en KaTeX (sans React, testé par lib/annalesPc.test.ts).
 *
 * Le site envoie, avec chaque exercice, `sujets_pdf` et `corriges_pdf` :
 *   - « /api/bac/annales-<pc|svt>/pdf/<fichier> » pour un PDF rangé par BacUp ;
 *   - « https://maurimath.net/… » pour un sujet de maths.
 * Seules ces adresses s'ouvrent. Quand le site ne les envoie pas encore (site
 * pas encore mis à jour), le sujet de maths est retrouvé dans BAC_PAPERS.
 */
import { BAC_PAPERS } from "./bacPapers";
import { isAnnalePdfFile, type PdfMatiere, type PdfNote } from "./annalesPc";

export type PdfLink = { url: string; source: string; note?: PdfNote };

const OWN = /^\/api\/bac\/annales-(pc|svt)\/pdf\/([^/?#]+)$/;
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

/** Sujet de maths (maurimath.net) d'une épreuve, d'après la liste de la Bibliothèque. */
export function mathSujetLocal(filiere: string, annee: number, session: string): PdfLink | null {
  const code = /compl/i.test(session) ? "sc" : "sn";
  const p = BAC_PAPERS.find((x) => x.id === `bac-${filiere.toLowerCase()}-${annee}-${code}`);
  const url = p?.files[0]?.url;
  return url ? { url, source: p!.source } : null;
}
