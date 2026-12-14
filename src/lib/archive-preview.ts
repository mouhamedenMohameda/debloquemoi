/**
 * Aperçu lisible d'un exercice pour la liste de l'archive.
 *
 * L'énoncé est stocké en Markdown + LaTeX ("$25x - 49y = 5$", "u_{n+1}",
 * "\mathbb{R}"…). Dans une liste on n'affiche qu'un extrait de deux lignes :
 * le rendu KaTeX y serait coupé au milieu d'une formule, et le texte brut est
 * illisible. On convertit donc le LaTeX courant en texte Unicode
 * (25x − 49y = 5, uₙ₊₁, ℝ), puis on coupe proprement sur un mot.
 *
 * Fichier identique sur le site (src/lib/archive-preview.ts) et dans l'appli
 * (lib/archivePreview.ts) : pas de dépendance, pas de DOM.
 */

const SUB: Record<string, string> = {
  "0": "₀", "1": "₁", "2": "₂", "3": "₃", "4": "₄", "5": "₅", "6": "₆", "7": "₇", "8": "₈", "9": "₉",
  "+": "₊", "-": "₋", "−": "₋", "=": "₌", "(": "₍", ")": "₎",
  a: "ₐ", e: "ₑ", h: "ₕ", i: "ᵢ", j: "ⱼ", k: "ₖ", l: "ₗ", m: "ₘ", n: "ₙ", o: "ₒ", p: "ₚ",
  r: "ᵣ", s: "ₛ", t: "ₜ", u: "ᵤ", v: "ᵥ", x: "ₓ",
};

const SUP: Record<string, string> = {
  "0": "⁰", "1": "¹", "2": "²", "3": "³", "4": "⁴", "5": "⁵", "6": "⁶", "7": "⁷", "8": "⁸", "9": "⁹",
  "+": "⁺", "-": "⁻", "−": "⁻", "=": "⁼", "(": "⁽", ")": "⁾",
  a: "ᵃ", b: "ᵇ", c: "ᶜ", d: "ᵈ", e: "ᵉ", f: "ᶠ", g: "ᵍ", h: "ʰ", i: "ⁱ", j: "ʲ", k: "ᵏ", l: "ˡ",
  m: "ᵐ", n: "ⁿ", o: "ᵒ", p: "ᵖ", r: "ʳ", s: "ˢ", t: "ᵗ", u: "ᵘ", v: "ᵛ", w: "ʷ", x: "ˣ", y: "ʸ", z: "ᶻ",
};

const SYMBOLS: Record<string, string> = {
  times: "×", cdot: "·", div: "÷", pm: "±", mp: "∓",
  leq: "≤", le: "≤", geq: "≥", ge: "≥", neq: "≠", ne: "≠", approx: "≈", equiv: "≡", sim: "∼",
  infty: "∞", to: "→", rightarrow: "→", longrightarrow: "→", mapsto: "↦", Rightarrow: "⇒",
  implies: "⇒", Leftrightarrow: "⇔", iff: "⇔", leftarrow: "←",
  in: "∈", notin: "∉", subset: "⊂", subseteq: "⊆", cup: "∪", cap: "∩", emptyset: "∅", varnothing: "∅",
  forall: "∀", exists: "∃", neg: "¬", land: "∧", lor: "∨", wedge: "∧", vee: "∨",
  sum: "Σ", prod: "Π", int: "∫", partial: "∂", nabla: "∇", circ: "∘", degree: "°",
  perp: "⊥", parallel: "∥", angle: "∠", ldots: "…", cdots: "⋯", dots: "…", prime: "′",
  alpha: "α", beta: "β", gamma: "γ", delta: "δ", epsilon: "ε", varepsilon: "ε", zeta: "ζ", eta: "η",
  theta: "θ", vartheta: "θ", iota: "ι", kappa: "κ", lambda: "λ", mu: "μ", nu: "ν", xi: "ξ", pi: "π",
  rho: "ρ", sigma: "σ", tau: "τ", phi: "φ", varphi: "φ", chi: "χ", psi: "ψ", omega: "ω",
  Gamma: "Γ", Delta: "Δ", Theta: "Θ", Lambda: "Λ", Xi: "Ξ", Pi: "Π", Sigma: "Σ", Phi: "Φ", Psi: "Ψ", Omega: "Ω",
  R: "ℝ", N: "ℕ", Z: "ℤ", Q: "ℚ", C: "ℂ",
  quad: " ", qquad: " ", ",": " ", ";": " ", ":": " ", "!": "", " ": " ",
  "{": "{", "}": "}", "%": "%", "&": "&", "#": "#", _: "_", "$": "$",
};

/** Fonctions et opérateurs écrits en toutes lettres (\ln → ln). */
const NAMED = new Set([
  "ln", "log", "exp", "sin", "cos", "tan", "cot", "arctan", "arcsin", "arccos", "sinh", "cosh", "tanh",
  "lim", "max", "min", "sup", "inf", "det", "dim", "ker", "deg", "gcd", "pgcd", "ppcm", "Im", "Re", "arg",
]);

/** Commandes dont on garde simplement le contenu (\text{si} → si). */
const KEEP_CONTENT = new Set([
  "text", "textrm", "textbf", "textit", "mathrm", "mathbf", "mathit", "mathsf", "mathcal", "operatorname",
  "boldsymbol", "bm", "displaystyle", "textstyle", "left", "right", "big", "Big", "bigg", "Bigg",
  "underline", "overline", "widehat", "hat", "tilde", "bar", "boxed",
]);

const BLACKBOARD: Record<string, string> = { R: "ℝ", N: "ℕ", Z: "ℤ", Q: "ℚ", C: "ℂ", K: "𝕂", P: "ℙ" };

/** Lit un argument {…} (ou un seul caractère) à partir de i. */
function readArg(s: string, i: number): { arg: string; end: number } {
  while (s[i] === " ") i++;
  if (s[i] === "{") {
    let depth = 1;
    let j = i + 1;
    while (j < s.length && depth > 0) {
      if (s[j] === "\\") { j += 2; continue; }
      if (s[j] === "{") depth++;
      else if (s[j] === "}") depth--;
      j++;
    }
    return { arg: s.slice(i + 1, j - 1), end: j };
  }
  if (s[i] === "\\") {
    const m = /^\\([A-Za-z]+|.)/.exec(s.slice(i));
    if (m) return { arg: m[0], end: i + m[0].length };
  }
  return { arg: s[i] ?? "", end: i + 1 };
}

function script(text: string, map: Record<string, string>, mark: string): string {
  const t = text.trim();
  if (t === "") return "";
  if (t === "∘" || t === "°") return mark === "^" ? "°" : t;
  if ([...t].every((c) => c in map)) return [...t].map((c) => map[c]).join("");
  // Pas d'équivalent Unicode pour tout : on garde une écriture lisible.
  return t.length === 1 ? `${mark}${t}` : `${mark}(${t})`;
}

/** Parenthèses autour d'un numérateur/dénominateur composé. */
function wrap(t: string): string {
  const s = t.trim();
  // Un nombre, ou une lettre avec ses indices/exposants : pas de parenthèses.
  return /^[\p{N}.,]+$/u.test(s) || /^\p{L}[^\s+\-−*/=()]*$/u.test(s) || /^\([^()]*\)$/.test(s) ? s : `(${s})`;
}

/** Convertit une expression LaTeX (sans délimiteurs) en texte Unicode. */
export function latexToText(src: string, math = true): string {
  let out = "";
  let i = 0;
  const s = src;
  while (i < s.length) {
    const c = s[i];
    if (c === "\\") {
      const m = /^\\([A-Za-z]+|.)/.exec(s.slice(i));
      if (!m) { i++; continue; }
      const name = m[1];
      i += m[0].length;
      if (name === "frac" || name === "dfrac" || name === "tfrac") {
        const a = readArg(s, i);
        const b = readArg(s, a.end);
        i = b.end;
        out += `${wrap(latexToText(a.arg))}/${wrap(latexToText(b.arg))}`;
      } else if (name === "sqrt") {
        let index = "";
        if (s[i] === "[") {
          const close = s.indexOf("]", i);
          if (close > i) { index = s.slice(i + 1, close); i = close + 1; }
        }
        const a = readArg(s, i);
        i = a.end;
        const inner = latexToText(a.arg).trim();
        const root = index === "3" ? "∛" : index === "4" ? "∜" : index ? `${script(index, SUP, "^")}√` : "√";
        out += /^[\p{L}\p{N}]+$/u.test(inner) ? `${root}${inner}` : `${root}(${inner})`;
      } else if (name === "mathbb") {
        const a = readArg(s, i);
        i = a.end;
        const t = a.arg.trim();
        out += BLACKBOARD[t] ?? t;
      } else if (name === "overrightarrow" || name === "vec") {
        const a = readArg(s, i);
        i = a.end;
        out += `${latexToText(a.arg)}⃗`;
      } else if (name === "binom") {
        const a = readArg(s, i);
        const b = readArg(s, a.end);
        i = b.end;
        out += `C(${latexToText(a.arg)}, ${latexToText(b.arg)})`;
      } else if (name === "begin" || name === "end") {
        i = readArg(s, i).end;
        out += " ";
      } else if (KEEP_CONTENT.has(name)) {
        if (["left", "right", "big", "Big", "bigg", "Bigg", "displaystyle", "textstyle"].includes(name)) continue;
        const a = readArg(s, i);
        i = a.end;
        out += latexToText(a.arg);
      } else if (NAMED.has(name)) {
        out += name;
        if (/^[A-Za-z0-9(]/.test(s[i] ?? "")) out += " ";
      } else if (name in SYMBOLS) {
        out += SYMBOLS[name];
      } else if (name === "\\") {
        out += " ";
      } else {
        out += name; // commande inconnue : on garde son nom, sans antislash
      }
    } else if (c === "^" || c === "_") {
      const a = readArg(s, i + 1);
      i = a.end;
      const inner = latexToText(a.arg);
      if (c === "_" && /lim$/.test(out)) out += `(${inner.trim()})`; // lim_{x→a} → lim(x → a)
      else out += c === "^" ? script(inner, SUP, "^") : script(inner, SUB, "_");
    } else if (c === "{" || c === "}" || c === "$") {
      i++;
    } else if (c === "~") {
      out += " ";
      i++;
    } else if (c === "&") {
      out += " ";
      i++;
    } else if (math && c === "-" && s[i - 1] !== "-" && s[i + 1] !== "-") {
      out += "−";
      i++;
    } else {
      out += c;
      i++;
    }
  }
  return out;
}

/**
 * Texte d'aperçu : Markdown retiré, formules converties, espaces resserrés,
 * coupé sur un mot à `max` caractères (avec « … »).
 */
export function archivePreview(raw: string, max = 110): string {
  let t = (raw || "").replace(/\r/g, "");
  // Blocs de code, images, liens Markdown.
  t = t.replace(/```[\s\S]*?```/g, " ").replace(/!\[[^\]]*\]\([^)]*\)/g, " ").replace(/\[([^\]]*)\]\([^)]*\)/g, "$1");
  // Titres Markdown : on les garde, séparés du texte par « · ».
  t = t.replace(/^\s{0,3}#{1,6}\s*(.+?)\s*$/gm, "$1 · ");
  // Formules entre délimiteurs converties ; le reste du texte n'est converti
  // que s'il contient du LaTeX laissé sans délimiteurs (u_{n+1}, \mathbb{R}…).
  const MATH = /\$\$([\s\S]+?)\$\$|\\\[([\s\S]+?)\\\]|\\\(([\s\S]+?)\\\)|\$([^$]+?)\$/g;
  let built = "";
  let last = 0;
  const plain = (seg: string) => (/[\\^_]/.test(seg) ? latexToText(seg, false) : seg);
  for (let m = MATH.exec(t); m; m = MATH.exec(t)) {
    built += plain(t.slice(last, m.index));
    const display = m[1] ?? m[2];
    const expr = latexToText((display ?? m[3] ?? m[4]) as string);
    built += display !== undefined ? ` ${expr} ` : expr;
    last = m.index + m[0].length;
  }
  t = built + plain(t.slice(last));
  // Markdown : gras, citations, puces.
  t = t
    .replace(/^\s*>\s?/gm, "")
    .replace(/^\s*[-*+]\s+/gm, "")
    .replace(/[*`]+/g, "");
  t = t.replace(/(\s*·\s*)+$/u, "").replace(/\s+/g, " ").replace(/\s+([,.)])/g, "$1").replace(/\(\s+/g, "(").trim();
  if (t.length <= max) return t;
  const cut = t.slice(0, max);
  const space = cut.lastIndexOf(" ");
  const base = space > max * 0.6 ? cut.slice(0, space) : cut;
  return base.replace(/[\s,;:.−-]+$/u, "") + "…";
}

/** « 3 questions » / « 3 أسئلة » : ce qu'il y a dans la séance. */
export function questionsLabel(n: number, locale: string): string {
  if (locale === "ar") {
    if (n === 1) return "سؤال واحد";
    if (n === 2) return "سؤالان";
    if (n >= 3 && n <= 10) return `${n} أسئلة`;
    return `${n} سؤالا`;
  }
  return n === 1 ? "1 question" : `${n} questions`;
}

/** Sens de lecture d'un aperçu, d'après sa première lettre (arabe ou latine). */
export function previewDirection(text: string): "ltr" | "rtl" {
  const m = /[A-Za-zÀ-ɏ֐-ࣿיִ-﷿ﹰ-﻿]/.exec(text);
  return m && /[֐-ࣿיִ-﷿ﹰ-﻿]/.test(m[0]) ? "rtl" : "ltr";
}
