import { redirect } from "next/navigation";

import { AuthApiError, creditsMe } from "@/lib/auth-api";
import { getJwt, getSession } from "@/lib/session";
import HomeClient from "./HomeClient";

export const metadata = {
  title: "Débloque-moi",
};

export default async function Page() {
  const session = await getSession();
  if (!session) redirect("/login");

  // Crédits Débloque-moi : limitent le nombre de photos en attente
  // (1 crédit par photo). En cas d'erreur, on démarre prudemment à 0.
  const jwt = await getJwt();
  const creditsRes = jwt
    ? await creditsMe(jwt).catch((e) => {
        if (!(e instanceof AuthApiError)) console.error("page creditsMe error", e);
        return null;
      })
    : null;

  return <HomeClient userId={session.user_id} credits={creditsRes?.dm_credits ?? 0} />;
}
