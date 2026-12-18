import type { Metadata } from "next";

import { NOINDEX } from "@/lib/seo";

// Connexion, inscription, mot de passe : pages utiles aux élèves, pas à Google.
export const metadata: Metadata = { robots: NOINDEX };

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return children;
}
