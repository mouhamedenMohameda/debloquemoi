"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const LINKS = [
  { href: "/admin", label: "Recharges", exact: true },
  { href: "/admin/users", label: "Utilisateurs" },
  { href: "/admin/abonnes", label: "Abonnés vidéos" },
  { href: "/admin/qcm", label: "QCM bac blanc" },
  { href: "/admin/chapitres", label: "Chapitres" },
  { href: "/admin/savoir-faire", label: "Savoir-faire" },
  { href: "/admin/exercices", label: "Exercices" },
  { href: "/admin/cours", label: "Cours" },
  { href: "/admin/bibliotheque", label: "Bibliothèque (PDF)" },
  { href: "/admin/videos", label: "Vidéos" },
  { href: "/admin/alertes-cours", label: "Alertes de cours" },
];

/**
 * Onglets de l'espace admin, communs à toutes ses pages. Sur téléphone, la
 * rangée défile de côté au lieu de passer sur plusieurs lignes.
 */
export function AdminNav() {
  const pathname = usePathname() ?? "/admin";
  return (
    <nav aria-label="Espace admin" className="border-b border-[var(--line)] bg-white/60">
      <ul className="mx-auto flex max-w-7xl gap-1.5 overflow-x-auto px-4 py-2 [scrollbar-width:none]">
        {LINKS.map(({ href, label, exact }) => {
          const active = exact ? pathname === href : pathname === href || pathname.startsWith(href + "/");
          return (
            <li key={href} className="shrink-0">
              <Link
                href={href}
                aria-current={active ? "page" : undefined}
                className={[
                  "press inline-flex min-h-9 items-center whitespace-nowrap rounded-full px-3.5 text-[13px] font-semibold",
                  active ? "bg-ink text-white" : "bg-white text-ink ring-1 ring-[var(--line)] hover:bg-ink/[0.04]",
                ].join(" ")}
              >
                {label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
