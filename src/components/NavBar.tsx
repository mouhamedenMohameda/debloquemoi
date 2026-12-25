"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  House,
  BookOpenText,
  Books,
  Wallet,
  Gift,
  UserCircle,
  ShieldCheck,
  Target,
  DotsThreeOutline,
  type Icon,
} from "@phosphor-icons/react";

type NavItem = { href: string; label: string; icon: Icon };

function isActive(pathname: string, href: string) {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(href + "/");
}

/** Onglets gardés en priorité dans la barre du bas sur téléphone. */
const DOCK_PRIMARY = ["/", "/entrainement", "/bac", "/topup"];
/** Au-delà de ce nombre d'onglets, la barre du bas regroupe le reste dans « Plus ». */
const DOCK_MAX = 5;

/**
 * Navigation principale.
 * - ordinateur et tablette (md et plus) : pilules dans l'en-tête, icônes
 *   seules jusqu'à xl, icône + libellé à partir de xl (sinon 7 à 8 onglets
 *   ne tiennent pas sur une ligne).
 * - téléphone : barre du bas de 5 cases au plus ; les autres pages sont dans
 *   le menu « Plus », pour que chaque case reste lisible et facile à toucher.
 */
export function NavBar({
  labels,
  isAdmin,
  adminLabel,
  moreLabel,
  dockLabels = {},
  entrainementLabel = null,
}: {
  labels: Record<string, string>;
  isAdmin: boolean;
  adminLabel: string;
  moreLabel: string;
  /** Libellés courts pour la barre du bas (une case fait ~65 px sur un petit téléphone). */
  dockLabels?: Record<string, string>;
  /** Libellé de l'onglet « Entraînement » (bac blanc du jour), ou null s'il est caché. */
  entrainementLabel?: string | null;
}) {
  const pathname = usePathname() ?? "/";
  // Le dock mobile est rendu dans <body> : à l'intérieur du header, le
  // backdrop-filter de celui-ci servirait de repère au `position: fixed`
  // et collerait le dock en haut de l'écran, à moitié caché.
  const [mounted, setMounted] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  const moreRef = useRef<HTMLDivElement>(null);
  useEffect(() => setMounted(true), []);
  // Ferme le menu « Plus » quand on change de page.
  useEffect(() => setMoreOpen(false), [pathname]);
  useEffect(() => {
    if (!moreOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMoreOpen(false);
    };
    const onDown = (e: PointerEvent) => {
      if (moreRef.current && !moreRef.current.contains(e.target as Node)) setMoreOpen(false);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onDown);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onDown);
    };
  }, [moreOpen]);

  const items: NavItem[] = [
    { href: "/", label: labels["/"], icon: House },
    ...(entrainementLabel ? [{ href: "/entrainement", label: entrainementLabel, icon: Target }] : []),
    { href: "/bac", label: labels["/bac"], icon: BookOpenText },
    { href: "/bibliotheque", label: labels["/bibliotheque"], icon: Books },
    { href: "/topup", label: labels["/topup"], icon: Wallet },
    { href: "/referrals", label: labels["/referrals"], icon: Gift },
    { href: "/profile", label: labels["/profile"], icon: UserCircle },
  ];
  if (isAdmin) items.push({ href: "/admin", label: adminLabel, icon: ShieldCheck });

  // Barre du bas : tout tient avec 5 onglets ou moins ; sinon 4 onglets + « Plus ».
  let dock = items;
  let more: NavItem[] = [];
  if (items.length > DOCK_MAX) {
    const keep = new Set(items.filter((i) => DOCK_PRIMARY.includes(i.href)).map((i) => i.href));
    for (const i of items) if (keep.size < DOCK_MAX - 1) keep.add(i.href);
    dock = items.filter((i) => keep.has(i.href));
    more = items.filter((i) => !keep.has(i.href));
  }
  const moreActive = more.some((i) => isActive(pathname, i.href));

  return (
    <>
      {/* Ordinateur et tablette */}
      <nav className="hidden min-w-0 md:block" aria-label="Navigation">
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
                    "press flex items-center gap-1.5 whitespace-nowrap rounded-xl px-2.5 py-2 text-[13px] font-semibold 2xl:px-3",
                    active
                      ? "bg-white text-brand shadow-[0_2px_10px_-4px_rgba(27,27,31,0.25)]"
                      : "text-muted hover:text-ink",
                  ].join(" ")}
                >
                  <Ico size={19} weight={active ? "fill" : "regular"} />
                  <span className="hidden xl:inline">{label}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      {/* Téléphone : barre flottante en bas de l'écran */}
      {mounted && createPortal(
      <nav
        aria-label="Navigation"
        className="fixed inset-x-2 bottom-2 z-40 md:hidden"
        style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
      >
        <div ref={moreRef} className="relative">
          {moreOpen && (
            <ul
              id="nav-plus"
              className="animate-in absolute bottom-full end-0 mb-2 w-60 max-w-full overflow-hidden rounded-[1.4rem] border border-white/60 bg-white/95 p-1.5 shadow-[0_18px_40px_-12px_rgba(27,27,31,0.35)] backdrop-blur-xl"
            >
              {more.map(({ href, label, icon: Ico }) => {
                const active = isActive(pathname, href);
                return (
                  <li key={href}>
                    <Link
                      href={href}
                      aria-current={active ? "page" : undefined}
                      className={[
                        "press flex min-h-12 items-center gap-3 rounded-2xl px-3.5 text-[15px] font-semibold",
                        active ? "bg-brand/10 text-brand" : "text-ink",
                      ].join(" ")}
                    >
                      <Ico size={22} weight={active ? "fill" : "regular"} />
                      {label}
                    </Link>
                  </li>
                );
              })}
            </ul>
          )}
          <ul className="flex items-stretch rounded-[1.6rem] border border-white/60 bg-white/90 p-1 shadow-[0_12px_40px_-12px_rgba(27,27,31,0.35)] backdrop-blur-xl">
            {dock.map(({ href, label, icon: Ico }) => {
              const active = isActive(pathname, href);
              return (
                <li key={href} className="min-w-0 flex-1">
                  <Link
                    href={href}
                    aria-current={active ? "page" : undefined}
                    className="press flex min-h-12 flex-col items-center justify-center gap-0.5 py-1"
                  >
                    <DockIcon Ico={Ico} active={active} />
                    <DockLabel label={dockLabels[href] ?? label} active={active} />
                  </Link>
                </li>
              );
            })}
            {more.length > 0 && (
              <li className="min-w-0 flex-1">
                <button
                  type="button"
                  onClick={() => setMoreOpen((o) => !o)}
                  aria-expanded={moreOpen}
                  aria-controls="nav-plus"
                  className="press flex min-h-12 w-full cursor-pointer flex-col items-center justify-center gap-0.5 py-1"
                >
                  <DockIcon Ico={DotsThreeOutline} active={moreActive || moreOpen} />
                  <DockLabel label={moreLabel} active={moreActive || moreOpen} />
                </button>
              </li>
            )}
          </ul>
        </div>
      </nav>,
      document.body,
      )}
    </>
  );
}

function DockIcon({ Ico, active }: { Ico: Icon; active: boolean }) {
  return (
    <span
      className={[
        "flex h-8 w-11 max-w-full items-center justify-center rounded-2xl transition-colors duration-300",
        active ? "bg-brand/10 text-brand" : "text-muted",
      ].join(" ")}
    >
      <Ico size={22} weight={active ? "fill" : "regular"} />
    </span>
  );
}

function DockLabel({ label, active }: { label: string; active: boolean }) {
  return (
    <span
      className={[
        "block max-w-full truncate px-0.5 text-[11px] font-semibold leading-tight",
        active ? "text-brand" : "text-muted",
      ].join(" ")}
    >
      {label}
    </span>
  );
}
