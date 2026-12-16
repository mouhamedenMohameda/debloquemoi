/**
 * Liens tapés dans une correction (ex. « voir le rappel » vers /rappels/N33) :
 * ils doivent s'ouvrir dans le navigateur, pas dans le petit cadre WebView de
 * MathMarkdown, dont la hauteur est celle de la correction.
 *
 * Renvoie true pour une adresse http(s) qui n'est pas la page de la
 * correction elle-même (chargée avec `baseUrl`).
 */
export function estLienExterne(url: string, baseUrl: string): boolean {
  if (!/^https?:\/\//i.test(url)) return false;
  const sansFin = (u: string) => u.split("#")[0].replace(/\/+$/, "");
  return sansFin(url) !== sansFin(baseUrl);
}
