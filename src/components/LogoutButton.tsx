"use client";

import { useState } from "react";
import { SignOut } from "@phosphor-icons/react";
import { useTranslation } from "./LanguageProvider";
import { logoutAction } from "@/app/(auth)/actions";

export function LogoutButton() {
  const { t, locale } = useTranslation();
  const [isOpen, setIsOpen] = useState(false);

  const handleSubmit = () => {
    // Crée un formulaire temporaire et le soumet pour déclencher l'action serveur
    const form = document.createElement("form");
    form.action = "/api/auth/logout"; // fallback ou action directe
    form.method = "POST";
    
    // Pour Next.js server actions, on peut aussi appeler l'action directement
    // mais le plus simple et robuste avec le state est d'appeler l'action dans une transition
    // ou d'utiliser le formulaire d'origine.
  };

  return (
    <>
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        title={t.nav.logout}
        aria-label={t.nav.logout}
        className="press flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-[var(--line)] bg-white/90 text-muted shadow-[var(--shadow-soft)] hover:text-rose"
      >
        <SignOut size={18} weight="bold" />
      </button>

      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          {/* Backdrop avec flou */}
          <div
            className="backdrop-show absolute inset-0 bg-slate-900/40 backdrop-blur-sm"
            onClick={() => setIsOpen(false)}
          />

          {/* Fenêtre de dialogue (Card Modal) */}
          <div
            className="modal-show relative w-full max-w-sm overflow-hidden rounded-[2rem] border border-[var(--line)] bg-white p-7 text-center shadow-2xl"
            role="dialog"
            aria-modal="true"
          >
            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-rose/10 text-rose">
              <SignOut size={28} weight="duotone" />
            </div>

            <h3 className="font-display text-lg font-bold text-ink">
              {t.nav.logout}
            </h3>
            
            <p className="mt-2 text-xs leading-relaxed text-slate-500">
              {t.nav.confirmLogout}
            </p>

            <div className="mt-6 flex items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="btn-soft flex-1 text-sm"
              >
                {t.common.cancel}
              </button>

              <form action={logoutAction} className="flex-1">
                <button
                  type="submit"
                  className="press w-full cursor-pointer rounded-[1.1rem] bg-rose px-4 py-3 text-sm font-bold text-white shadow-[0_10px_22px_-10px_rgba(255,107,139,0.9)]"
                >
                  {t.nav.logout}
                </button>
              </form>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
