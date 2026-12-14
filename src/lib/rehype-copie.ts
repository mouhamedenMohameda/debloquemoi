/**
 * Mise en page « copie » : repère les numéros de question qui ouvrent un
 * paragraphe (« **1)** », « **2°** », « **a)** ») et leur donne une classe,
 * pour que la feuille de style les place en marge comme sur une copie.
 *
 * Convention des corrigés : un paragraphe par question, ouvert par son
 * numéro en gras. Rien n'est réécrit : seules des classes sont ajoutées,
 * donc le texte et les formules restent exactement ceux de la source.
 */

type HNode = {
  type: string;
  tagName?: string;
  value?: string;
  properties?: Record<string, unknown>;
  children?: HNode[];
};

/** « 1) », « 12) », « 2° », « 3. », « 1. a) » → niveau 1 ; « a) », « b- » → niveau 2. */
export function labelLevel(label: string): 1 | 2 | 0 {
  const t = label.trim();
  if (/^\d{1,2}\s*[)°.]$/.test(t)) return 1;
  if (/^\d{1,2}\s*[)°.]?\s*[a-h]\s*[)\-]$/.test(t)) return 1;
  if (/^[a-h]\s*[)\-]$/.test(t)) return 2;
  return 0;
}

function textOf(n: HNode): string {
  if (n.type === "text") return n.value ?? "";
  return (n.children ?? []).map(textOf).join("");
}

function addClass(n: HNode, cls: string) {
  n.properties = n.properties ?? {};
  const cur = n.properties.className;
  const list = Array.isArray(cur) ? cur.map(String) : typeof cur === "string" ? cur.split(" ") : [];
  if (!list.includes(cls)) list.push(cls);
  n.properties.className = list;
}

function visit(n: HNode) {
  if (n.type === "element" && n.tagName === "p") {
    const first = (n.children ?? []).find(
      (c) => !(c.type === "text" && !(c.value ?? "").trim()),
    );
    if (first && first.type === "element" && first.tagName === "strong") {
      const level = labelLevel(textOf(first));
      if (level) {
        addClass(n, `q${level}`);
        addClass(first, "q-label");
      }
    }
  }
  for (const c of n.children ?? []) visit(c);
}

export default function rehypeCopie() {
  return (tree: HNode) => visit(tree);
}
