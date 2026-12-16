/**
 * Nouvelle photo après une correction (accueil).
 *
 * Avant : une photo prise alors qu'une correction était déjà affichée était
 * lue puis AJOUTÉE à l'ancien énoncé, et les anciennes corrections restaient.
 * « Voir la correction » restait grisé et, pour « chaque question », les
 * questions de même numéro que l'ancien exercice étaient sautées.
 * Maintenant : une photo d'énoncé prise après une correction commence un
 * nouvel exercice (énoncé, copie et corrections vidés). Tant qu'aucune
 * correction n'existe, les photos s'ajoutent (plusieurs pages d'un même énoncé).
 */

export type PhotoTarget = "exercise" | "correction";

/** Vrai si cette photo doit d'abord vider l'exercice en cours. */
export function photoStartsNewExercise(target: PhotoTarget, correctionsShown: number): boolean {
  return target === "exercise" && correctionsShown > 0;
}

/** Texte lu sur une photo, mis à la suite de ce qui est déjà écrit (pages d'un même énoncé). */
export function appendPhotoText(prev: string, text: string): string {
  return prev.trim().length === 0 ? text : `${prev}\n\n${text}`;
}

/** Photos qu'on peut encore mettre en attente : 1 crédit par photo. */
export function photosAllowed(credits: number, pendingCount: number, startsNew: boolean): number {
  // Un nouvel exercice vide aussi les photos en attente de l'ancien.
  return Math.max(0, credits - (startsNew ? 0 : pendingCount));
}
