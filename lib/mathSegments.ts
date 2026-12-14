// Met les formules ($…$ et $$…$$) de côté avant le Markdown.
//
// Pourquoi : `marked` lit `\!`, `\;`, `\,`, `\{`, `\}`, `\|`, `\\`, `\%`
// comme des échappements Markdown et retire leur barre oblique, et il prend
// `*…*` ou `_…_` pour de l'italique. Ces caractères appartiennent pourtant
// aux formules : « \arctan\!( » devenait « arctan!( », « 0,\; y » devenait
// « 0,; y », un système `cases` perdait ses sauts de ligne.
//
// `protectMath` remplace chaque formule par un repère neutre (lettres et
// chiffres, que marked laisse tel quel) et renvoie les formules à part ; la
// page les rend avec KaTeX après le Markdown, à la place des repères.
//
// Hermes-safe : pas de lookbehind, découpage par simple parcours du texte.

export type MathSegment = { tex: string; display: boolean };

export const MATH_TOKEN_PREFIX = "KXMATH";
export const MATH_TOKEN_SUFFIX = "XK";
export const mathToken = (i: number) => `${MATH_TOKEN_PREFIX}${i}${MATH_TOKEN_SUFFIX}`;

export function protectMath(input: string): { text: string; maths: MathSegment[] } {
  const maths: MathSegment[] = [];
  let text = "";
  let i = 0;
  const n = input.length;
  while (i < n) {
    const c = input[i];
    // `\$` : dollar littéral, pas un délimiteur.
    if (c === "\\" && input[i + 1] === "$") {
      text += "\\$";
      i += 2;
      continue;
    }
    if (c === "$") {
      const display = input[i + 1] === "$";
      const open = display ? 2 : 1;
      const end = findClosing(input, i + open, display);
      if (end > i + open) {
        maths.push({ tex: input.slice(i + open, end), display });
        text += mathToken(maths.length - 1);
        i = end + open;
        continue;
      }
    }
    text += c;
    i++;
  }
  return { text, maths };
}

/** Position du délimiteur fermant (`$` sur la même ligne, ou `$$`), -1 sinon. */
function findClosing(s: string, from: number, display: boolean): number {
  for (let j = from; j < s.length; j++) {
    const c = s[j];
    if (c === "\\") {
      j++; // saute le caractère échappé (`\$`, `\\`…)
      continue;
    }
    if (!display && c === "\n") return -1;
    if (c === "$") {
      if (!display) return s[j + 1] === "$" ? -1 : j;
      if (s[j + 1] === "$") return j;
    }
  }
  return -1;
}
