/**
 * Header — Server Component.
 *
 * Mobile-first :
 *  - barre fine en haut (logo + MRU + logout) — minimaliste sur mobile
 *  - sous-barre de nav (icônes seules sur mobile, icônes+texte dès sm:)
 *
 * Si pas de session, on ne rend rien (les pages /login et /register ont leur
 * propre layout). Le proxy.ts (middleware) redirige déjà vers /login pour les
 * routes non-publiques.
 */

import Link from "next/link";

import { AuthApiError, creditsMe, walletInfo } from "@/lib/auth-api";
import { getJwt, getSession } from "@/lib/session";
import { getTranslationsServer } from "@/lib/i18n";
import { whatsappContactUrl } from "@/lib/contact";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";
import { LogoutButton } from "@/components/LogoutButton";
import { NavBar } from "@/components/NavBar";
import {
  Coins,
  Gift,
  GraduationCap,
  Prohibit,
  WarningCircle,
  WhatsappLogo,
} from "@phosphor-icons/react/dist/ssr";

function formatMRU(value: number): string {
  return value.toLocaleString("fr-FR", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

function formatExpiresIn(iso: string | null, locale: string): string | null {
  if (!iso) return null;
  const t = new Date(iso).getTime();
  const ms = t - Date.now();
  if (ms <= 0) return null;
  const h = Math.floor(ms / 3_600_000);
  if (h >= 1) return locale === "ar" ? `${h} ساعة متبقية` : `${h}h restantes`;
  const m = Math.max(1, Math.floor(ms / 60_000));
  return locale === "ar" ? `${m} دقيقة متبقية` : `${m}min restantes`;
}

export async function Header() {
  const session = await getSession();
  if (!session) return null;

  // Fetch en parallèle : solde MRU (S2S) + credits/me (free hints + is_admin)
  const jwt = await getJwt();
  const [walletRes, creditsRes, { t, locale }] = await Promise.all([
    walletInfo(session.user_id).catch((e) => {
      if (!(e instanceof AuthApiError)) console.error("Header walletInfo error", e);
      return null;
    }),
    jwt
      ? creditsMe(jwt).catch((e) => {
          if (!(e instanceof AuthApiError)) console.error("Header creditsMe error", e);
          return null;
        })
      : Promise.resolve(null),
    getTranslationsServer(),
  ]);

  const balanceMru = walletRes?.balance_mru ?? null;
  const blockedReason = walletRes?.blocked_reason ?? null;
  const isAdmin = !!creditsRes?.is_admin;
  const freeHintsRemaining = creditsRes?.free_hints_remaining ?? 0;
  const freeHintsExpires = creditsRes?.free_hints_expires_at ?? null;
  const freeHintsActive = freeHintsRemaining > 0;
  const lowBalance = balanceMru !== null && balanceMru < 1;

  const navLabels: Record<string, string> = {
    "/": t.nav.home,
    "/bac": t.nav.annales,
    "/topup": t.nav.topup,
    "/referrals": t.nav.referrals,
    "/profile": t.nav.profile,
  };

  const formattedBlockedReason = blockedReason 
    ? (locale === "ar" ? `${t.topup.blockedReason} ${blockedReason}` : `${t.nav.blocked} : ${blockedReason}`)
    : null;

  const walletTitle = formattedBlockedReason ?? (locale === "ar" 
    ? "رصيد محفظتك — اضغط للشحن" 
    : "Solde de ton portefeuille — clique pour recharger");

  const freeHintsTitle = locale === "ar"
    ? `لديك ${freeHintsRemaining} تصحيحات مجانية${
        formatExpiresIn(freeHintsExpires, locale)
          ? ` — ${formatExpiresIn(freeHintsExpires, locale)}`
          : ""
      }`
    : `Tu as ${freeHintsRemaining} corrections gratuites${
        formatExpiresIn(freeHintsExpires, locale)
          ? ` — ${formatExpiresIn(freeHintsExpires, locale)}`
          : ""
      }`;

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
          {balanceMru !== null && (
            <Link
              href="/topup"
              title={walletTitle}
              className={[
                "pill press",
                blockedReason
                  ? "bg-red-500/10 text-red-600"
                  : lowBalance
                    ? "bg-sun/20 text-amber-700"
                    : "bg-brand-2/12 text-teal-700",
              ].join(" ")}
            >
              {blockedReason ? (
                <Prohibit size={16} weight="fill" />
              ) : lowBalance ? (
                <WarningCircle size={16} weight="fill" />
              ) : (
                <Coins size={16} weight="fill" />
              )}
              <span className="tabular-nums">{formatMRU(balanceMru)}</span>
              <span className="opacity-70">{t.nav.mru}</span>
            </Link>
          )}

          {freeHintsActive && (
            <Link
              href="/profile"
              title={freeHintsTitle}
              className="pill press bg-brand/10 text-brand"
            >
              <Gift size={16} weight="fill" />
              <span className="tabular-nums">{freeHintsRemaining}</span>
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
