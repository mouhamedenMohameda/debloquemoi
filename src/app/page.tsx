import { redirect } from "next/navigation";

import { AuthApiError, creditsMe } from "@/lib/auth-api";
import { betaMode, hasBetaAccess } from "@/lib/guided-chat";
import { betaMode as bacBlancMode } from "@/lib/bac-blanc";
import { accesBacBlanc, chapitresVisibles, profilBacBlanc, resumeChapitre } from "@/lib/bac-blanc-acces";
import { getJwt, getSession } from "@/lib/session";
import HomeClient from "./HomeClient";

export const metadata = {
  title: "BacUp",
};

export default async function Page() {
  const session = await getSession();
  if (!session) redirect("/login");

  // Crédits BacUp : limitent le nombre de photos en attente
  // (1 crédit par photo). En cas d'erreur, on démarre prudemment à 0.
  const jwt = await getJwt();
  const creditsRes = jwt
    ? await creditsMe(jwt).catch((e) => {
        if (!(e instanceof AuthApiError)) console.error("page creditsMe error", e);
        return null;
      })
    : null;

  // Bêta « Réponse guidée » : coupée par défaut ; en mode « admin », on lit le profil.
  // Bac blanc du jour : on lit aussi la série pour proposer les bons chapitres.
  // Le profil n'est lu qu'une fois, et seulement si l'une des deux le demande.
  const besoinProfil = betaMode() === "admin" || bacBlancMode() !== "off";
  const profil = besoinProfil ? await profilBacBlanc(jwt) : null;
  const isAdmin = profil?.isAdmin ?? false;

  const guidedBeta = betaMode() !== "off" && hasBetaAccess({ userId: session.user_id, isAdmin });

  let bacBlanc: { chapitres: ReturnType<typeof resumeChapitre>[]; filiere: string | null } | null = null;
  if (accesBacBlanc(session.user_id, isAdmin)) {
    const filiere = profil?.filiere ?? null;
    bacBlanc = { chapitres: (await chapitresVisibles(filiere)).map(resumeChapitre), filiere };
  }

  return (
    <HomeClient
      userId={session.user_id}
      credits={creditsRes?.dm_credits ?? 0}
      guidedBeta={guidedBeta}
      bacBlanc={bacBlanc}
    />
  );
}
