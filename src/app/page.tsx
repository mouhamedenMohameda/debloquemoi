import type { Metadata } from "next";

import { AuthApiError, creditsMe } from "@/lib/auth-api";
import { betaMode, hasBetaAccess } from "@/lib/guided-chat";
import { betaMode as bacBlancMode } from "@/lib/bac-blanc";
import { accesBacBlanc, chapitresVisibles, profilBacBlanc, resumeChapitre } from "@/lib/bac-blanc-acces";
import { getJwt, getSession } from "@/lib/session";
import { JsonLd } from "@/components/JsonLd";
import { LandingPage } from "@/components/landing/LandingPage";
import { pageMetadata, SITE_NAME, SITE_URL } from "@/lib/seo";
import HomeClient from "./HomeClient";

const TITLE = "BacUp – Maths bac C et D Mauritanie : annales corrigées et indices";
const DESCRIPTION =
  "Annales corrigées du bac C et D de Mauritanie en maths, gratuites. Photographie ton exercice : un indice d'abord, puis la correction étape par étape.";

// « / » : la présentation pour un visiteur (et Google), l'appli pour un élève connecté.
export async function generateMetadata(): Promise<Metadata> {
  if (await getSession()) return { title: "BacUp" };
  return pageMetadata({ title: TITLE, description: DESCRIPTION, path: "/" });
}

const SITE_LD = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": `${SITE_URL}/#organization`,
      name: SITE_NAME,
      url: SITE_URL,
      logo: `${SITE_URL}/icon.png`,
    },
    {
      "@type": "WebSite",
      "@id": `${SITE_URL}/#website`,
      name: SITE_NAME,
      url: SITE_URL,
      inLanguage: "fr",
      publisher: { "@id": `${SITE_URL}/#organization` },
    },
  ],
};

export default async function Page() {
  const session = await getSession();
  if (!session) {
    return (
      <>
        <JsonLd data={SITE_LD} />
        <LandingPage />
      </>
    );
  }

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
