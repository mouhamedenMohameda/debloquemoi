/**
 * Header — Server Component.
 *
 * Mobile-first :
 *  - barre fine en haut (logo + crédits + logout) — minimaliste sur mobile
 *  - sous-barre de nav (icônes seules sur mobile, icônes+texte dès sm:)
 *
 * Si pas de session, on ne rend rien (les pages /login et /register ont leur
 * propre layout). Le proxy.ts (middleware) redirige déjà vers /login pour les
 * routes non-publiques.
 */

import Link from "next/link";

import { AuthApiError, creditsMe } from "@/lib/auth-api";
import { getJwt, getSession } from "@/lib/session";
import { getTranslationsServer } from "@/lib/i18n";
import { whatsappContactUrl } from "@/lib/contact";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";
import { LogoutButton } from "@/components/LogoutButton";
import { NavBar } from "@/components/NavBar";
import {
  Coins,
  GraduationCap,
  WarningCircle,
  WhatsappLogo,
} from "@phosphor-icons/react/dist/ssr";

export async function Header() {
  const session = await getSession();
  if (!session) return null;

  // Crédits Débloque-moi + is_admin
  const jwt = await getJwt();
  const [creditsRes, { t, locale }] = await Promise.all([
    jwt
      ? creditsMe(jwt).catch((e) => {
          if (!(e instanceof AuthApiError)) console.error("Header creditsMe error", e);
          return null;
        })
      : Promise.resolve(null),
    getTranslationsServer(),
  ]);

  const credits = creditsRes?.dm_credits ?? null;
  const isAdmin = !!creditsRes?.is_admin;
  const lowCredits = credits !== null && credits < 3;

  const navLabels: Record<string, string> = {
    "/": t.nav.home,
    "/bac": t.nav.annales,
    "/topup": t.nav.topup,
    "/referrals": t.nav.referrals,
    "/profile": t.nav.profile,
  };

  const creditsTitle = locale === "ar"
    ? `${credits ?? 0} رصيد — 1 رصيد = تصحيح أو صورة. اضغط للشحن`
    : `${credits ?? 0} crédit(s) — 1 crédit = 1 correction ou 1 photo. Clique pour recharger`;

  return (
    <header className="sticky top-0 z-30 border-b border-[var(--line)] bg-[var(--background)]/75 backdrop-blur-xl">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-2.5">
        <div className="flex min-w-0 items-center gap-4 lg:gap-6">
          <Link href="/" className="press flex min-w-0 items-center gap-2.5" aria-label="Débloque-moi">
            <span className="bg-brand-grad flex h-9 w-9 shrink-0 items-center justify-center rounded-[0.9rem] text-white shadow-[0_6px_16px_-6px_rgba(91,77,255,0.8)]">
              <GraduationCap size={20} weight="fill" />
            </span>
            <span className="font-display hidden truncate text-[17px] font-extrabold text-ink md:block">
              Débloque-moi
            </span>
          </Link>
          <NavBar labels={navLabels} isAdmin={isAdmin} adminLabel={t.nav.admin} />
        </div>

        <div className="flex shrink-0 items-center gap-1.5">
          {credits !== null && (
            <Link
              href="/topup"
              title={creditsTitle}
              className={[
                "pill press",
                credits === 0
                  ? "bg-red-500/10 text-red-600"
                  : lowCredits
                    ? "bg-sun/20 text-amber-700"
                    : "bg-brand-2/12 text-teal-700",
              ].join(" ")}
            >
              {lowCredits ? <WarningCircle size={16} weight="fill" /> : <Coins size={16} weight="fill" />}
              <span className="tabular-nums">{credits}</span>
            </Link>
          )}

          <a
            href={whatsappContactUrl(t.common.contactWhatsappMsg)}
            target="_blank"
            rel="noopener noreferrer"
            title={t.common.contactUs}
            aria-label={t.common.contactUs}
            className="press flex h-9 w-9 items-center justify-center rounded-full bg-[#25D366] text-white shadow-[0_6px_14px_-6px_rgba(37,211,102,0.9)]"
          >
            <WhatsappLogo size={19} weight="fill" />
          </a>

          <LanguageSwitcher />
          <LogoutButton />
        </div>
      </div>
    </header>
  );
}
