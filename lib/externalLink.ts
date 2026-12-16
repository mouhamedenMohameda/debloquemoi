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

/** "https://bac.radar-mr.com/x" → "https://bac.radar-mr.com" (en minuscules). */
function origine(url: string): string | null {
  const m = /^(https?:\/\/[^/?#]+)/i.exec(url);
  return m ? m[1].toLowerCase() : null;
}

/**
 * Lien « voir le rappel » d'une correction (/rappels/N33, relatif ou sur le
 * site de `baseUrl`) → identifiant de la fiche ("N33"), à ouvrir dans
 * l'appli. Tout autre lien → null.
 * Sans `URL` : celui de React Native ne donne pas toutes les parties.
 */
export function idRappel(url: string, baseUrl: string): string | null {
  const base = origine(baseUrl);
  if (!base) return null;
  let chemin: string;
  if (url.startsWith("/") && !url.startsWith("//")) chemin = url;
  else if (origine(url) === base) chemin = url.slice(base.length);
  else return null;
  const m = /^\/rappels\/([A-Za-z]\d{2})\/?(?:[?#].*)?$/.exec(chemin);
  return m ? m[1].toUpperCase() : null;
}
