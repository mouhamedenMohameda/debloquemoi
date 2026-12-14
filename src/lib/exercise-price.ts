/**
 * Prix d'une correction d'exercice entier (« Corriger toutes les questions »),
 * quel que soit le nombre de questions. Une question seule coûte 1 crédit,
 * une photo 1 crédit, un corrigé vérifié d'annale 0.
 *
 * 3 crédits = 2,40 MRU au pack le moins cher (0,80 MRU le crédit) : avec un
 * coût fournisseur d'environ 0,3 à 0,5 MRU pour un exercice courant, il reste
 * environ 2 MRU de profit par exercice. À changer ici seulement (site) et dans
 * l'app mobile (même constante).
 */
export const EXERCISE_PRICE_CREDITS = 3;

/** Clé locale d'un énoncé, pour retrouver le passe déjà payé. */
export function exercisePassKey(exercise: string): string {
  return (exercise ?? "").normalize("NFKC").toLowerCase().replace(/\s+/g, " ").trim();
}
