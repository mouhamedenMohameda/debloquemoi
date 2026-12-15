import type { ReactNode } from "react";

import { creditsMe } from "@/lib/auth-api";
import { getJwt } from "@/lib/session";
import { AdminNav } from "@/components/AdminNav";

/**
 * Cadre de l'espace admin : les onglets entre les pages admin, montrés
 * seulement à un compte admin (chaque page garde sa propre vérification).
 */
export default async function AdminLayout({ children }: { children: ReactNode }) {
  const jwt = await getJwt();
  const isAdmin = jwt ? await creditsMe(jwt).then((c) => !!c.is_admin, () => false) : false;
  return (
    <>
      {isAdmin && <AdminNav />}
      {children}
    </>
  );
}
