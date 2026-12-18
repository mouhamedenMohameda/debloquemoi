// Réparations sans IA des formules où le modèle met des maths dans \text{…}.
//
// Le modèle écrit souvent une phrase de conclusion encadrée :
//   $$\boxed{\text{Au point E_{2}, le milieu contient \ce{BH^{+}} …}}$$
// KaTeX refuse `_`, `^` et \ce dans \text : la formule était montrée en code
// brut. On sort les morceaux de maths du \text, et une phrase encadrée devient
// une phrase en gras (une boîte KaTeX ne revient pas à la ligne sur un téléphone).

/** Indice de l'accolade fermante qui répond à `s[open] === "{"`, -1 sinon. */
export function closingBrace(s: string, open: number): number {
  let depth = 0;
  for (let i = open; i < s.length; i++) {
    const c = s[i];
    if (c === "\\") {
      i++;
      continue;
    }
    if (c === "{") depth++;
    else if (c === "}" && --depth === 0) return i;
  }
  return -1;
}

// Commandes qui restent du texte (pas des maths) à l'intérieur de \text{…}.
const CMD_TEXT = new Set(["text", "textbf", "textit", "mathrm", "emph", "quad", "qquad", "ldots", "dots"]);

/**
 * Morceaux de maths dans le corps d'un \text : \ce{…}/\pu{…}, un symbole avec
 * indice ou exposant (E_{2}, H_3O^+, 10^{-3}), ou une commande mathématique.
 */
function mathPieces(body: string): { start: number; end: number }[] {
  const out: { start: number; end: number }[] = [];
  let i = 0;
  while (i < body.length) {
    const rest = body.slice(i);
    const ce = /^\\(ce|pu)\s*\{/.exec(rest);
    if (ce) {
      const close = closingBrace(body, i + ce[0].length - 1);
      if (close > 0) {
        out.push({ start: i, end: close + 1 });
        i = close + 1;
        continue;
      }
    }
    const sym = /^[A-Za-z0-9()]*[A-Za-z0-9)](?:\s*[_^]\s*(?:\{[^{}]*\}|[A-Za-z0-9+\-]))+/.exec(rest);
    if (sym && (i === 0 || !/[A-Za-z0-9]/.test(body[i - 1]))) {
      out.push({ start: i, end: i + sym[0].length });
      i += sym[0].length;
      continue;
    }
    const cmd = /^\\([A-Za-z]+)/.exec(rest);
    if (cmd && !CMD_TEXT.has(cmd[1])) {
      let end = i + cmd[0].length;
      while (body[end] === "{") {
        const c = closingBrace(body, end);
        if (c < 0) break;
        end = c + 1;
      }
      out.push({ start: i, end });
      i = end;
      continue;
    }
    i++;
  }
  return out;
}

/** `\text{a E_{2} b}` → `\text{a }{E_{2}}\text{ b}` dans toute la formule. */
export function splitTextMath(tex: string): string {
  let out = "";
  let i = 0;
  const re = /\\text\s*\{/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(tex))) {
    const open = m.index + m[0].length - 1;
    const close = closingBrace(tex, open);
    if (close < 0) break;
    const body = tex.slice(open + 1, close);
    const pieces = mathPieces(body);
    out += tex.slice(i, m.index);
    if (!pieces.length) {
      out += tex.slice(m.index, close + 1);
    } else {
      let k = 0;
      for (const p of pieces) {
        if (p.start > k) out += `\\text{${body.slice(k, p.start)}}`;
        out += `{${body.slice(p.start, p.end)}}`;
        k = p.end;
      }
      if (k < body.length) out += `\\text{${body.slice(k)}}`;
    }
    i = close + 1;
    re.lastIndex = i;
  }
  return out + tex.slice(i);
}

/**
 * `\boxed{\text{phrase …}}` seul dans la formule → la phrase en Markdown gras,
 * avec ses morceaux de maths entre `$…$`. `null` si la formule n'est pas ça.
 */
export function boxedSentence(tex: string): string | null {
  const m = /^\s*\\boxed\s*\{\s*\\text\s*\{/.exec(tex);
  if (!m) return null;
  const open = m[0].length - 1;
  const close = closingBrace(tex, open);
  if (close < 0) return null;
  if (tex.slice(close + 1).trim() !== "}") return null;
  const body = tex.slice(open + 1, close);
  const words = body.replace(/\\[A-Za-z]+|[{}_^$]/g, " ").trim().split(/\s+/).filter(Boolean);
  if (words.length < 5) return null;
  let s = "";
  let k = 0;
  for (const p of mathPieces(body)) {
    s += body.slice(k, p.start) + `$${body.slice(p.start, p.end)}$`;
    k = p.end;
  }
  s += body.slice(k);
  return `**${s.trim()}**`;
}

const WORDS: Record<string, string> = {
  times: "×", cdot: "·", approx: "≈", leq: "≤", le: "≤", geq: "≥", ge: "≥", neq: "≠", ne: "≠",
  to: "→", rightarrow: "→", Rightarrow: "⇒", infty: "∞", pi: "π", alpha: "α", beta: "β",
  lambda: "λ", Delta: "Δ", omega: "ω", sqrt: "√", quad: " ", qquad: " ",
};

/** Lecture en texte simple d'une formule irréparable (dernier filet, jamais du code brut). */
export function readableTex(tex: string): string {
  let s = tex;
  for (let n = 0; n < 6; n++) {
    const before = s;
    s = s.replace(/\\(?:boxed|text|textbf|mathrm|ce|pu|mathbf|operatorname)\s*\{([^{}]*)\}/g, "$1");
    s = s.replace(/\\d?frac\s*\{([^{}]*)\}\s*\{([^{}]*)\}/g, "($1)/($2)");
    s = s.replace(/_\{([^{}]*)\}/g, "$1").replace(/\^\{([^{}]*)\}/g, "^$1");
    if (s === before) break;
  }
  s = s.replace(/\\([A-Za-z]+)/g, (_, w: string) => WORDS[w] ?? "");
  return s.replace(/[{}]/g, "").replace(/\\[,;:! ]/g, " ").replace(/_/g, "").replace(/\s+/g, " ").trim();
}
