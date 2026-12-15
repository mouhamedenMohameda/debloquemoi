"use client";

import { useState } from "react";
import { WhatsappLogo } from "@phosphor-icons/react";
import { useTranslation } from "@/components/LanguageProvider";

export function CopyButton({ text, label, tone = "default" }: { text: string; label?: string; tone?: "default" | "light" }) {
  const [copied, setCopied] = useState(false);
  const { t } = useTranslation();

  async function onClick() {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      // fallback
      setCopied(false);
    }
  }

  return (
    <button
      type="button"
      onClick={onClick}
      className={`press inline-flex min-h-10 shrink-0 cursor-pointer items-center gap-1 rounded-full px-4 text-sm font-semibold ${
        tone === "light" ? "bg-white text-brand" : "border border-[var(--line)] bg-white text-ink shadow-[var(--shadow-soft)]"
      }`}
    >
      {copied ? `✅ ${t.common.copied}` : `📋 ${label || t.common.copy}`}
    </button>
  );
}

export function ShareWhatsAppButton({ text, label }: { text: string; label?: string }) {
  const { t } = useTranslation();
  const href = `https://wa.me/?text=${encodeURIComponent(text)}`;
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="press flex min-h-12 w-full items-center justify-center gap-2 rounded-[1.1rem] bg-[#25D366] px-4 text-[15px] font-bold text-white shadow-[0_10px_22px_-10px_rgba(37,211,102,0.9)]"
    >
      <WhatsappLogo size={20} weight="fill" />
      <span>{label || t.referrals.whatsappShareBtn}</span>
    </a>
  );
}

