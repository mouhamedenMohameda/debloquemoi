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

/**
 * Prix d'un exercice entier dont toutes les corrections existent déjà (faites
 * pour un autre élève) : le site les ressert sans rappeler l'IA. Si une
 * question manque et doit être rédigée par l'IA, l'élève complète jusqu'au
 * prix normal, jamais plus.
 */
export const EXERCISE_REUSED_PRICE_CREDITS = 1;

/**
 * Débit d'une demande « exercice entier » : `prior` crédits déjà payés pour
 * cet exercice, `reused` si la réponse est resservie sans appel à l'IA.
 * `total` = ce qui aura été payé en tout, jamais plus que le prix normal.
 */
export function exerciseCharge(prior: number, reused: boolean): { charge: number; total: number } {
  const need = reused ? EXERCISE_REUSED_PRICE_CREDITS : EXERCISE_PRICE_CREDITS;
  const p = Math.max(0, prior);
  return { charge: Math.max(0, need - p), total: Math.max(p, need) };
}

/** Clé locale d'un énoncé, pour retrouver le passe déjà payé. */
export function exercisePassKey(exercise: string): string {
  return (exercise ?? "").normalize("NFKC").toLowerCase().replace(/\s+/g, " ").trim();
}

/**
 * Prix affiché pour « Corriger tous les exercices » d'une photo de plusieurs
 * exercices : chaque exercice au prix d'un exercice entier (une question
 * seule : 1 crédit). `questionCounts` = nombre de questions de chaque exercice.
 * C'est un maximum : un exercice déjà corrigé ou au corrigé vérifié coûte moins.
 */
export function allExercisesPrice(questionCounts: number[]): number {
  return questionCounts.reduce((sum, n) => sum + (n >= 2 ? EXERCISE_PRICE_CREDITS : 1), 0);
}
