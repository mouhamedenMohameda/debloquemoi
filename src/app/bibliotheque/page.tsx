/**
 * /bibliotheque — la Bibliothèque de l'appli sur le site : sujets du bac,
 * cours et olympiades en PDF, plus ceux publiés depuis l'admin. Réservée aux
 * élèves connectés, comme dans l'appli.
 */
import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { AuthApiError, me } from "@/lib/auth-api";
import { ajoutsPublics } from "@/lib/bibliotheque/ajouts";
import { entreesAjouts } from "@/lib/bibliotheque/ajouts-server";
import { NOINDEX } from "@/lib/seo";
import { getJwt, getSession } from "@/lib/session";
import { BibliothequeClient } from "./BibliothequeClient";

export const metadata: Metadata = {
  title: "BacUp · Bibliothèque",
  robots: NOINDEX,
};

export default async function BibliothequePage() {
  const session = await getSession();
  if (!session) redirect("/login?next=/bibliotheque");
  const jwt = await getJwt();
  let filiere: string | null = null;
  if (jwt) {
    try {
      filiere = (await me(jwt)).user.bac_filiere ?? null;
    } catch (e) {
      if (e instanceof AuthApiError && e.status === 401) redirect("/login?next=/bibliotheque");
      // auth-api injoignable : la bibliothèque s'affiche quand même, sans filtre de série.
    }
  }
  // Cours et sujets d'olympiades publiés depuis /admin/bibliotheque.
  const ajouts = ajoutsPublics(await entreesAjouts());
  return <BibliothequeClient filiere={filiere === "C" || filiere === "D" ? filiere : null} ajouts={ajouts} />;
}
