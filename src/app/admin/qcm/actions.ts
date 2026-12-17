"use server";

/**
 * Actions admin de la banque du « bac blanc du jour » : chapitres, erreurs
 * fréquentes, QCM et exercices sur papier. Chaque action vérifie que
 * l'utilisateur est admin, contrôle les données (bac-blanc-validation) et
 * enregistre le chapitre entier (bac-blanc-store).
 */
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { me } from "@/lib/auth-api";
import { getJwt } from "@/lib/session";
import type { Choix, CritereBareme, ExerciceEcrit, Filiere, Matiere, Niveau, Qcm } from "@/lib/bac-blanc";
import { CHAPITRES_DE_DEPART, banqueComplete, verifierFormule } from "@/lib/bac-blanc-acces";
import { enregistrerChapitre, supprimerChapitre, type ChapitreStocke } from "@/lib/bac-blanc-store";
import {
  ID_ERREUR_VALIDE,
  ID_VALIDE,
  idLibre,
  problemesExercice,
  problemesQcm,
  problemesTexte,
  seriesDe,
  versId,
} from "@/lib/bac-blanc-validation";

export type EtatAction = { ok: boolean; erreurs: string[]; message?: string };

const OK = (message: string): EtatAction => ({ ok: true, erreurs: [], message });
const KO = (...erreurs: string[]): EtatAction => ({ ok: false, erreurs });

async function estAdmin(): Promise<boolean> {
  const jwt = await getJwt();
  if (!jwt) return false;
  try {
    return !!(await me(jwt)).user.is_admin;
  } catch {
    return false;
  }
}

const texte = (fd: FormData, k: string) => String(fd.get(k) ?? "").trim();
const coche = (fd: FormData, k: string) => fd.get(k) === "on" || fd.get(k) === "1";

function matiereDuFormulaire(fd: FormData): Matiere {
  return texte(fd, "matiere") === "pc" ? "pc" : "maths";
}

function filieresDe(fd: FormData): Filiere[] {
  return (["C", "D"] as const).filter((f) => coche(fd, `serie_${f}`));
}

async function chapitre(id: string): Promise<ChapitreStocke | undefined> {
  return (await banqueComplete()).chapitres.find((c) => c.id === id);
}

async function sauver(ch: ChapitreStocke): Promise<string | null> {
  try {
    await enregistrerChapitre(ch, CHAPITRES_DE_DEPART);
  } catch (e) {
    console.error("[bac-blanc] enregistrement impossible :", e);
    return `Enregistrement impossible sur le serveur (${(e as Error).message}). Vérifier que le dossier de la banque existe et que l'app peut y écrire.`;
  }
  revalidatePath("/admin/qcm", "layout");
  revalidatePath("/entrainement");
  revalidatePath("/");
  return null;
}

const NIVEAUX_PAR_DEFAUT: ChapitreStocke["niveaux"] = {
  1: { titre: "Cours", description: "Définitions et propriétés." },
  2: { titre: "Méthode", description: "Choisir la bonne méthode avant de calculer." },
  3: { titre: "Exemple corrigé", description: "Trouver l'étape fausse ou compléter une correction." },
  4: { titre: "Type bac D", description: "Vraies questions d'annales de bac D découpées en QCM." },
  5: { titre: "Type bac C", description: "Vraies questions d'annales de bac C, les plus difficiles." },
};

// ─── Chapitres ───────────────────────────────────────────────────────────

export async function creerChapitreAction(_prev: EtatAction, fd: FormData): Promise<EtatAction> {
  if (!(await estAdmin())) return KO("Action réservée aux admins.");
  const nom = texte(fd, "nom");
  const filieres = filieresDe(fd);
  if (!nom) return KO("Donner un nom au chapitre.");
  if (filieres.length === 0) return KO("Cocher au moins une série.");
  const banque = await banqueComplete();
  const base = versId(nom);
  if (!ID_VALIDE.test(base)) return KO("Le nom doit contenir au moins deux lettres ou chiffres.");
  const id = idLibre(base, banque.chapitres.map((c) => c.id));
  const ch: ChapitreStocke = {
    id,
    nom,
    matiere: matiereDuFormulaire(fd),
    series: seriesDe(filieres),
    filieres,
    niveaux: structuredClone(NIVEAUX_PAR_DEFAUT),
    erreurs: [{ id: "CALCUL", nom: "Erreur de calcul", conseil: "Refaire le calcul ligne par ligne." }],
    qcm: [],
    exercices: [],
    publie: false,
    ordre: Math.max(0, ...banque.chapitres.map((c) => c.ordre)) + 1,
  };
  const err = await sauver(ch);
  if (err) return KO(err);
  redirect(`/admin/qcm/${id}`);
}

export async function majChapitreAction(_prev: EtatAction, fd: FormData): Promise<EtatAction> {
  if (!(await estAdmin())) return KO("Action réservée aux admins.");
  const ch = await chapitre(texte(fd, "chapitre"));
  if (!ch) return KO("Chapitre introuvable.");
  const nom = texte(fd, "nom");
  const filieres = filieresDe(fd);
  if (!nom) return KO("Le nom est vide.");
  if (filieres.length === 0) return KO("Cocher au moins une série.");
  const niveaux = structuredClone(ch.niveaux);
  for (const n of [1, 2, 3, 4, 5] as Niveau[]) {
    niveaux[n] = { titre: texte(fd, `niveau_${n}_titre`) || niveaux[n].titre, description: texte(fd, `niveau_${n}_description`) };
  }
  const ordre = Number(texte(fd, "ordre"));
  const suivant: ChapitreStocke = {
    ...ch,
    nom,
    matiere: matiereDuFormulaire(fd),
    filieres,
    series: seriesDe(filieres),
    niveaux,
    ordre: Number.isFinite(ordre) ? ordre : ch.ordre,
  };
  const err = await sauver(suivant);
  return err ? KO(err) : OK("Chapitre enregistré.");
}

export async function publierChapitreAction(fd: FormData): Promise<EtatAction> {
  if (!(await estAdmin())) return KO("Action réservée aux admins.");
  const ch = await chapitre(texte(fd, "chapitre"));
  if (!ch) return KO("Chapitre introuvable.");
  const publie = texte(fd, "publie") === "1";
  const err = await sauver({ ...ch, publie });
  return err ? KO(err) : OK(publie ? "Chapitre publié." : "Chapitre repassé en brouillon.");
}

export async function supprimerChapitreAction(_prev: EtatAction, fd: FormData): Promise<EtatAction> {
  if (!(await estAdmin())) return KO("Action réservée aux admins.");
  const id = texte(fd, "chapitre");
  if (texte(fd, "confirmation") !== id) return KO(`Pour confirmer, écrire exactement « ${id} ».`);
  try {
    await supprimerChapitre(id, CHAPITRES_DE_DEPART);
  } catch (e) {
    return KO(`Suppression impossible (${(e as Error).message}).`);
  }
  revalidatePath("/admin/qcm", "layout");
  revalidatePath("/entrainement");
  revalidatePath("/");
  redirect("/admin/qcm");
}

// ─── Erreurs fréquentes ──────────────────────────────────────────────────

export async function enregistrerErreurAction(_prev: EtatAction, fd: FormData): Promise<EtatAction> {
  if (!(await estAdmin())) return KO("Action réservée aux admins.");
  const ch = await chapitre(texte(fd, "chapitre"));
  if (!ch) return KO("Chapitre introuvable.");
  const nom = texte(fd, "nom");
  const conseil = texte(fd, "conseil");
  if (!nom) return KO("Décrire l'erreur en une ligne.");
  if (!conseil) return KO("Écrire le conseil pour ne plus la faire.");
  const pbs = problemesTexte("Conseil", conseil, verifierFormule);
  if (pbs.length) return KO(...pbs);
  const existant = texte(fd, "id");
  let id = existant;
  if (!existant) {
    const base = versId(nom, true).slice(0, 30).replace(/-+$/, "");
    if (!ID_ERREUR_VALIDE.test(base)) return KO("Le nom doit contenir des lettres.");
    id = idLibre(base, ch.erreurs.map((e) => e.id));
  } else if (!ch.erreurs.some((e) => e.id === existant)) {
    return KO("Erreur fréquente introuvable.");
  }
  const erreurs = existant
    ? ch.erreurs.map((e) => (e.id === id ? { id, nom, conseil } : e))
    : [...ch.erreurs, { id, nom, conseil }];
  const err = await sauver({ ...ch, erreurs });
  return err ? KO(err) : OK(existant ? "Erreur modifiée." : `Erreur ajoutée (${id}).`);
}

export async function supprimerErreurAction(fd: FormData): Promise<EtatAction> {
  if (!(await estAdmin())) return KO("Action réservée aux admins.");
  const ch = await chapitre(texte(fd, "chapitre"));
  if (!ch) return KO("Chapitre introuvable.");
  const id = texte(fd, "id");
  const utilisee = ch.qcm.filter((q) => q.choix.some((c) => c.erreur === id)).map((q) => q.id);
  if (utilisee.length) return KO(`Encore utilisée par ${utilisee.length} question(s) : ${utilisee.slice(0, 5).join(", ")}.`);
  const err = await sauver({ ...ch, erreurs: ch.erreurs.filter((e) => e.id !== id) });
  return err ? KO(err) : OK("Erreur supprimée.");
}

// ─── QCM ─────────────────────────────────────────────────────────────────

export async function enregistrerQcmAction(_prev: EtatAction, fd: FormData): Promise<EtatAction> {
  if (!(await estAdmin())) return KO("Action réservée aux admins.");
  const ch = await chapitre(texte(fd, "chapitre"));
  if (!ch) return KO("Chapitre introuvable.");
  const niveau = Number(texte(fd, "niveau")) as Niveau;
  const juste = Number(texte(fd, "juste"));
  const choix: Choix[] = [0, 1, 2, 3].map((i) => {
    const t = texte(fd, `choix_${i}`);
    if (i === juste) return { texte: t, juste: true };
    return { texte: t, erreur: texte(fd, `erreur_${i}`) || undefined };
  });
  // La bonne réponse en premier : l'ordre est mélangé à l'affichage.
  choix.sort((a, b) => Number(!!b.juste) - Number(!!a.juste));
  const existant = texte(fd, "id");
  if (existant && !ch.qcm.some((q) => q.id === existant)) return KO("Question introuvable.");
  const prises = [...ch.qcm, ...ch.exercices].map((x) => x.id);
  const id = existant || idLibre(`${ch.id.slice(0, 20).replace(/-+$/, "")}-${niveau}-${Date.now().toString(36)}`, prises);
  const q: Qcm = {
    id,
    niveau,
    enonce: texte(fd, "enonce"),
    choix,
    explication: texte(fd, "explication"),
    source: texte(fd, "source") || undefined,
    relu: coche(fd, "relu"),
  };
  if (!Number.isInteger(juste) || juste < 0 || juste > 3) return KO("Indiquer la bonne réponse.");
  const pbs = problemesQcm(q, ch, verifierFormule);
  if (pbs.length) return KO(...pbs);
  const qcm = existant ? ch.qcm.map((x) => (x.id === id ? q : x)) : [...ch.qcm, q];
  const err = await sauver({ ...ch, qcm });
  if (err) return KO(err);
  // Retour au chapitre, section du niveau ouverte sur la question, avec un message.
  redirect(`/admin/qcm/${ch.id}?ouvert=n${niveau}&fait=${existant ? "question" : "nouvelle-question"}#${id}`);
}

export async function supprimerQcmAction(fd: FormData): Promise<EtatAction> {
  if (!(await estAdmin())) return KO("Action réservée aux admins.");
  const ch = await chapitre(texte(fd, "chapitre"));
  if (!ch) return KO("Chapitre introuvable.");
  const id = texte(fd, "id");
  const err = await sauver({ ...ch, qcm: ch.qcm.filter((q) => q.id !== id) });
  return err ? KO(err) : OK("Question supprimée.");
}

/** Coche ou décoche « relu » sur un QCM ou un exercice. */
export async function basculerReluAction(fd: FormData): Promise<EtatAction> {
  if (!(await estAdmin())) return KO("Action réservée aux admins.");
  const ch = await chapitre(texte(fd, "chapitre"));
  if (!ch) return KO("Chapitre introuvable.");
  const id = texte(fd, "id");
  const relu = texte(fd, "relu") === "1";
  const err = await sauver({
    ...ch,
    qcm: ch.qcm.map((q) => (q.id === id ? { ...q, relu } : q)),
    exercices: ch.exercices.map((e) => (e.id === id ? { ...e, relu } : e)),
  });
  return err ? KO(err) : OK(relu ? "Marquée relue." : "Remise à relire.");
}

/** Marque relues toutes les questions d'un niveau (après les avoir lues sur la page). */
export async function relireNiveauAction(fd: FormData): Promise<EtatAction> {
  if (!(await estAdmin())) return KO("Action réservée aux admins.");
  const ch = await chapitre(texte(fd, "chapitre"));
  if (!ch) return KO("Chapitre introuvable.");
  const niveau = Number(texte(fd, "niveau"));
  const n = ch.qcm.filter((q) => q.niveau === niveau && !q.relu).length;
  const err = await sauver({ ...ch, qcm: ch.qcm.map((q) => (q.niveau === niveau ? { ...q, relu: true } : q)) });
  return err ? KO(err) : OK(`${n} question${n > 1 ? "s" : ""} marquée${n > 1 ? "s" : ""} relue${n > 1 ? "s" : ""}.`);
}

// ─── Exercices sur papier ────────────────────────────────────────────────

export async function enregistrerExerciceAction(_prev: EtatAction, fd: FormData): Promise<EtatAction> {
  if (!(await estAdmin())) return KO("Action réservée aux admins.");
  const ch = await chapitre(texte(fd, "chapitre"));
  if (!ch) return KO("Chapitre introuvable.");
  const questions = fd.getAll("bareme_question").map(String);
  const criteres = fd.getAll("bareme_critere").map(String);
  const points = fd.getAll("bareme_points").map(String);
  const bareme: CritereBareme[] = criteres
    .map((c, i) => ({ question: (questions[i] ?? "").trim(), critere: c.trim(), points: Number(points[i]) }))
    .filter((l) => l.critere || l.question || l.points);
  const existant = texte(fd, "id");
  if (existant && !ch.exercices.some((e) => e.id === existant)) return KO("Exercice introuvable.");
  const prises = [...ch.qcm, ...ch.exercices].map((x) => x.id);
  const id = existant || idLibre(`${ch.id.slice(0, 20).replace(/-+$/, "")}-ex-${Date.now().toString(36)}`, prises);
  const e: ExerciceEcrit = {
    id,
    titre: texte(fd, "titre"),
    source: texte(fd, "source") || undefined,
    difficulte: Number(texte(fd, "difficulte")) as 1 | 2 | 3,
    enonce: texte(fd, "enonce"),
    corrige: texte(fd, "corrige"),
    bareme,
    relu: coche(fd, "relu"),
  };
  const pbs = problemesExercice(e, verifierFormule);
  if (pbs.length) return KO(...pbs);
  const exercices = existant ? ch.exercices.map((x) => (x.id === id ? e : x)) : [...ch.exercices, e];
  const err = await sauver({ ...ch, exercices });
  if (err) return KO(err);
  redirect(`/admin/qcm/${ch.id}?ouvert=papier&fait=${existant ? "exercice" : "nouvel-exercice"}#${id}`);
}

export async function supprimerExerciceAction(fd: FormData): Promise<EtatAction> {
  if (!(await estAdmin())) return KO("Action réservée aux admins.");
  const ch = await chapitre(texte(fd, "chapitre"));
  if (!ch) return KO("Chapitre introuvable.");
  const id = texte(fd, "id");
  const err = await sauver({ ...ch, exercices: ch.exercices.filter((e) => e.id !== id) });
  return err ? KO(err) : OK("Exercice supprimé.");
}
