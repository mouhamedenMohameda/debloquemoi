"use client";

import { useState } from "react";

/**
 * Identifiants à transmettre à l'élève : le bouton ouvre WhatsApp vers SON
 * numéro avec le message déjà rédigé (numéro + mot de passe temporaire).
 */
export function CredentialsBox({
  login,
  tempPassword,
  isNew,
}: {
  login: string;
  tempPassword: string;
  isNew: boolean;
}) {
  const [copied, setCopied] = useState(false);
  const site = typeof window !== "undefined" ? window.location.origin : "";
  const message = [
    isNew ? "Bonjour ! Ton compte Débloque-moi est prêt ✅" : "Bonjour ! Voici ton nouveau mot de passe Débloque-moi.",
    ...(site ? [`Site : ${site}/login`] : []),
    `Numéro : ${login}`,
    `Mot de passe temporaire : ${tempPassword}`,
    "À la première connexion, tu choisiras ton propre mot de passe.",
    "",
    isNew ? "حسابك في Débloque-moi جاهز ✅" : "هذه كلمة مرورك الجديدة في Débloque-moi.",
    `الرقم : ${login}`,
    `كلمة المرور المؤقتة : ${tempPassword}`,
    "عند أول دخول، ستختار كلمة مرورك الخاصة.",
  ]
    .join("\n");
  const waUrl = `https://wa.me/${login.replace(/\D/g, "")}?text=${encodeURIComponent(message)}`;

  return (
    <div className="mt-3 space-y-2 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-sm">
      <div className="grid gap-1 font-mono text-[13px] text-emerald-900">
        <span>Numéro : <b>{login}</b></span>
        <span>Mot de passe temporaire : <b>{tempPassword}</b></span>
      </div>
      <div className="flex flex-wrap gap-2">
        <a
          href={waUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="rounded-full bg-[#25D366] px-4 py-1.5 text-xs font-bold text-white shadow hover:brightness-105"
        >
          Envoyer sur son WhatsApp
        </a>
        <button
          type="button"
          onClick={async () => {
            try {
              await navigator.clipboard.writeText(message);
              setCopied(true);
              setTimeout(() => setCopied(false), 1500);
            } catch {
              /* presse-papier indisponible */
            }
          }}
          className="rounded-full border border-emerald-300 bg-white px-4 py-1.5 text-xs font-semibold text-emerald-800"
        >
          {copied ? "Copié ✓" : "Copier le message"}
        </button>
      </div>
      <p className="text-[11px] text-emerald-700">Le mot de passe n&apos;est affiché qu&apos;une fois : envoie-le maintenant.</p>
    </div>
  );
}
