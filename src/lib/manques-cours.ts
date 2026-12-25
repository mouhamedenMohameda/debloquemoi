/**
 * Signalement caché des manques de cours (étape 4 du correcteur qui suit la
 * section « Cours »).
 *
 * Quand la consigne contient les fiches des cours BacUp (interrupteur admin), le
 * correcteur ajoute en fin de réponse une ligne par notion utilisée qui manque
 * dans ces fiches ou y est trop peu traitée :
 *
 *   [[manque-cours: 1.b | transcription de l'ADN | absente]]
 *
 * Le serveur retire ces lignes avant l'affichage et avant la mise en cache :
 * l'élève ne les voit jamais. Elles servent aux alertes de l'admin.
 */

export type ManqueCours = {
  /** Numéro de la question dans l'énoncé (« 1.b »), vide si l'IA ne l'a pas donné. */
  question: string;
  /** La notion ou la méthode qui manque, en quelques mots. */
  notion: string;
  statut: "absente" | "trop peu";
};

/** Au-delà, les lignes suivantes sont retirées mais pas gardées. */
export const MANQUES_MAX = 5;

const LIGNE = /\[\[\s*manque[-_ ]cours\s*:?([^\]]*)\]\]/gi;
/** Filet : toute ligne qui parle encore de « manque-cours » (forme abîmée) est retirée. */
const RESTE = /^.*manque[-_ ]cours.*$/gim;

function statutDe(s: string): ManqueCours["statut"] | null {
  const t = s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
  if (/absent/.test(t)) return "absente";
  if (/peu|insuff/.test(t)) return "trop peu";
  return null;
}

/** Retire les lignes [[manque-cours: …]] du texte et rend les manques lus. */
export function extraireManques(texte: string): { texte: string; manques: ManqueCours[] } {
  const manques: ManqueCours[] = [];
  const vus = new Set<string>();
  const propre = (texte ?? "").replace(LIGNE, (_m, corps: string) => {
    const parts = corps.split("|").map((x) => x.trim());
    const [question, notion, statut] =
      parts.length >= 3 ? [parts[0], parts[1], parts.slice(2).join(" ")] : ["", parts[0] ?? "", parts[1] ?? ""];
    const st = statutDe(statut);
    const n = (notion ?? "").replace(/\s+/g, " ").slice(0, 120);
    const cle = `${n.toLowerCase()}|${st}`;
    if (st && n && !vus.has(cle) && manques.length < MANQUES_MAX) {
      vus.add(cle);
      manques.push({ question: (question ?? "").slice(0, 20), notion: n, statut: st });
    }
    return "";
  });
  // Lignes vidées par le retrait : pas de blancs en trop à la fin.
  const texteFinal = propre.replace(RESTE, "").replace(/[ \t]+$/gm, "").replace(/\n{3,}/g, "\n\n").trimEnd();
  return { texte: texteFinal, manques };
}
