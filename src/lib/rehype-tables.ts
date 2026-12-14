/**
 * Tableaux lisibles sur un téléphone.
 *
 * Un tableau « une ligne = une fiche » (QCM : N° | Question | Réponse A | B | C)
 * reçoit la classe `stack`, et chaque cellule l'intitulé de sa colonne
 * (`data-label`). Sur un écran étroit, la feuille de style l'affiche alors en
 * cartes empilées : « Question : … », « Réponse A : … ». Les autres tableaux
 * (variations, valeurs, grilles de réponses) gardent leur forme et défilent
 * de côté si besoin. Rien n'est réécrit : seuls des attributs sont ajoutés.
 *
 * La même règle est reprise dans la WebView de l'appli (MathMarkdown.tsx).
 */

type HNode = {
  type: string;
  tagName?: string;
  value?: string;
  properties?: Record<string, unknown>;
  children?: HNode[];
};

export type HeaderCell = { text: string; math: boolean };

/**
 * Tableau « fiches » : au moins 3 colonnes et 2 lignes, première colonne
 * nommée sans formule (pas « $x$ » d'un tableau de variations, pas vide comme
 * un tableau à double entrée), et au moins deux autres colonnes nommées par
 * un mot (pas « 1 | 2 | 3 » d'une grille de réponses).
 */
export function isRecordTable(headers: HeaderCell[], bodyRows: number): boolean {
  if (headers.length < 3 || bodyRows < 2) return false;
  const [first, ...rest] = headers;
  if (first.math || !first.text.trim()) return false;
  const worded = rest.filter((h) => !h.math && /[A-Za-zÀ-ÿ؀-ۿ]{4,}/.test(h.text));
  return worded.length >= 2;
}

function textOf(n: HNode): string {
  if (n.type === "text") return n.value ?? "";
  return (n.children ?? []).map(textOf).join("");
}

function classes(n: HNode): string[] {
  const c = n.properties?.className;
  return Array.isArray(c) ? c.map(String) : typeof c === "string" ? c.split(" ") : [];
}

function hasMath(n: HNode): boolean {
  if (n.type === "element" && classes(n).some((c) => /math|katex/.test(c))) return true;
  return (n.children ?? []).some(hasMath);
}

const els = (n: HNode | undefined, tag: string): HNode[] =>
  (n?.children ?? []).filter((c) => c.type === "element" && c.tagName === tag);

function visit(n: HNode) {
  if (n.type === "element" && n.tagName === "table") {
    const head = els(els(n, "thead")[0], "tr")[0];
    const ths = els(head, "th");
    const rows = els(els(n, "tbody")[0], "tr");
    const headers = ths.map((th) => ({ text: textOf(th).trim(), math: hasMath(th) }));
    if (isRecordTable(headers, rows.length)) {
      n.properties = { ...(n.properties ?? {}), className: [...classes(n), "stack"] };
      for (const tr of rows) {
        els(tr, "td").forEach((td, i) => {
          const h = headers[i];
          if (h && !h.math && h.text) td.properties = { ...(td.properties ?? {}), dataLabel: h.text };
        });
      }
    }
  }
  for (const c of n.children ?? []) visit(c);
}

export default function rehypeTables() {
  return (tree: HNode) => visit(tree);
}
