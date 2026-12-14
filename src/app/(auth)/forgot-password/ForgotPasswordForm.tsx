"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  CheckCircle,
  EnvelopeSimple,
  IdentificationCard,
  LockSimple,
  WhatsappLogo,
} from "@phosphor-icons/react";
import { resetPasswordAction } from "../actions";
import { useTranslation } from "@/components/LanguageProvider";
import { FormError, IconField } from "@/components/ui/IconField";

export function ForgotPasswordForm() {
  const { t } = useTranslation();
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [pending, setPending] = useState(false);

  async function onSubmit(formData: FormData) {
    setError(null);
    setPending(true);
    const r = await resetPasswordAction(formData);
    if (r && !r.ok) {
      setError(r.error);
    } else if (r && r.ok) {
      setSuccess(true);
    }
    setPending(false);
  }

  if (success) {
    return (
      <div className="animate-in space-y-5 text-center">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-brand-2/15 text-brand-2">
          <CheckCircle size={40} weight="fill" />
        </div>
        <div>
          <p className="font-display text-lg font-bold text-ink">{t.auth.resetSuccessTitle}</p>
          <p className="mt-1 text-sm text-muted">{t.auth.resetSuccessBody}</p>
        </div>
        <Link href="/login" className="btn-brand w-full">
          {t.auth.loginLink}
          <ArrowRight size={18} weight="bold" className="rtl:rotate-180" />
        </Link>
      </div>
    );
  }

  return (
    <form action={onSubmit} className="space-y-3">
      <IconField
        icon={EnvelopeSimple}
        label={t.auth.fieldEmail}
        name="email"
        type="email"
        autoComplete="email"
        required
      />
      <IconField
        icon={IdentificationCard}
        label={t.auth.fieldNni}
        name="nni"
        inputMode="numeric"
        required
        placeholder={t.auth.fieldNniPlaceholder}
        hint={t.auth.fieldNniHint}
      />
      <IconField
        icon={WhatsappLogo}
        label={t.auth.fieldWhatsapp}
        name="whatsapp"
        type="tel"
        inputMode="tel"
        required
        placeholder={t.auth.fieldWhatsappPlaceholder}
        hint={t.auth.fieldWhatsappHint}
      />
      <IconField
        icon={LockSimple}
        label={t.auth.fieldNewPassword}
        name="new_password"
        type="password"
        autoComplete="new-password"
        required
        minLength={8}
        hint={t.auth.passwordMinLength}
      />

      {error && <FormError message={error} />}

      <button type="submit" disabled={pending} className="btn-brand mt-2 w-full">
        {pending ? (
          <span className="spinner h-5 w-5 rounded-full border-2 border-white/40 border-t-white" />
        ) : (
          t.auth.btnReset
        )}
      </button>
    </form>
  );
}
