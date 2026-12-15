import { redirect } from "next/navigation";

import { AuthApiError, creditsMe, me } from "@/lib/auth-api";
import { betaMode, hasBetaAccess } from "@/lib/guided-chat";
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
  let guidedBeta = false;
  if (betaMode() !== "off") {
    let isAdmin = false;
    if (betaMode() === "admin" && jwt) {
      isAdmin = await me(jwt)
        .then((r) => !!r.user.is_admin)
        .catch(() => false);
    }
    guidedBeta = hasBetaAccess({ userId: session.user_id, isAdmin });
  }

  return (
    <HomeClient userId={session.user_id} credits={creditsRes?.dm_credits ?? 0} guidedBeta={guidedBeta} />
  );
}
