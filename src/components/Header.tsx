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
import { accesBacBlanc } from "@/lib/bac-blanc-acces";
import { BrandMark, BrandName } from "@/components/BrandMark";
import {
  Coins,
  WarningCircle,
  WhatsappLogo,
} from "@phosphor-icons/react/dist/ssr";

export async function Header() {
  const session = await getSession();
  if (!session) return null;

  // Crédits BacUp + is_admin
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
  // Onglet « Entraînement » (bac blanc du jour) quand la bêta est ouverte à ce compte.
  const entrainementLabel = accesBacBlanc(session.user_id, isAdmin)
    ? locale === "ar"
      ? "تدريب"
      : "Entraînement"
    : null;
  const lowCredits = credits !== null && credits < 3;

  const navLabels: Record<string, string> = {
    "/": t.nav.home,
    "/bac": t.nav.annales,
    "/bibliotheque": t.nav.library,
    "/topup": t.nav.topup,
    "/referrals": t.nav.referrals,
    "/profile": t.nav.profile,
  };

  const creditsTitle = locale === "ar"
    ? `${credits ?? 0} رصيد — 1 رصيد = تصحيح أو صورة. اضغط للشحن`
    : `${credits ?? 0} crédit(s) — 1 crédit = 1 correction ou 1 photo. Clique pour recharger`;

  return (
    <header className="sticky top-0 z-30 border-b border-[var(--line)] bg-[var(--background)]/75 backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-2.5">
        <div className="flex min-w-0 items-center gap-3 lg:gap-5">
          <Link href="/" className="press flex shrink-0 items-center gap-2.5" aria-label="BacUp">
            <span className="bg-brand flex h-9 w-9 shrink-0 items-center justify-center rounded-[0.9rem] shadow-[0_6px_16px_-6px_rgba(194,65,12,0.8)]">
              <BrandMark size={20} />
            </span>
            {/* Le nom s'affiche quand il y a la place : téléphone large (le menu est en bas),
                puis à partir de lg à côté des onglets. */}
            <BrandName className="font-display hidden whitespace-nowrap text-[17px] font-extrabold text-ink min-[400px]:block md:hidden lg:block" />
          </Link>
          <NavBar
            labels={navLabels}
            isAdmin={isAdmin}
            adminLabel={t.nav.admin}
            moreLabel={locale === "ar" ? "المزيد" : "Plus"}
            dockLabels={
              locale === "ar"
                ? { "/topup": "شحن" }
                : { "/entrainement": "Bac blanc", "/bac": "Annales" }
            }
            entrainementLabel={entrainementLabel}
          />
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
                    : "bg-brand-2/12 text-green-800",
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
