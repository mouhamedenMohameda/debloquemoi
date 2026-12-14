"use client";

import { Translate } from "@phosphor-icons/react";
import { useTranslation } from "./LanguageProvider";

export function LanguageSwitcher() {
  const { locale, setLocale } = useTranslation();

  return (
    <button
      type="button"
      onClick={() => setLocale(locale === "fr" ? "ar" : "fr")}
      title={locale === "fr" ? "Passer en Arabe / تحويل إلى العربية" : "Passer en Français / التحويل للفرنسية"}
      className="press flex h-9 cursor-pointer items-center gap-1 rounded-full border border-[var(--line)] bg-white/90 px-2.5 text-[12px] font-bold text-ink shadow-[var(--shadow-soft)]"
    >
      <Translate size={17} weight="bold" className="text-brand" />
      <span>{locale === "fr" ? "ع" : "FR"}</span>
    </button>
  );
}
