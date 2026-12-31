/**
 * Bac blanc du jour dans l'appli : les chapitres publiés viennent du serveur
 * (GET /api/bac-blanc), comme sur le site. Un chapitre ajouté par l'admin
 * apparaît donc sans nouvelle version de l'appli.
 *
 * La progression est sur le compte de l'élève (/api/bac-blanc/progres),
 * partagée avec le site. L'appli en garde une copie (AsyncStorage) pour
 * s'afficher tout de suite et ne rien perdre hors ligne. Au chargement, la
 * copie et le compte sont fusionnés (fusionnerEtats : pour chaque chapitre,
 * la plus avancée), puis chaque changement est enregistré en local et envoyé.
 *
 * L'état vit dans ce module, partagé par la carte de l'Accueil et l'onglet
 * Entraînement (useSyncExternalStore).
 *
 * Sans compte : les chapitres de la série choisie sur le téléphone, et la
 * progression gardée seulement sur le téléphone (clé INVITE). À la première
 * connexion, cette progression est fusionnée avec celle du compte, puis
 * effacée du téléphone.
 */
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useCallback, useEffect, useSyncExternalStore } from "react";

import { api } from "@/lib/api";
import {
  jourDe,
  fusionnerEtats,
  nettoyerEtats,
  poidsEtat,
  type ChapitreBanque,
  type EtatChapitre,
  type Filiere,
  type Progres,
} from "@/lib/bacBlanc";
import { lireFiliereInvite, noterBacBlancDuJour, useFiliere } from "@/lib/invite";
import { useSession } from "@/lib/useSession";

export type Etats = Record<string, EtatChapitre>;

export type Banque = {
  /** false : bêta pas ouverte à ce compte (ou serveur pas encore à jour). */
  acces: boolean;
  filiere: Filiere | null;
  /** Mode admin : questions pas encore relues comprises. */
  apercu: boolean;
  chapitres: ChapitreBanque[];
};

type Etat = {
  cle: string | null;
  banque: Banque | null;
  etats: Etats | null;
  chapitre: string | null;
};

const VIDE: Etat = { cle: null, banque: null, etats: null, chapitre: null };
let etat: Etat = VIDE;
const abonnes = new Set<() => void>();
let dernierChargement = 0;
let enCours: Promise<void> | null = null;

function publier(p: Partial<Etat>) {
  etat = { ...etat, ...p };
  for (const f of abonnes) f();
}

/** Clé de l'élève sans compte (aucune adresse ne peut s'écrire ainsi). */
export const INVITE = "__invite__";

const cleEtats = (email: string) => `bacup.bacblanc.v1.${email}`;
const cleChapitre = (email: string) => `bacup.bacblanc.v1.${email}.chapitre`;
const cleBanque = (email: string) => `bacup.bacblanc.v1.${email}.banque`;
const cleVersion = (email: string) => `bacup.bacblanc.v1.${email}.banque.etag`;

async function lireJson(cle: string): Promise<unknown> {
  try {
    const brut = await AsyncStorage.getItem(cle);
    return brut ? JSON.parse(brut) : null;
  } catch {
    return null;
  }
}

function ecrire(cle: string, valeur: string) {
  AsyncStorage.setItem(cle, valeur).catch(() => {
    /* stockage plein : la séance reste en mémoire et sur le compte */
  });
}

async function envoyer(corps: { etats: Etats; chapitre?: string }): Promise<void> {
  try {
    await api.put<Progres>("/api/bac-blanc/progres", corps);
  } catch {
    /* hors ligne : la copie locale repartira au prochain chargement */
  }
}

/** La copie locale contient-elle du travail que le compte n'a pas ? */
function enAvance(local: Etats, serveur: Etats): boolean {
  return Object.entries(local).some(([id, e]) => !serveur[id] || poidsEtat(e) > poidsEtat(serveur[id]));
}

function banqueValide(x: unknown): Banque | null {
  if (!x || typeof x !== "object") return null;
  const b = x as Partial<Banque>;
  if (typeof b.acces !== "boolean" || !Array.isArray(b.chapitres)) return null;
  return {
    acces: b.acces,
    filiere: b.filiere === "C" || b.filiere === "D" ? b.filiere : null,
    apercu: !!b.apercu,
    chapitres: b.chapitres,
  };
}

async function charger(email: string): Promise<void> {
  if (etat.cle !== email) {
    // Autre compte : on repart de sa copie locale.
    publier({ ...VIDE, cle: email });
    const [local, choix, banque] = await Promise.all([
      lireJson(cleEtats(email)),
      AsyncStorage.getItem(cleChapitre(email)).catch(() => null),
      lireJson(cleBanque(email)),
    ]);
    if (etat.cle !== email) return;
    publier({ etats: nettoyerEtats(local), chapitre: choix, banque: banqueValide(banque) });
  }

  // Chapitres publiés.
  try {
    // Banque déjà sur le téléphone : le site ne la renvoie que si elle a changé.
    const version = etat.banque?.acces ? await AsyncStorage.getItem(cleVersion(email)).catch(() => null) : null;
    // Sans compte : la série vient du téléphone.
    const filiere = email === INVITE ? await lireFiliereInvite() : null;
    const chemin = email === INVITE ? `/api/bac-blanc${filiere ? `?filiere=${filiere}` : ""}` : "/api/bac-blanc";
    const { data, etag } = await api.getIfChanged<Banque>(chemin, version);
    const b = banqueValide(data);
    if (b && etat.cle === email) {
      publier({ banque: b });
      // La version n'est notée qu'une fois la banque enregistrée.
      AsyncStorage.removeItem(cleVersion(email))
        .then(() => AsyncStorage.setItem(cleBanque(email), JSON.stringify(b)))
        .then(() => (etag ? AsyncStorage.setItem(cleVersion(email), etag) : undefined))
        .catch(() => undefined);
    }
  } catch {
    // Serveur pas encore à jour (404) ou hors ligne : on garde ce qu'on a ;
    // sans rien en mémoire, la carte reste cachée.
    if (etat.cle === email && !etat.banque) publier({ banque: { acces: false, filiere: null, apercu: false, chapitres: [] } });
  }
  if (etat.cle !== email || !etat.banque?.acces) return;
  // Sans compte : la copie du téléphone est la seule progression.
  if (email === INVITE) return;

  // Fait sans compte sur ce téléphone : repris sur le compte (une fois).
  const faitSansCompte = nettoyerEtats(await lireJson(cleEtats(INVITE)));
  const repris = Object.keys(faitSansCompte).length > 0;
  if (repris && etat.cle === email) {
    const fusion = fusionnerEtats(etat.etats ?? {}, faitSansCompte);
    publier({ etats: fusion });
    ecrire(cleEtats(email), JSON.stringify(fusion));
  }

  // Progression du compte, fusionnée avec la copie de l'appareil.
  try {
    const serveur = await api.get<Progres>("/api/bac-blanc/progres");
    if (etat.cle !== email) return;
    const sEtats = nettoyerEtats(serveur?.etats);
    const courant = etat.etats ?? {};
    const choixLocal = etat.chapitre;
    const fusion = fusionnerEtats(sEtats, courant);
    const choix = serveur?.chapitre ?? choixLocal;
    publier({ etats: fusion, chapitre: choix });
    ecrire(cleEtats(email), JSON.stringify(fusion));
    if (choix) ecrire(cleChapitre(email), choix);
    if (enAvance(courant, sEtats) || (!serveur?.chapitre && choixLocal)) {
      void envoyer({ etats: courant, chapitre: choixLocal ?? undefined });
    }
    // Reprise faite (le compte a la copie fusionnée) : le téléphone oublie la progression sans compte.
    if (repris) {
      AsyncStorage.multiRemove([cleEtats(INVITE), cleChapitre(INVITE), cleBanque(INVITE), cleVersion(INVITE)]).catch(() => undefined);
    }
  } catch {
    /* hors ligne : la copie locale suffit */
  }
}

/**
 * Recharge les chapitres et la progression (au plus une fois toutes les
 * 30 secondes, sauf `force`). Appelé à l'ouverture de l'Accueil et de
 * l'onglet, pour voir un nouveau chapitre ou ce qui a été fait sur le site.
 */
export function rechargerBacBlanc(email: string, force = false): Promise<void> {
  if (enCours) return enCours;
  if (!force && etat.cle === email && Date.now() - dernierChargement < 30_000) return Promise.resolve();
  dernierChargement = Date.now();
  enCours = charger(email).finally(() => {
    enCours = null;
  });
  return enCours;
}

function sAbonner(f: () => void) {
  abonnes.add(f);
  return () => {
    abonnes.delete(f);
  };
}

const lire = () => etat;

export function useBacBlanc() {
  const { user, loading } = useSession();
  // Sans compte (session lue, personne de connecté) : progression sur le téléphone.
  const email = user?.email ?? (loading ? null : INVITE);
  const invite = email === INVITE;
  const { filiere } = useFiliere();
  const s = useSyncExternalStore(sAbonner, lire, lire);

  useEffect(() => {
    if (email) void rechargerBacBlanc(email);
  }, [email]);

  // Sans compte : une autre série, d'autres chapitres.
  useEffect(() => {
    if (invite && filiere) void rechargerBacBlanc(INVITE, true);
  }, [invite, filiere]);

  const recharger = useCallback((force = false) => (email ? rechargerBacBlanc(email, force) : Promise.resolve()), [email]);

  const majChapitre = useCallback(
    (id: string, e: EtatChapitre) => {
      if (!email || etat.cle !== email) return;
      const suivants = { ...(etat.etats ?? {}), [id]: e };
      publier({ etats: suivants });
      ecrire(cleEtats(email), JSON.stringify(suivants));
      if (email === INVITE) {
        // Compte un exercice par jour de bac blanc (invitation au compte au 3e).
        void noterBacBlancDuJour(jourDe(new Date()));
        return;
      }
      void envoyer({ etats: { [id]: e } });
    },
    [email],
  );

  const choisirChapitre = useCallback(
    (id: string) => {
      if (!email || etat.cle !== email) return;
      publier({ chapitre: id });
      ecrire(cleChapitre(email), id);
      if (email !== INVITE) void envoyer({ etats: {}, chapitre: id });
    },
    [email],
  );

  const pret = !!email && s.cle === email;
  return {
    banque: pret ? s.banque : null,
    etats: pret ? s.etats : null,
    chapitre: pret ? s.chapitre : null,
    recharger,
    majChapitre,
    choisirChapitre,
  };
}
