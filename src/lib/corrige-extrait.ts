/**
 * Début d'un corrigé pour un visiteur sans compte : on coupe entre deux
 * paragraphes (jamais au milieu d'un bloc $$…$$), en gardant environ le tiers
 * du texte. La suite n'est pas envoyée dans le HTML : elle est réservée aux
 * élèves connectés.
 */

export type Extrait = { debut: string; coupe: boolean };

/** Morceaux du Markdown (paragraphes, ou lignes), un bloc $$…$$ restant entier. */
function morceaux(md: string, sep: RegExp, joint: string): string[] {
  const out: string[] = [];
  let cur = "";
  for (const p of md.split(sep)) {
    cur = cur ? `${cur}${joint}${p}` : p;
    // Nombre impair de $$ : le bloc d'affichage n'est pas encore fermé.
    if (((cur.match(/\$\$/g) ?? []).length) % 2 === 0) {
      out.push(cur);
      cur = "";
    }
  }
  if (cur) out.push(cur);
  return out.filter((p) => p.trim() !== "");
}

export function extraitCorrige(md: string, part = 1 / 3): Extrait {
  let ps = morceaux(md, /\n[ \t]*\n/, "\n\n");
  let joint = "\n\n";
  if (ps.length < 2) {
    ps = morceaux(md, /\n/, "\n");
    joint = "\n";
  }
  // Corrigé d'un seul bloc : rien n'est montré, tout est réservé.
  if (ps.length < 2) return { debut: "", coupe: true };
  const cible = md.length * part;
  const garde: string[] = [];
  let n = 0;
  for (const p of ps) {
    if (garde.length > 0 && n + p.length > cible) break;
    garde.push(p);
    n += p.length;
  }
  // Toujours au moins un paragraphe caché.
  if (garde.length >= ps.length) garde.pop();
  return { debut: garde.join(joint), coupe: true };
}
