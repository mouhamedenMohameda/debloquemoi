"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, Phone, LockSimple } from "@phosphor-icons/react";
import { loginAction } from "../actions";
import { useTranslation } from "@/components/LanguageProvider";
import { FormError, IconField } from "@/components/ui/IconField";

export function LoginForm() {
  const { t, locale } = useTranslation();
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function onSubmit(formData: FormData) {
    setError(null);
    setPending(true);
    const r = await loginAction(formData);
    // En cas de succès, loginAction redirige → ce code ne s'exécute pas.
    if (r && !r.ok) {
      setError(r.error);
    }
    setPending(false);
  }

  return (
    <form action={onSubmit} className="space-y-3">
      <IconField
        icon={Phone}
        label={locale === "ar" ? "رقم واتساب" : "Numéro WhatsApp"}
        hint={locale === "ar" ? "أو بريدك الإلكتروني" : "ou ton e-mail"}
        id="email"
        name="email"
        type="text"
        inputMode="tel"
        autoComplete="username"
        dir="ltr"
        required
      />
      <IconField
        icon={LockSimple}
        label={t.auth.fieldPassword}
        id="password"
        name="password"
        type="password"
        autoComplete="current-password"
        required
        minLength={8}
      />

      <div className="flex justify-end px-1">
        <Link href="/forgot-password" className="text-[13px] font-semibold text-muted hover:text-brand">
          {t.auth.forgotLink}
        </Link>
      </div>

      {error && <FormError message={error} />}

      <button type="submit" disabled={pending} className="btn-brand w-full">
        {pending ? (
          <span className="spinner h-5 w-5 rounded-full border-2 border-white/40 border-t-white" />
        ) : (
          <>
            {t.auth.btnConnect}
            <ArrowRight size={18} weight="bold" className="rtl:rotate-180" />
          </>
        )}
      </button>
    </form>
  );
}
