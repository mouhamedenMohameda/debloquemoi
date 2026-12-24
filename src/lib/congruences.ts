/**
 * « ≡ » lu « = » sur une photo.
 *
 * L'OCR écrit parfois « A = 24[35] » pour « A ≡ 24 [35] » (Bac C 2019, exercice 1).
 * L'IA y a vu un produit, « A = 24·35 = 840 », et a conclu qu'il n'y avait pas de
 * solution. Dans un énoncé, « = entier [entier] » est toujours une congruence.
 */
const EGALITE_MODULO = /(?<![<>=≤≥])(&?)=(\s*(?:\\,|\\;|\\ )?\s*[-−]?\s*(?:\d+|[a-z])\s*(?:\\,|\\;|\\:|\\ |~|\\quad)?\s*(?:\$\s*\$?)?\s*(?:\\left\s*)?\[\s*\d+\s*(?:\\right\s*)?\])/g;

export function retablirCongruences(texte: string): string {
  return (texte ?? "").replace(EGALITE_MODULO, (_m, amp: string, reste: string) => `${amp}\\equiv${/^[a-z]/i.test(reste) ? " " : ""}${reste}`);
}
