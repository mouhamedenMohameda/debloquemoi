/**
 * Accès serveur au « bac blanc du jour » : qui le voit, et quels chapitres.
 * Partagé par l'Accueil, le menu et la page /entrainement.
 */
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
import { CHAPITRES } from "@/data/bac-blanc";

/** Chapitres jouables pour une série, filtrés selon le mode de la bêta. */
export function chapitresVisibles(filiere: string | null | undefined): ChapitreBanque[] {
  const relus = seulementRelus();
  return chapitresPourFiliere(CHAPITRES, filiere)
    .map((ch) => banqueVisible(ch, relus))
    .filter(banquePrete);
}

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
