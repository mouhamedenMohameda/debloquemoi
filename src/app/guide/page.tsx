/**
 * /guide — « Réponse guidée » (bêta) : photo d'exercice → courte discussion.
 * Invisible tant que GUIDED_CHAT_BETA est coupé (voir src/lib/guided-chat.ts).
 */
import { notFound, redirect } from "next/navigation";

import { AuthApiError, creditsMe, me } from "@/lib/auth-api";
import { hasBetaAccess } from "@/lib/guided-chat";
import { getJwt, getSession } from "@/lib/session";
import GuideClient from "./GuideClient";

export const metadata = {
  title: "BacUp · Réponse guidée (bêta)",
};

export default async function GuidePage() {
  const session = await getSession();
  if (!session) redirect("/login?next=/guide");
  const jwt = await getJwt();
  let isAdmin = false;
  if (jwt) {
    try {
      isAdmin = !!(await me(jwt)).user.is_admin;
    } catch (e) {
      if (e instanceof AuthApiError && e.status === 401) redirect("/login?next=/guide");
    }
  }
  if (!hasBetaAccess({ userId: session.user_id, isAdmin })) notFound();
  const credits = jwt ? ((await creditsMe(jwt).catch(() => null))?.dm_credits ?? 0) : 0;
  return <GuideClient credits={credits} />;
}
