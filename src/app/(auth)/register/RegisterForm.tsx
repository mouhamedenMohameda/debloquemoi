"use client";

import { useState } from "react";
import {
  ArrowRight,
  EnvelopeSimple,
  IdentificationCard,
  LockSimple,
  Ticket,
  WhatsappLogo,
} from "@phosphor-icons/react";
import { registerAction } from "../actions";
import { useTranslation } from "@/components/LanguageProvider";
import { FormError, IconField } from "@/components/ui/IconField";

export function RegisterForm() {
  const { t } = useTranslation();
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function onSubmit(formData: FormData) {
    setError(null);
    setPending(true);
    const r = await registerAction(formData);
    if (r && !r.ok) {
      setError(r.error);
    }
    setPending(false);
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
        icon={LockSimple}
        label={t.auth.fieldPassword}
        name="password"
        type="password"
        autoComplete="new-password"
        required
        minLength={8}
        hint={t.auth.passwordMinLength}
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
        icon={Ticket}
        label={t.auth.fieldReferralCode}
        name="referral_code"
        placeholder={t.auth.fieldReferralCodePlaceholder}
        hint={t.auth.fieldReferralCodeHint}
      />

      {error && <FormError message={error} />}

      <button type="submit" disabled={pending} className="btn-brand mt-2 w-full">
        {pending ? (
          <span className="spinner h-5 w-5 rounded-full border-2 border-white/40 border-t-white" />
        ) : (
          <>
            {t.auth.btnRegister}
            <ArrowRight size={18} weight="bold" className="rtl:rotate-180" />
          </>
        )}
      </button>
    </form>
  );
}
