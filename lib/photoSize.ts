export const MAX_SIDE = 1600;

/** Taille demandée (l'autre côté suit), ou null si la photo est déjà assez petite. */
export function resizeTo(width: number, height: number, max = MAX_SIDE): { width: number } | { height: number } | null {
  if (Math.max(width, height) <= max) return null;
  return width >= height ? { width: max } : { height: max };
}
