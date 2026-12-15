/**
 * Accès serveur au « bac blanc du jour » : qui le voit, et quels chapitres.
 * Partagé par l'Accueil, le menu, la page /entrainement et l'admin.
 */
import "server-only";
import katex from "katex";

import { me, AuthApiError } from "@/lib/auth-api";
import {
  banquePrete,
  banqueVisible,
  betaMode,
  chapitresPourFiliere,
  hasBetaAccess,
  seulementRelus,
  type ChapitreBanque,
} from "@/lib/bac-blanc";
import { lireBanque, type Banque } from "@/lib/bac-blanc-store";
import type { VerifFormule } from "@/lib/bac-blanc-validation";
import { KATEX_MACROS } from "@/lib/latex-sanitize";
import { CHAPITRES } from "@/data/bac-blanc";

/** Chapitres livrés avec l'app, recopiés sur le serveur au premier enregistrement admin. */
export const CHAPITRES_DE_DEPART = CHAPITRES;

/** Toute la banque, brouillons compris (pour l'admin). */
export function banqueComplete(): Promise<Banque> {
  return lireBanque(CHAPITRES_DE_DEPART);
}

/** Chapitres publiés et jouables pour une série, filtrés selon le mode de la bêta. */
export async function chapitresVisibles(filiere: string | null | undefined): Promise<ChapitreBanque[]> {
  const relus = seulementRelus();
  const { chapitres } = await banqueComplete();
  return chapitresPourFiliere(
    chapitres.filter((c) => c.publie),
    filiere,
  )
    .map(({ publie: _p, ordre: _o, ...ch }) => banqueVisible(ch, relus))
    .filter(banquePrete);
}

/** Vérifie qu'une formule s'affiche, avec les mêmes réglages que MathText. */
export const verifierFormule: VerifFormule = (tex, bloc) => {
  try {
    katex.renderToString(tex, { displayMode: bloc, throwOnError: true, strict: false, macros: { ...KATEX_MACROS } });
    return null;
  } catch (e) {
    return (e as Error).message.replace(/^KaTeX parse error: /, "");
  }
};

/** Version légère pour l'Accueil (sans les énoncés). */
export type ChapitreResume = {
  id: string;
  nom: string;
  filieres: ChapitreBanque["filieres"];
  niveaux: Record<number, string>;
};

export function resumeChapitre(ch: ChapitreBanque): ChapitreResume {
  return {
    id: ch.id,
    nom: ch.nom,
    filieres: ch.filieres,
    niveaux: Object.fromEntries(Object.entries(ch.niveaux).map(([n, v]) => [n, v.titre])),
  };
}

/**
 * Profil utile au bac blanc : admin ou non, et série. Lit auth-api une seule
 * fois. `null` si la session a expiré (401).
 */
export async function profilBacBlanc(jwt: string | null | undefined): Promise<{ isAdmin: boolean; filiere: string | null } | null> {
  if (!jwt) return { isAdmin: false, filiere: null };
  try {
    const u = (await me(jwt)).user;
    return { isAdmin: !!u.is_admin, filiere: u.bac_filiere ?? null };
  } catch (e) {
    if (e instanceof AuthApiError && e.status === 401) return null;
    return { isAdmin: false, filiere: null };
  }
}

/** Accès au bac blanc pour ce compte (sans appel réseau si la bêta est coupée). */
export function accesBacBlanc(userId: number, isAdmin: boolean): boolean {
  if (betaMode() === "off") return false;
  return hasBetaAccess({ userId, isAdmin });
}
