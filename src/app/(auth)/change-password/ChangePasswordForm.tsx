"use client";

import { useState } from "react";
import { Check, Key, LockSimple } from "@phosphor-icons/react";

import { changePasswordAction } from "../actions";
import { useTranslation } from "@/components/LanguageProvider";
import { FormError, IconField } from "@/components/ui/IconField";

export function ChangePasswordForm() {
  const { locale } = useTranslation();
  const ar = locale === "ar";
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function onSubmit(formData: FormData) {
    setError(null);
    setPending(true);
    const r = await changePasswordAction(formData);
    if (r && !r.ok) setError(r.error);
    setPending(false);
  }

  return (
    <form action={onSubmit} className="space-y-3">
      <IconField
        icon={Key}
        label={ar ? "كلمة المرور الحالية (المؤقتة)" : "Mot de passe actuel (reçu)"}
        id="current_password"
        name="current_password"
        type="password"
        autoComplete="current-password"
        required
      />
      <IconField
        icon={LockSimple}
        label={ar ? "كلمة المرور الجديدة" : "Nouveau mot de passe"}
        hint={ar ? "8 أحرف على الأقل" : "8 caractères minimum"}
        id="new_password"
        name="new_password"
        type="password"
        autoComplete="new-password"
        minLength={8}
        required
      />
      <IconField
        icon={LockSimple}
        label={ar ? "أعد كتابتها" : "Confirme-le"}
        id="confirm_password"
        name="confirm_password"
        type="password"
        autoComplete="new-password"
        minLength={8}
        required
      />
      {error && <FormError message={error} />}
      <button type="submit" disabled={pending} className="btn-brand w-full">
        {pending ? (
          <span className="spinner h-5 w-5 rounded-full border-2 border-white/40 border-t-white" />
        ) : (
          <>
            <Check size={18} weight="bold" />
            {ar ? "حفظ" : "Enregistrer"}
          </>
        )}
      </button>
    </form>
  );
}
