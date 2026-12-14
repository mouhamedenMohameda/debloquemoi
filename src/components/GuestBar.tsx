import Link from "next/link";
import { GraduationCap, UserPlus } from "@phosphor-icons/react/dist/ssr";

import { LanguageSwitcher } from "@/components/LanguageSwitcher";
import { getTranslationsServer } from "@/lib/i18n";

/** En-tête des pages publiques (aperçu gratuit) pour un visiteur sans compte. */
export async function GuestBar() {
  const { locale } = await getTranslationsServer();
  const ar = locale === "ar";
  return (
    <header className="sticky top-0 z-30 border-b border-[var(--line)] bg-[var(--background)]/75 backdrop-blur-xl">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-2.5">
        <Link href="/landing" className="press flex items-center gap-2.5" aria-label="Débloque-moi">
          <span className="bg-brand-grad flex h-9 w-9 items-center justify-center rounded-[0.9rem] text-white shadow-[0_6px_16px_-6px_rgba(91,77,255,0.8)]">
            <GraduationCap size={20} weight="fill" />
          </span>
          <span className="font-display hidden text-[17px] font-extrabold text-ink sm:block">Débloque-moi</span>
        </Link>
        <div className="flex items-center gap-1.5">
          <LanguageSwitcher />
          <Link href="/login" className="press rounded-full px-3 py-2 text-sm font-semibold text-muted hover:text-ink">
            {ar ? "دخول" : "Connexion"}
          </Link>
          <Link href="/register" className="btn-brand !rounded-full !px-4 !py-2 !text-sm">
            <UserPlus size={16} weight="bold" />
            {ar ? "اطلب حسابا" : "Demander un compte"}
          </Link>
        </div>
      </div>
    </header>
  );
}
