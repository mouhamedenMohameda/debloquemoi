/**
 * Appli sans compte : série gardée sur le téléphone, invitation au compte et
 * compteur d'exercices. Les règles sont dans lib/inviteCore.ts.
 *
 * - Série : l'élève connecté garde celle de son compte ; sans compte, elle est
 *   gardée ici (AsyncStorage) et reprise à l'inscription.
 * - Invitation : une seule fenêtre pour toute l'appli (components/CompteInvite.tsx),
 *   ouverte quand l'élève sans compte touche l'IA, une vidéo d'abonné, ou
 *   après 3 puis 10 exercices ouverts.
 */
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useCallback, useEffect, useSyncExternalStore } from "react";

import { api, authApi } from "@/lib/api";
import { creditsAnnonces, doitInviter, lireCompteur, lireFiliere, type Filiere, type RaisonInvitation } from "@/lib/inviteCore";
import { useSession } from "@/lib/useSession";

const CLE_FILIERE = "bacup.invite.filiere";
const CLE_COMPTEUR = "bacup.invite.exercices";
const CLE_JOUR_BAC_BLANC = "bacup.invite.bacblanc.jour";

// ── Petit magasin partagé ──────────────────────────────────────────────────

type Etat = { filiere: Filiere | null; filiereLue: boolean; invitation: RaisonInvitation | null; credits: number | null };
let etat: Etat = { filiere: null, filiereLue: false, invitation: null, credits: null };
const abonnes = new Set<() => void>();
function publier(p: Partial<Etat>) {
  etat = { ...etat, ...p };
  for (const f of abonnes) f();
}
const sAbonner = (f: () => void) => {
  abonnes.add(f);
  return () => {
    abonnes.delete(f);
  };
};
const lire = () => etat;

/** L'élève est-il connecté ? Lu par les fonctions appelées hors des écrans (openPdf…). */
let connecte = false;
/** Appelé par useEstInvite : suit la session sans dépendre de React ailleurs. */
function noterConnexion(c: boolean) {
  connecte = c;
}

// ── Série ──────────────────────────────────────────────────────────────────

let lectureFiliere: Promise<Filiere | null> | null = null;
/** Série gardée sur le téléphone (sans compte). */
export function lireFiliereInvite(): Promise<Filiere | null> {
  if (etat.filiereLue) return Promise.resolve(etat.filiere);
  lectureFiliere ??= AsyncStorage.getItem(CLE_FILIERE)
    .catch(() => null)
    .then((v) => {
      const f = lireFiliere(v);
      publier({ filiere: f, filiereLue: true });
      return f;
    });
  return lectureFiliere;
}

/**
 * Série de l'élève : celle du compte s'il est connecté, sinon celle gardée
 * sur le téléphone. `choisir` l'enregistre au bon endroit.
 */
export function useFiliere(): { filiere: Filiere | null; pret: boolean; choisir: (f: Filiere) => Promise<void> } {
  const { user, loading, refresh } = useSession();
  const s = useSyncExternalStore(sAbonner, lire, lire);
  useEffect(() => {
    if (!user) void lireFiliereInvite();
  }, [user]);
  const duCompte = user?.bac_filiere === "C" || user?.bac_filiere === "D" ? user.bac_filiere : null;
  const choisir = useCallback(
    async (f: Filiere) => {
      if (user) {
        await api.post("/api/profile/filiere", { bac_filiere: f });
        refresh().catch(() => undefined);
        return;
      }
      publier({ filiere: f, filiereLue: true });
      await AsyncStorage.setItem(CLE_FILIERE, f).catch(() => undefined);
    },
    [user, refresh],
  );
  if (user) return { filiere: duCompte, pret: true, choisir };
  return { filiere: s.filiere, pret: !loading && s.filiereLue, choisir };
}

// ── Invitation au compte ───────────────────────────────────────────────────

let demandeCredits: Promise<void> | null = null;
function chargerCredits() {
  demandeCredits ??= authApi
    .post<unknown>("/api/auth/signup/config", {})
    .then((r) => publier({ credits: creditsAnnonces(r) }))
    .catch(() => {
      // Hors ligne : on réessaiera à la prochaine invitation.
      demandeCredits = null;
    });
}

/** Ouvre la fenêtre « Crée ton compte ». */
export function demanderCompte(raison: RaisonInvitation): void {
  chargerCredits();
  publier({ invitation: raison });
}

export function fermerInvitation(): void {
  publier({ invitation: null });
}

/** Pour la fenêtre d'invitation (components/CompteInvite.tsx). */
export function useInvitation(): { raison: RaisonInvitation | null; credits: number | null } {
  const s = useSyncExternalStore(sAbonner, lire, lire);
  return { raison: s.invitation, credits: s.credits };
}

/**
 * Sans compte : `true`. Sert aux écrans pour remplacer l'IA par l'invitation.
 * `exiger(raison)` renvoie true si l'élève est connecté, sinon ouvre l'invitation.
 */
export function useEstInvite(): { invite: boolean; exiger: (raison?: RaisonInvitation) => boolean } {
  const { user, loading } = useSession();
  const invite = !loading && !user;
  useEffect(() => {
    noterConnexion(!!user);
  }, [user]);
  const exiger = useCallback(
    (raison: RaisonInvitation = "ia") => {
      if (user) return true;
      demanderCompte(raison);
      return false;
    },
    [user],
  );
  return { invite, exiger };
}

// ── Compteur d'exercices ───────────────────────────────────────────────────

/** Un exercice ouvert sans compte (sujet, corrigé, cours) : au 3e puis au 10e, l'appli propose le compte. */
export async function noterExercice(): Promise<void> {
  if (connecte) return;
  const n = lireCompteur(await AsyncStorage.getItem(CLE_COMPTEUR).catch(() => null)) + 1;
  await AsyncStorage.setItem(CLE_COMPTEUR, String(n)).catch(() => undefined);
  // L'élève peut se connecter pendant ce temps.
  if (!connecte && doitInviter(n)) demanderCompte("progression");
}

/** Bac blanc sans compte : le premier geste de chaque jour compte comme un exercice. */
export async function noterBacBlancDuJour(jour: string): Promise<void> {
  if (connecte) return;
  const dernier = await AsyncStorage.getItem(CLE_JOUR_BAC_BLANC).catch(() => null);
  if (dernier === jour) return;
  await AsyncStorage.setItem(CLE_JOUR_BAC_BLANC, jour).catch(() => undefined);
  await noterExercice();
}

/**
 * À la connexion : le compteur ne sert plus, et la série choisie sans compte
 * passe sur un compte qui n'en a pas encore. Monté une fois (app/_layout.tsx).
 */
export function useRepriseAuCompte(): void {
  const { user, refresh } = useSession();
  const email = user?.email ?? null;
  const sansSerie = !!user && user.bac_filiere !== "C" && user.bac_filiere !== "D";
  useEffect(() => {
    noterConnexion(!!email);
    if (!email) return;
    fermerInvitation();
    void AsyncStorage.multiRemove([CLE_COMPTEUR, CLE_JOUR_BAC_BLANC]).catch(() => undefined);
    if (!sansSerie) return;
    void lireFiliereInvite().then(async (f) => {
      if (!f) return;
      await api.post("/api/profile/filiere", { bac_filiere: f }).catch(() => undefined);
      refresh().catch(() => undefined);
    });
  }, [email, sansSerie, refresh]);
}
