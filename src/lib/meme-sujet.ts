/**
 * Le texte de l'élève vient-il bien de ce sujet d'annale ?
 *
 * Sert quand le sujet reconnu est d'une AUTRE série que celle de l'élève : la
 * ressemblance du rag-service ne suffit pas (jusqu'à 0,62 entre deux exercices
 * différents de C et de D). On exige ici que :
 *   - presque tout le texte envoyé (suites de 3 mots ou nombres) soit dans le sujet ;
 *   - chaque nombre et chaque terme signé (« +3 », « -5 ») y soit aussi : une
 *     donnée changée rendrait le corrigé faux.
 * Un texte partiel (deux questions sur cinq) passe. Mesuré sur 351 exercices de
 * maths C et D : 0,77 au plus entre deux exercices différents.
 */
const SEUIL = 0.85;
const MIN_SUITES = 12;

function base(texte: string): string {
  return (texte ?? "")
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[−–‑]/g, "-")
    .replace(/exercice\s*(?:n\s*°?\s*)?\d+/g, " ")
    .replace(/\d+(?:[.,]\d+)?\s*(?:pts?|points?)\b/g, " ")
    .replace(/\\[a-z]+/g, " ");
}

const mots = (t: string) => t.match(/[a-z]{3,}|\d+/g) ?? [];

function suites(m: string[]): Set<string> {
  const out = new Set<string>();
  for (let i = 0; i + 2 < m.length; i++) out.add(`${m[i]} ${m[i + 1]} ${m[i + 2]}`);
  return out;
}

const termesSignes = (t: string) => new Set(t.replace(/[\s{}$&]/g, "").match(/[+-](?:\d+|[a-z])/g) ?? []);

export function vientDuSujet(texte: string, sujet: string): boolean {
  const a = base(texte);
  const b = base(sujet);
  const ma = mots(a);
  const mb = mots(b);
  const sa = suites(ma);
  if (sa.size < MIN_SUITES) return false;
  const sb = suites(mb);
  let communes = 0;
  for (const s of sa) if (sb.has(s)) communes++;
  if (communes / sa.size < SEUIL) return false;
  const connus = new Set(mb);
  if (ma.some((m) => /^\d/.test(m) && !connus.has(m))) return false;
  const signes = termesSignes(b);
  return [...termesSignes(a)].every((s) => signes.has(s));
}

/** Ce que ce module lit du résultat de /catalog/analyze. */
type Analyse = { status: string; exercise?: { enonce?: string; correction: string | null } | null };

const corrige = (r: Analyse | null) => r?.status === "matched" && !!r.exercise?.correction;

/**
 * Cherche le sujet dans la série de l'élève, puis dans l'autre : un élève de D
 * (ou sans série choisie) qui envoie un exercice du bac C recevait sinon une
 * correction de l'IA alors que BacUp a le corrigé. Rend aussi la série du sujet.
 */
export async function analyserToutesSeries<T extends Analyse>(
  serie: string | null,
  enonce: string,
  analyser: (serie: string) => Promise<T>,
): Promise<{ analyse: T | null; serie: string | null }> {
  const propre = serie ? await analyser(serie) : null;
  if (corrige(propre)) return { analyse: propre, serie };
  for (const autre of ["C", "D"]) {
    if (autre === serie?.toUpperCase()) continue;
    let r: T;
    try {
      r = await analyser(autre);
    } catch (e) {
      // La réponse de la série de l'élève reste valable.
      console.error("[annales] recherche dans l'autre série", e instanceof Error ? e.message : e);
      break;
    }
    if (corrige(r) && vientDuSujet(enonce, r.exercise?.enonce ?? "")) return { analyse: r, serie: autre };
  }
  return { analyse: propre, serie };
}
