"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  House,
  BookOpenText,
  Wallet,
  Gift,
  UserCircle,
  ShieldCheck,
  Target,
  type Icon,
} from "@phosphor-icons/react";

type NavItem = { href: string; label: string; icon: Icon };

function isActive(pathname: string, href: string) {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(href + "/");
}

/**
 * Navigation principale.
 * - desktop : pilules segmentées dans le header
 * - mobile  : barre flottante en bas, icônes + libellé court
 */
export function NavBar({
  labels,
  isAdmin,
  adminLabel,
  entrainementLabel = null,
}: {
  labels: Record<string, string>;
  isAdmin: boolean;
  adminLabel: string;
  /** Libellé de l'onglet « Entraînement » (bac blanc du jour), ou null s'il est caché. */
  entrainementLabel?: string | null;
}) {
  const pathname = usePathname() ?? "/";
  // Le dock mobile est rendu dans <body> : à l'intérieur du header, le
  // backdrop-filter de celui-ci servirait de repère au `position: fixed`
  // et collerait le dock en haut de l'écran, à moitié caché.
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  const items: NavItem[] = [
    { href: "/", label: labels["/"], icon: House },
    ...(entrainementLabel ? [{ href: "/entrainement", label: entrainementLabel, icon: Target }] : []),
    { href: "/bac", label: labels["/bac"], icon: BookOpenText },
    { href: "/topup", label: labels["/topup"], icon: Wallet },
    { href: "/referrals", label: labels["/referrals"], icon: Gift },
    { href: "/profile", label: labels["/profile"], icon: UserCircle },
  ];
  if (isAdmin) items.push({ href: "/admin", label: adminLabel, icon: ShieldCheck });

  return (
    <>
      {/* Desktop */}
      <nav className="hidden sm:block" aria-label="Navigation">
        <ul className="flex items-center gap-1 rounded-2xl bg-ink/[0.04] p-1">
          {items.map(({ href, label, icon: Ico }) => {
            const active = isActive(pathname, href);
            return (
              <li key={href}>
                <Link
                  href={href}
                  title={label}
                  aria-label={label}
                  aria-current={active ? "page" : undefined}
                  className={[
                    "press flex items-center gap-1.5 rounded-xl px-3 py-2 text-[13px] font-semibold",
                    active
                      ? "bg-white text-brand shadow-[0_2px_10px_-4px_rgba(27, 27, 31,0.25)]"
                      : "text-muted hover:text-ink",
                  ].join(" ")}
                >
                  <Ico size={19} weight={active ? "fill" : "regular"} />
                  <span className="hidden lg:inline">{label}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      {/* Mobile : dock flottant, en bas de l'écran */}
      {mounted && createPortal(
      <nav
        aria-label="Navigation"
        className="fixed inset-x-3 bottom-3 z-40 sm:hidden"
        style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
      >
        <ul className="flex items-center justify-around rounded-[1.6rem] border border-white/60 bg-white/85 px-1.5 py-1.5 shadow-[0_12px_40px_-12px_rgba(27, 27, 31,0.35)] backdrop-blur-xl">
          {items.map(({ href, label, icon: Ico }) => {
            const active = isActive(pathname, href);
            return (
              <li key={href} className="flex-1">
                <Link
                  href={href}
                  aria-label={label}
                  aria-current={active ? "page" : undefined}
                  className="press flex flex-col items-center gap-0.5 py-1"
                >
                  <span
                    className={[
                      "flex h-9 w-12 items-center justify-center rounded-2xl transition-colors duration-300",
                      active ? "bg-brand/10 text-brand" : "text-muted",
                    ].join(" ")}
                  >
                    <Ico size={22} weight={active ? "fill" : "regular"} />
                  </span>
                  <span
                    className={[
                      "max-w-full truncate px-0.5 text-[10px] font-semibold",
                      active ? "text-brand" : "text-muted",
                    ].join(" ")}
                  >
                    {label}
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>,
      document.body,
      )}
    </>
  );
}
