import Link from "next/link";
import { UserPlus } from "@phosphor-icons/react/dist/ssr";
import { BrandMark, BrandName } from "@/components/BrandMark";

import { LanguageSwitcher } from "@/components/LanguageSwitcher";
import { getTranslationsServer } from "@/lib/i18n";

/** En-tête des pages publiques (aperçu gratuit) pour un visiteur sans compte. */
export async function GuestBar() {
  const { locale } = await getTranslationsServer();
  const ar = locale === "ar";
  return (
    <header className="sticky top-0 z-30 border-b border-[var(--line)] bg-[var(--background)]/75 backdrop-blur-xl">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-2.5">
        <Link href="/landing" className="press flex shrink-0 items-center gap-2.5" aria-label="BacUp">
          <span className="bg-brand flex h-9 w-9 items-center justify-center rounded-[0.9rem] shadow-[0_6px_16px_-6px_rgba(194,65,12,0.8)]">
            <BrandMark size={20} />
          </span>
          <BrandName className="font-display hidden text-[17px] font-extrabold text-ink sm:block" />
        </Link>
        <div className="flex items-center gap-1.5">
          <LanguageSwitcher />
          <Link href="/login" className="press whitespace-nowrap rounded-full px-2.5 py-2 text-sm font-semibold text-muted hover:text-ink sm:px-3">
            {ar ? "دخول" : "Connexion"}
          </Link>
          <Link href="/register" className="btn-brand whitespace-nowrap !rounded-full !px-4 !py-2 !text-sm">
            <UserPlus size={16} weight="bold" />
            {/* Libellé court sur petit téléphone : le bouton reste sur une ligne. */}
            <span className="hidden min-[420px]:inline">{ar ? "اطلب حسابا" : "Demander un compte"}</span>
            <span className="min-[420px]:hidden">{ar ? "حساب" : "S'inscrire"}</span>
          </Link>
        </div>
      </div>
    </header>
  );
}
