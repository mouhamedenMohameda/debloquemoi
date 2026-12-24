/**
 * /bac — « Mes annales » : l'élève photographie un exercice et voit le
 * chapitre, les notions, les années où elles sont tombées au bac, les
 * corrections et les cours (chapitres publiés par l'admin uniquement).
 */
import { redirect } from "next/navigation";
import type { Metadata } from "next";

import { AuthApiError, me } from "@/lib/auth-api";
import { getJwt, getSession } from "@/lib/session";

import { GuestBar } from "@/components/GuestBar";
import { pageMetadata } from "@/lib/seo";
import { BacClient } from "./BacClient";

export const metadata: Metadata = pageMetadata({
  title: "Annales bac C et D Mauritanie – Maths corrigées | BacUp",
  description:
    "Annales de maths du bac C et D en Mauritanie : sujets année par année, corrigés détaillés et recherche par photo. Gratuit, sans compte.",
  path: "/bac",
});

export default async function BacPage() {
  const session = await getSession();
  // Sans compte : aperçu gratuit des annales et corrigés vérifiés (aucune IA).
  if (!session) {
    return (
      <>
        <GuestBar />
        <BacClient initialFiliere={null} guest />
      </>
    );
  }
  const jwt = await getJwt();
  let filiere: string | null = null;
  if (jwt) {
    try {
      filiere = (await me(jwt)).user.bac_filiere ?? null;
    } catch (e) {
      if (e instanceof AuthApiError && e.status === 401) redirect("/login?next=/bac");
    }
  }
  return <BacClient initialFiliere={filiere === "C" || filiere === "D" ? filiere : null} />;
}
