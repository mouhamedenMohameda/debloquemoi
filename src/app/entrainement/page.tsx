/**
 * /entrainement — « Bac blanc du jour » : chaque jour 3 QCM sur le chapitre
 * choisi, de plus en plus difficiles, et tous les 2 jours 3 exercices sur
 * papier autocorrigés. Invisible tant que BAC_BLANC_BETA est coupé
 * (voir src/lib/bac-blanc.ts).
 */
import { notFound, redirect } from "next/navigation";

import { seulementRelus } from "@/lib/bac-blanc";
import { accesBacBlanc, chapitresVisibles, profilBacBlanc } from "@/lib/bac-blanc-acces";
import { getJwt, getSession } from "@/lib/session";
import EntrainementClient from "./EntrainementClient";

export const metadata = {
  title: "BacUp · Bac blanc du jour",
};

export default async function EntrainementPage() {
  const session = await getSession();
  if (!session) redirect("/login?next=/entrainement");
  const profil = await profilBacBlanc(await getJwt());
  if (!profil) redirect("/login?next=/entrainement");
  if (!accesBacBlanc(session.user_id, profil.isAdmin)) notFound();

  // Seuls les chapitres du programme de la série, et (bêta ouverte à tous)
  // seulement les questions relues.
  const chapitres = await chapitresVisibles(profil.filiere);
  return <EntrainementClient userId={session.user_id} chapitres={chapitres} apercu={!seulementRelus()} />;
}
