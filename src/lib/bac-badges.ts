/**
 * Badge « tombée au bac » sous chaque question reconnue d'une correction.
 *
 * Après une photo ou un texte, rag-service (POST /catalog/questions) dit pour
 * chaque question de l'élève si elle est déjà tombée au bac (champ `tombee`,
 * à défaut `match`) : annale, année, session, exercice, et si l'élève a les
 * mêmes données. Le site ajoute alors, sous la section de cette question, une
 * ligne avec un lien vers le sujet en PDF (PDF rangé par BacUp, sinon
 * maurimath.net pour les maths).
 *
 * La ligne ne parle jamais du corrigé : elle ne peut donc pas présenter comme
 * officiel un corrigé qui ne l'est pas.
 *
 * Ajouté au moment de servir (jamais dans le cache), comme le bandeau de vérité.
 * Sans « server-only » : testé par node --test src/lib/bac-badges.test.ts.
 */
import type { BacTombee } from "./prompts";
import { answerSections } from "./sub-questions";

export type { BacTombee } from "./prompts";

type QuestionLike = {
  key?: string;
  tombee?: BacTombee | null;
  match?: (BacTombee & { answer?: string }) | null;
};

/** Le sujet en PDF à ouvrir, ou rien. */
export type SujetLink = { url: string; source?: string; note?: string | null } | null;

/** La référence d'une question : `tombee` (rag-service récent), sinon `match`. */
export function tombeeOf(q: QuestionLike): BacTombee | null {
  const t = q.tombee ?? q.match ?? null;
  if (!t || !t.annee || !t.serie) return null;
  return {
    id: t.id,
    key: t.key,
    annee: t.annee,
    session: t.session,
    serie: t.serie,
    exercice_numero: t.exercice_numero,
    donnees_identiques: t.donnees_identiques,
    ...(t.exercice_titre ? { exercice_titre: t.exercice_titre } : {}),
  };
}

function isCompl(session: string): boolean {
  return /compl/i.test(session ?? "");
}

/** Lien Markdown vers le sujet (URL sans espace ni parenthèse : rien ne casse le lien). */
function link(pdf: SujetLink, ar: boolean): string {
  if (!pdf?.url) return "";
  const url = pdf.url.replace(/[\s()<>]/g, (c) => `%${c.charCodeAt(0).toString(16).toUpperCase().padStart(2, "0")}`);
  const notes = [
    pdf.note === "ressaisi" ? (ar ? "موضوع مُعاد كتابته" : "sujet ressaisi") : null,
    pdf.source && pdf.source !== "BacUp" ? pdf.source : null,
  ].filter(Boolean);
  return ` [${ar ? "افتح الموضوع" : "Voir le sujet"}](${url})${notes.length ? ` (${notes.join(", ")})` : ""}`;
}

/**
 * Ligne de badge. Mêmes données : « Cette question est tombée au bac D 2019,
 * session normale, exercice 3 (question 2.b). Voir le sujet ». Données
 * différentes : « Même question qu'au bac D 2019 (…), avec d'autres données :
 * la méthode est la même, le résultat change. Voir le sujet ».
 */
export function badgeLine(t: BacTombee, pdf: SujetLink, ar = false): string {
  const q = t.key ? (ar ? `، السؤال ${t.key}` : `, question ${t.key}`) : "";
  const lien = link(pdf, ar);
  if (ar) {
    const exo = t.exercice_titre ? t.exercice_titre : `التمرين ${t.exercice_numero}`;
    const where = `باكالوريا ${t.annee} شعبة ${t.serie}، ${isCompl(t.session) ? "الدورة التكميلية" : "الدورة العادية"}، ${exo}${q}`;
    return t.donnees_identiques === false
      ? `> 📌 نفس سؤال ${where}، بمعطيات أخرى : الطريقة نفسها والنتيجة تتغير.${lien}`
      : `> 📌 سبق أن جاء هذا السؤال في ${where}.${lien}`;
  }
  // Sujets récents de SVT : « QROC », « Exercice 1 des compétences méthodologiques »…
  const exo = t.exercice_titre ? t.exercice_titre : `exercice ${t.exercice_numero}`;
  const where = `bac ${t.serie} ${t.annee}, session ${isCompl(t.session) ? "complémentaire" : "normale"}, ${exo}${q}`;
  return t.donnees_identiques === false
    ? `> 📌 Même question qu'au ${where}, avec d'autres données : la méthode est la même, le résultat change.${lien}`
    : `> 📌 Cette question est tombée au ${where}.${lien}`;
}

/** Ligne pour un exercice reconnu en entier (corrigé servi tel quel). */
export function exerciseBadgeLine(
  e: { annee: number; session: string; exercice_numero: string | number },
  serie: string,
  pdf: SujetLink,
  ar = false,
): string {
  const lien = link(pdf, ar);
  return ar
    ? `> 📌 سبق أن جاء هذا التمرين في باكالوريا ${e.annee} شعبة ${serie}، ${isCompl(e.session) ? "الدورة التكميلية" : "الدورة العادية"}، التمرين ${e.exercice_numero}.${lien}`
    : `> 📌 Cet exercice est tombé au bac ${serie} ${e.annee}, session ${isCompl(e.session) ? "complémentaire" : "normale"}, exercice ${e.exercice_numero}.${lien}`;
}

/**
 * Place chaque badge sous la section de sa question (clé de l'élève : « 1.a »,
 * « B.2 »…) : section de même clé, sinon sa première sous-question, sinon la
 * question parente. Les badges sans section vont à la fin, sans doublon.
 */
export function insertBadges(content: string, badges: { key: string; line: string }[]): string {
  if (!badges.length) return content;
  const sections = answerSections(content);
  const extra = new Map<number, string[]>();
  const rest: string[] = [];
  const find = (key: string): number => {
    if (!key) return -1;
    let i = sections.findIndex((s) => s.key === key);
    if (i < 0) i = sections.findIndex((s) => !!s.key && s.key.startsWith(`${key}.`));
    if (i < 0) i = sections.findIndex((s) => !!s.key && key.startsWith(`${s.key}.`));
    return i;
  };
  for (const b of badges) {
    const i = find(b.key);
    if (i < 0) {
      if (!rest.includes(b.line)) rest.push(b.line);
      continue;
    }
    const list = extra.get(i) ?? [];
    if (!list.includes(b.line)) list.push(b.line);
    extra.set(i, list);
  }
  const body = sections
    .map((s, i) => ({ s, i }))
    // Préambule vide (réponse qui commence par un titre) : rien à recoller.
    .filter(({ s, i }) => i > 0 || s.text !== "" || extra.has(0))
    .map(({ s, i }) => {
      const add = extra.get(i);
      return add ? `${s.text.replace(/\s+$/, "")}\n\n${add.join("\n\n")}\n` : s.text;
    })
    .join("\n");
  return rest.length ? `${body.replace(/\s+$/, "")}\n\n${rest.join("\n\n")}` : body;
}
