/**
 * /entrainement — « Bac blanc quotidien » (bêta) : chaque jour 3 QCM par
 * chapitre, de plus en plus difficiles, et tous les 2 jours 3 exercices sur
 * papier autocorrigés. Invisible tant que BAC_BLANC_BETA est coupé
 * (voir src/lib/bac-blanc.ts).
 */
import { notFound, redirect } from "next/navigation";

import { AuthApiError, me } from "@/lib/auth-api";
import { banqueVisible, betaMode, hasBetaAccess } from "@/lib/bac-blanc";
import { getJwt, getSession } from "@/lib/session";
import { CHAPITRES } from "@/data/bac-blanc";
import EntrainementClient from "./EntrainementClient";

export const metadata = {
  title: "BacUp · Bac blanc du jour (bêta)",
};

export default async function EntrainementPage() {
  const session = await getSession();
  if (!session) redirect("/login?next=/entrainement");
  const jwt = await getJwt();
  let isAdmin = false;
  if (jwt) {
    try {
      isAdmin = !!(await me(jwt)).user.is_admin;
    } catch (e) {
      if (e instanceof AuthApiError && e.status === 401) redirect("/login?next=/entrainement");
    }
  }
  if (!hasBetaAccess({ userId: session.user_id, isAdmin })) notFound();

  // Bêta ouverte à tous : seules les questions relues sont tirées.
  const seulementRelus = betaMode() === "on";
  const chapitres = CHAPITRES.map((ch) => banqueVisible(ch, seulementRelus)).filter((ch) => ch.qcm.length > 0);
  return <EntrainementClient userId={session.user_id} chapitres={chapitres} apercu={!seulementRelus} />;
}
