"use client";

/**
 * Progression du bac blanc côté navigateur : copie locale (localStorage,
 * affichage immédiat et rien de perdu hors ligne) et compte de l'élève
 * (/api/bac-blanc/progres, partagé avec l'appli).
 *
 * Au chargement, la copie locale s'affiche tout de suite, puis la version du
 * compte arrive et les deux sont fusionnées (fusionnerEtats : pour chaque
 * chapitre, la plus avancée). La progression faite avant cette mise à jour,
 * gardée seulement dans le navigateur, part ainsi sur le compte au premier
 * passage. Chaque changement est enregistré en local puis envoyé au serveur.
 */
import { useCallback, useEffect, useRef, useState } from "react";

import { fusionnerEtats, nettoyerEtats, poidsEtat, type EtatChapitre, type Progres } from "@/lib/bac-blanc";

export type Etats = Record<string, EtatChapitre>;

const cle = (userId: number) => `bacup.bacblanc.v1.${userId}`;
const cleChapitre = (userId: number) => `bacup.bacblanc.v1.${userId}.chapitre`;

export function chargerEtats(userId: number): Etats {
  try {
    const brut = window.localStorage.getItem(cle(userId));
    return brut ? nettoyerEtats(JSON.parse(brut)) : {};
  } catch {
    return {};
  }
}

export function sauverEtats(userId: number, etats: Etats) {
  try {
    window.localStorage.setItem(cle(userId), JSON.stringify(etats));
  } catch {
    /* stockage plein ou indisponible : la séance reste en mémoire */
  }
}

export function chargerChapitre(userId: number): string | null {
  try {
    return window.localStorage.getItem(cleChapitre(userId));
  } catch {
    return null;
  }
}

export function sauverChapitre(userId: number, id: string) {
  try {
    window.localStorage.setItem(cleChapitre(userId), id);
  } catch {
    /* sans stockage, le choix vaut pour la visite en cours */
  }
}

async function envoyer(corps: { etats: Etats; chapitre?: string }): Promise<Progres | null> {
  try {
    const r = await fetch("/api/bac-blanc/progres", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(corps),
    });
    return r.ok ? ((await r.json()) as Progres) : null;
  } catch {
    return null;
  }
}

/** Le local contient-il du travail que le serveur n'a pas ? */
function enAvance(local: Etats, serveur: Etats): boolean {
  return Object.entries(local).some(([id, e]) => !serveur[id] || poidsEtat(e) > poidsEtat(serveur[id]));
}

export function useProgresBacBlanc(userId: number) {
  const [etats, setEtats] = useState<Etats | null>(null);
  const [chapitre, setChapitre] = useState<string | null>(null);
  const etatsRef = useRef<Etats>({});

  useEffect(() => {
    let annule = false;
    const local = chargerEtats(userId);
    const choixLocal = chargerChapitre(userId);
    etatsRef.current = local;
    setEtats(local);
    setChapitre(choixLocal);
    (async () => {
      try {
        const r = await fetch("/api/bac-blanc/progres", { cache: "no-store" });
        if (!r.ok || annule) return;
        const serveur = (await r.json()) as Progres;
        const sEtats = nettoyerEtats(serveur.etats);
        // Ce que l'élève a pu faire pendant le chargement compte aussi.
        const courant = etatsRef.current;
        const fusion = fusionnerEtats(sEtats, courant);
        const choix = serveur.chapitre ?? choixLocal;
        etatsRef.current = fusion;
        setEtats(fusion);
        setChapitre(choix);
        sauverEtats(userId, fusion);
        if (choix) sauverChapitre(userId, choix);
        if (enAvance(courant, sEtats) || (!serveur.chapitre && choixLocal)) {
          void envoyer({ etats: courant, chapitre: choixLocal ?? undefined });
        }
      } catch {
        /* hors ligne : on garde la copie locale */
      }
    })();
    return () => {
      annule = true;
    };
  }, [userId]);

  const majChapitre = useCallback(
    (id: string, e: EtatChapitre) => {
      const suivants = { ...etatsRef.current, [id]: e };
      etatsRef.current = suivants;
      setEtats(suivants);
      sauverEtats(userId, suivants);
      void envoyer({ etats: { [id]: e } });
    },
    [userId],
  );

  const choisirChapitre = useCallback(
    (id: string) => {
      setChapitre(id);
      sauverChapitre(userId, id);
      void envoyer({ etats: {}, chapitre: id });
    },
    [userId],
  );

  return { etats, chapitre, majChapitre, choisirChapitre };
}
