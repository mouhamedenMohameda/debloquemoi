/**
 * Contrôles d'une banque du « bac blanc du jour » avant de l'enregistrer.
 *
 * Module PUR : les pages admin l'appellent avant chaque enregistrement, et
 * les tests l'exercent directement. Le contrôle du rendu des formules est
 * passé en paramètre (`formule`) pour ne pas dépendre de KaTeX ici.
 */
import type { ChapitreBanque, ExerciceEcrit, Filiere, Niveau, Qcm } from "./bac-blanc";

// Copies de bac-blanc.ts : ce module n'importe que des types, pour que les
// tests (node --test) le chargent sans résolution de modules.
const NIVEAUX: readonly Niveau[] = [1, 2, 3, 4, 5];
const QCM_PAR_SEANCE = 3;

/** Renvoie le message d'erreur de KaTeX, ou null si la formule passe. */
export type VerifFormule = (tex: string, bloc: boolean) => string | null;

/** Identifiant sûr (sert aussi de nom de fichier) : lettres minuscules, chiffres et tirets. */
export const ID_VALIDE = /^[a-z0-9][a-z0-9-]{1,59}$/;
/** Identifiant d'erreur fréquente (ex. « C-MODULE »). */
export const ID_ERREUR_VALIDE = /^[A-Z0-9][A-Z0-9-]{0,39}$/;

/** Transforme un nom en identifiant (« Nombres complexes » → « nombres-complexes »). */
export function versId(nom: string, majuscules = false): string {
  const base = nom
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 40)
    .replace(/-+$/g, "");
  return majuscules ? base.toUpperCase() : base;
}

/** Identifiant libre en ajoutant -2, -3… si besoin. */
export function idLibre(base: string, pris: Iterable<string>): string {
  const deja = new Set(pris);
  if (!deja.has(base)) return base;
  for (let i = 2; ; i++) if (!deja.has(`${base}-${i}`)) return `${base}-${i}`;
}

/** « C et D » à partir des séries cochées. */
export function seriesDe(filieres: Filiere[]): string {
  const f = (["C", "D"] as const).filter((x) => filieres.includes(x));
  return f.join(" et ");
}

/** Formules $…$ et $$…$$ d'un texte. */
function formules(texte: string): { tex: string; bloc: boolean }[] {
  const out: { tex: string; bloc: boolean }[] = [];
  const re = /\$\$([\s\S]+?)\$\$|\$([^$]+?)\$/g;
  for (const m of texte.matchAll(re)) out.push(m[1] !== undefined ? { tex: m[1], bloc: true } : { tex: m[2], bloc: false });
  return out;
}

/** Problèmes d'écriture d'un texte : $ non fermé, formule que KaTeX refuse. */
export function problemesTexte(ou: string, texte: string, formule?: VerifFormule): string[] {
  const p: string[] = [];
  const nb = (texte.replace(/\$\$/g, "").match(/\$/g) ?? []).length;
  if (nb % 2) p.push(`${ou} : un $ n'est pas fermé.`);
  if (formule) {
    for (const f of formules(texte)) {
      const err = formule(f.tex, f.bloc);
      if (err) p.push(`${ou} : la formule « ${f.tex.slice(0, 40)} » ne s'affiche pas (${err}).`);
    }
  }
  return p;
}

export function problemesQcm(q: Qcm, ch: Pick<ChapitreBanque, "erreurs">, formule?: VerifFormule): string[] {
  const p: string[] = [];
  if (!ID_VALIDE.test(q.id)) p.push("Identifiant de la question invalide.");
  if (!NIVEAUX.includes(q.niveau)) p.push("Niveau invalide (1 à 5).");
  if (q.enonce.trim().length < 5) p.push("L'énoncé est vide.");
  if (q.choix.length !== 4) p.push("Il faut exactement 4 réponses proposées.");
  if (q.choix.some((c) => !c.texte.trim())) p.push("Une réponse proposée est vide.");
  if (q.choix.filter((c) => c.juste).length !== 1) p.push("Il faut une seule bonne réponse.");
  if (new Set(q.choix.map((c) => c.texte.trim())).size !== q.choix.length) p.push("Deux réponses proposées sont identiques.");
  const erreurs = new Set(ch.erreurs.map((e) => e.id));
  q.choix.forEach((c, i) => {
    if (!c.juste && !(c.erreur && erreurs.has(c.erreur)))
      p.push(`Réponse ${i + 1} : choisir l'erreur fréquente qu'elle piège.`);
  });
  if (q.explication.trim().length < 10) p.push("L'explication est vide.");
  p.push(...problemesTexte("Énoncé", q.enonce, formule), ...problemesTexte("Explication", q.explication, formule));
  q.choix.forEach((c, i) => p.push(...problemesTexte(`Réponse ${i + 1}`, c.texte, formule)));
  return p;
}

export function problemesExercice(e: ExerciceEcrit, formule?: VerifFormule): string[] {
  const p: string[] = [];
  if (!ID_VALIDE.test(e.id)) p.push("Identifiant de l'exercice invalide.");
  if (!e.titre.trim()) p.push("Le titre est vide.");
  if (![1, 2, 3].includes(e.difficulte)) p.push("Difficulté invalide (1 à 3).");
  if (e.enonce.trim().length < 5) p.push("L'énoncé est vide.");
  if (e.corrige.trim().length < 10) p.push("Le corrigé est vide.");
  if (e.bareme.length === 0) p.push("Le barème est vide.");
  e.bareme.forEach((c, i) => {
    if (!c.critere.trim()) p.push(`Barème ligne ${i + 1} : critère vide.`);
    if (!(c.points > 0)) p.push(`Barème ligne ${i + 1} : les points doivent être positifs.`);
  });
  p.push(...problemesTexte("Énoncé", e.enonce, formule), ...problemesTexte("Corrigé", e.corrige, formule));
  return p;
}

/** Contrôle complet d'un chapitre (utilisé aussi par les tests de la banque de départ). */
export function problemesChapitre(ch: ChapitreBanque, formule?: VerifFormule): string[] {
  const p: string[] = [];
  if (!ID_VALIDE.test(ch.id)) p.push(`Identifiant de chapitre invalide : ${ch.id}`);
  if (!ch.nom.trim()) p.push("Le nom du chapitre est vide.");
  if (ch.filieres.length === 0) p.push("Cocher au moins une série.");
  const idsErreur = ch.erreurs.map((e) => e.id);
  if (new Set(idsErreur).size !== idsErreur.length) p.push("Deux erreurs fréquentes ont le même identifiant.");
  for (const e of ch.erreurs) {
    if (!ID_ERREUR_VALIDE.test(e.id)) p.push(`Identifiant d'erreur invalide : ${e.id}`);
    if (!e.nom.trim()) p.push(`${e.id} : nom vide.`);
    p.push(...problemesTexte(`${e.id} conseil`, e.conseil, formule));
  }
  const ids = new Set<string>();
  for (const q of [...ch.qcm, ...ch.exercices]) {
    if (ids.has(q.id)) p.push(`Identifiant en double : ${q.id}`);
    ids.add(q.id);
  }
  for (const q of ch.qcm) p.push(...problemesQcm(q, ch, formule).map((m) => `${q.id} : ${m}`));
  for (const e of ch.exercices) p.push(...problemesExercice(e, formule).map((m) => `${e.id} : ${m}`));
  return p;
}

/** Ce qui manque pour que le chapitre soit jouable (au moins 3 QCM par niveau). */
export function manquesPourJouer(ch: ChapitreBanque, relusSeulement = false): string[] {
  return NIVEAUX.flatMap((n) => {
    const nb = ch.qcm.filter((q) => q.niveau === n && (!relusSeulement || q.relu)).length;
    return nb >= QCM_PAR_SEANCE ? [] : [`niveau ${n} : ${nb} sur ${QCM_PAR_SEANCE}`];
  });
}
