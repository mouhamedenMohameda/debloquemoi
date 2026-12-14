"use client";

import { useState } from "react";
import {
  Camera,
  Check,
  CheckCircle,
  CopySimple,
  Crown,
  PaperPlaneTilt,
  WarningCircle,
} from "@phosphor-icons/react";

import { uploadTopupAction } from "./actions";
import { useTranslation } from "@/components/LanguageProvider";
import type { CreditPack } from "@/lib/auth-api";

type Channel = { label: string; value: string };

/**
 * Choix du pack → virement → capture. Le pack choisi est envoyé avec la
 * preuve : l'admin voit directement combien de crédits accorder.
 */
export function TopupForm({ packs, channels }: { packs: CreditPack[]; channels: Channel[] }) {
  const { t, locale } = useTranslation();
  const ar = locale === "ar";
  const [selected, setSelected] = useState<number>(packs[1]?.credits ?? packs[0]?.credits ?? 10);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [copied, setCopied] = useState<string | null>(null);

  const base = packs[0]?.unit_price_mru ?? 1;
  const best = packs[packs.length - 1]?.credits;
  const pack = packs.find((p) => p.credits === selected) ?? packs[0];

  async function onSubmit(formData: FormData) {
    setError(null);
    setSuccess(null);
    setPending(true);
    formData.set("pack_credits", String(selected));
    const r = await uploadTopupAction(formData);
    setPending(false);
    if (r.ok) {
      setSuccess(r.message || t.topup.uploadSuccess.replace("{id}", String(r.id)));
      setPreviewUrl(null);
      const input = document.getElementById("topup-file") as HTMLInputElement | null;
      if (input) input.value = "";
    } else {
      setError(r.error || t.topup.uploadError);
    }
  }

  async function copy(v: string) {
    try {
      await navigator.clipboard.writeText(v);
      setCopied(v);
      setTimeout(() => setCopied(null), 1500);
    } catch {
      /* presse-papier indisponible : le numéro reste lisible */
    }
  }

  return (
    <form action={onSubmit} className="space-y-6">
      {/* 1. Pack */}
      <p className="flex items-center gap-2 text-sm font-bold text-ink">
        <span className="icon-tile h-6 w-6 !rounded-full bg-brand text-[11px] text-white">1</span>
        {ar ? "اختر الباقة" : "Choisis ton pack"}
      </p>
      <div className="-mt-2 grid grid-cols-3 gap-2.5 pt-2 sm:gap-3">
        {packs.map((p) => {
          const on = p.credits === selected;
          const saving = Math.round((1 - p.unit_price_mru / base) * 100);
          return (
            <button
              key={p.credits}
              type="button"
              onClick={() => setSelected(p.credits)}
              aria-pressed={on}
              className={`press relative flex cursor-pointer flex-col items-center rounded-[1.4rem] px-2 pt-5 pb-4 text-center transition ${
                on
                  ? "bg-brand-grad text-white shadow-[0_18px_36px_-16px_rgba(194, 65, 12,0.9)]"
                  : "surface text-ink"
              }`}
            >
              {p.credits === best && (
                <span className={`absolute -top-2.5 inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold ${on ? "bg-white text-brand" : "bg-sun text-ink"}`}>
                  <Crown size={11} weight="fill" />
                  {ar ? "الأفضل" : "Top"}
                </span>
              )}
              <span className="font-display text-3xl font-extrabold tabular-nums sm:text-4xl">{p.credits}</span>
              <span className={`text-[11px] font-semibold ${on ? "text-white/80" : "text-muted"}`}>
                {ar ? "رصيد" : "crédits"}
              </span>
              <span className={`mt-3 rounded-full px-2.5 py-1 text-sm font-bold tabular-nums ${on ? "bg-white/20" : "bg-brand/10 text-brand"}`}>
                {p.price_mru} {t.common.mru}
              </span>
              {saving > 0 && (
                <span className={`mt-1.5 text-[11px] font-bold ${on ? "text-white" : "text-green-700"}`}>
                  −{saving}%
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* 2. Virement */}
      <div className="space-y-2">
        <p className="flex items-center gap-2 text-sm font-bold text-ink">
          <span className="icon-tile h-6 w-6 !rounded-full bg-brand text-[11px] text-white">2</span>
          {ar ? `أرسل ${pack.price_mru} أوقية إلى` : `Envoie ${pack.price_mru} MRU à`}
        </p>
        {channels.map((c) => (
          <button
            key={c.label}
            type="button"
            onClick={() => copy(c.value)}
            className="press surface flex w-full cursor-pointer items-center gap-3 !rounded-2xl px-4 py-3 text-start"
          >
            <span className="text-xs font-bold text-muted">{c.label}</span>
            <span className="ms-auto font-mono text-base font-bold tracking-wider text-ink" dir="ltr">{c.value}</span>
            {copied === c.value ? (
              <Check size={18} weight="bold" className="text-green-700" />
            ) : (
              <CopySimple size={18} className="text-muted" />
            )}
          </button>
        ))}
      </div>

      {/* 3. Capture */}
      <div className="space-y-2">
        <p className="flex items-center gap-2 text-sm font-bold text-ink">
          <span className="icon-tile h-6 w-6 !rounded-full bg-brand text-[11px] text-white">3</span>
          {ar ? "أرسل لقطة شاشة التحويل" : "Envoie la capture du virement"}
        </p>
        <label
          htmlFor="topup-file"
          className="flex cursor-pointer flex-col items-center justify-center rounded-[1.4rem] border-2 border-dashed border-brand/25 bg-brand/5 p-6 text-center transition hover:border-brand/50 hover:bg-brand/10"
        >
          {previewUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={previewUrl} alt="" className="max-h-56 rounded-xl shadow-[var(--shadow-soft)]" />
          ) : (
            <>
              <span className="icon-tile h-14 w-14 bg-white text-brand shadow-[var(--shadow-soft)]">
                <Camera size={28} weight="duotone" />
              </span>
              <span className="mt-2 text-xs text-muted">PNG · JPG · 6 Mo</span>
            </>
          )}
          <input
            id="topup-file"
            type="file"
            name="file"
            accept="image/png,image/jpeg,image/webp,image/gif"
            required
            className="hidden"
            onChange={(e) => {
              const f = e.target.files?.[0];
              setPreviewUrl(f ? URL.createObjectURL(f) : null);
            }}
          />
        </label>
      </div>

      {error && (
        <div className="flex items-start gap-2 rounded-2xl bg-rose/10 px-4 py-3 text-sm font-medium text-rose-700">
          <WarningCircle size={18} weight="fill" className="mt-px shrink-0 text-rose" />
          {error}
        </div>
      )}
      {success && (
        <div className="flex items-start gap-2 rounded-2xl bg-brand-2/12 px-4 py-3 text-sm font-medium text-green-800">
          <CheckCircle size={18} weight="fill" className="mt-px shrink-0" />
          {success}
        </div>
      )}

      <button type="submit" disabled={pending || !previewUrl} className="btn-brand w-full !py-4">
        <PaperPlaneTilt size={18} weight="fill" />
        {pending
          ? t.topup.uploadBtnSending
          : ar
            ? `إرسال · ${pack.credits} رصيد`
            : `Envoyer · ${pack.credits} crédits`}
      </button>
    </form>
  );
}
