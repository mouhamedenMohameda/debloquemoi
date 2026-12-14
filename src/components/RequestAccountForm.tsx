"use client";

import { useState } from "react";
import { GraduationCap, Phone, User, WhatsappLogo } from "@phosphor-icons/react";

import { useTranslation } from "@/components/LanguageProvider";
import { FormError, IconField } from "@/components/ui/IconField";
import { whatsappContactUrl } from "@/lib/contact";

/**
 * Demande de compte : l'élève écrit son nom, son numéro et sa série ; le bouton
 * ouvre WhatsApp vers le support avec le message déjà rédigé. L'admin crée
 * ensuite le compte et lui renvoie ses identifiants sur ce numéro.
 */
export function RequestAccountForm() {
  const { locale } = useTranslation();
  const ar = locale === "ar";
  const [filiere, setFiliere] = useState<"C" | "D" | null>(null);
  const [error, setError] = useState<string | null>(null);

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const name = String(fd.get("name") ?? "").trim();
    const phone = String(fd.get("phone") ?? "").trim();
    const digits = phone.replace(/\D/g, "");
    if (digits.length < 8 || digits.length > 15) {
      setError(ar ? "اكتب رقم واتساب صحيحا." : "Écris un numéro WhatsApp valide.");
      return;
    }
    setError(null);
    const lines = ar
      ? [
          "السلام عليكم، أريد حسابا في Débloque-moi.",
          name && `الاسم : ${name}`,
          `واتساب : ${phone}`,
          filiere && `الشعبة : ${filiere}`,
        ]
      : [
          "Bonjour, je voudrais un compte Débloque-moi.",
          name && `Nom : ${name}`,
          `WhatsApp : ${phone}`,
          filiere && `Série : ${filiere}`,
        ];
    window.location.href = whatsappContactUrl(lines.filter(Boolean).join("\n"));
  }

  return (
    <form onSubmit={onSubmit} className="space-y-3">
      <IconField icon={User} label={ar ? "الاسم" : "Ton nom"} id="name" name="name" autoComplete="name" maxLength={80} />
      <IconField
        icon={Phone}
        label={ar ? "رقم واتساب" : "Ton numéro WhatsApp"}
        id="phone"
        name="phone"
        type="tel"
        inputMode="tel"
        autoComplete="tel"
        dir="ltr"
        required
      />
      <div className="grid grid-cols-2 gap-2">
        {(["C", "D"] as const).map((f) => (
          <button
            key={f}
            type="button"
            onClick={() => setFiliere(f)}
            aria-pressed={filiere === f}
            className={`press flex cursor-pointer items-center justify-center gap-2 rounded-[1.1rem] py-3 text-sm font-bold transition ${
              filiere === f ? "bg-brand text-white shadow-[0_10px_22px_-12px_rgba(91,77,255,0.9)]" : "bg-[#f1f0f8] text-ink"
            }`}
          >
            <GraduationCap size={18} weight={filiere === f ? "fill" : "duotone"} />
            {ar ? `شعبة ${f}` : `Série ${f}`}
          </button>
        ))}
      </div>

      {error && <FormError message={error} />}

      <button type="submit" className="btn-brand w-full !bg-none !bg-[#25D366] !shadow-[0_14px_28px_-14px_rgba(37,211,102,0.9)]">
        <WhatsappLogo size={20} weight="fill" />
        {ar ? "أرسل الطلب على واتساب" : "Envoyer sur WhatsApp"}
      </button>
      <p className="text-center text-xs text-muted">
        {ar ? "سنرسل لك رقمك وكلمة مرور مؤقتة على واتساب." : "On t'envoie ton accès (numéro + mot de passe) sur WhatsApp."}
      </p>
    </form>
  );
}
