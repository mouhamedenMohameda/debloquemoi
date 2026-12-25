/**
 * Étiquette de chaque question : l'IA choisit la ou les notions de la question
 * dans la liste fermée du chapitre (savoir-faire renvoyés par rag-service avec
 * les fiches). Ces notions remplacent les mots-clés pour choisir les fiches de
 * cours ; une question sans notion valide garde les mots-clés. Seulement quand
 * l'interrupteur des fiches est allumé (sinon rag-service n'envoie pas de liste).
 */

export type NotionListe = { id: string; label: string }[];

/** Au plus 2 notions par question, prises dans la liste. */
export const NOTIONS_PAR_QUESTION = 2;

export function consigneNotions(chapitre: string | null | undefined, liste: NotionListe, questions: string[]) {
  const system =
    "Tu ranges les questions d'un exercice de bac dans les notions du cours. " +
    `Pour chaque question, donne au plus ${NOTIONS_PAR_QUESTION} identifiants, pris uniquement dans la liste. ` +
    "Si aucune notion de la liste ne convient, écris « - ». " +
    "Réponds seulement par une ligne par question, sous la forme « Q1: identifiant, identifiant », sans rien d'autre.";
  const user = [
    `Notions du chapitre${chapitre ? ` « ${chapitre} »` : ""} :`,
    ...liste.map((n) => `${n.id} : ${n.label}`),
    "",
    "Questions :",
    ...questions.map((q, i) => `Q${i + 1}. ${q.replace(/\s+/g, " ").trim()}`),
  ].join("\n");
  return { system, user };
}

/**
 * Lit la réponse de l'IA : pour chaque question (même ordre), les identifiants
 * de la liste. Tout identifiant hors liste est ignoré. null si aucune question
 * n'a reçu de notion valide (les fiches des mots-clés restent alors).
 */
export function lireNotions(reponse: string, nbQuestions: number, liste: NotionListe): string[][] | null {
  const permis = new Set(liste.map((n) => n.id));
  const out: string[][] = Array.from({ length: nbQuestions }, () => []);
  let trouve = false;
  for (const ligne of reponse.split(/\r?\n/)) {
    const m = /^\s*(?:[-•]\s*)?[*_`]*Q\s*(\d+)[*_`]*\s*[:.)\-–]\s*(.*)$/i.exec(ligne);
    if (!m) continue;
    const i = Number(m[1]) - 1;
    if (i < 0 || i >= nbQuestions || out[i].length) continue;
    for (const brut of m[2].split(/[,;\s]+/)) {
      const id = brut.replace(/^[`*«"'(]+|[`*»"').]+$/g, "");
      if (permis.has(id) && !out[i].includes(id) && out[i].length < NOTIONS_PAR_QUESTION) {
        out[i].push(id);
        trouve = true;
      }
    }
  }
  return trouve ? out : null;
}

/** Sortie maximale de l'appel : un raisonnement court plus une ligne par question. */
export function sortieMaxNotions(nbQuestions: number): number {
  return 600 + 20 * nbQuestions;
}
