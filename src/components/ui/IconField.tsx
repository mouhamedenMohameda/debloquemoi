"use client";

import { useState } from "react";
import { Eye, EyeSlash, type Icon } from "@phosphor-icons/react";

/**
 * Champ minimaliste : icône + placeholder (le libellé reste lisible par les
 * lecteurs d'écran), l'aide n'apparaît qu'au focus pour garder l'écran léger.
 */
export function IconField({
  label,
  hint,
  icon: Ico,
  type = "text",
  ...input
}: React.InputHTMLAttributes<HTMLInputElement> & {
  label: string;
  hint?: string;
  icon: Icon;
}) {
  const [show, setShow] = useState(false);
  const isPassword = type === "password";

  return (
    <label className="field-wrap group block">
      <span className="sr-only">{label}</span>
      <span className="relative block">
        <Ico size={20} weight="duotone" className="field-icon" />
        <input
          {...input}
          type={isPassword && show ? "text" : type}
          placeholder={input.placeholder ?? label}
          aria-label={label}
          className={["field", isPassword ? "pe-12" : ""].join(" ")}
        />
        {isPassword && (
          <button
            type="button"
            onClick={() => setShow((v) => !v)}
            aria-label={show ? "Masquer" : "Afficher"}
            className="press absolute inset-y-0 end-1.5 my-auto flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl text-muted hover:text-ink"
          >
            {show ? <EyeSlash size={19} /> : <Eye size={19} />}
          </button>
        )}
      </span>
      {hint && (
        <span className="grid grid-rows-[0fr] transition-[grid-template-rows] duration-300 ease-[var(--ease-out)] group-focus-within:grid-rows-[1fr]">
          <span className="overflow-hidden px-1 text-[12px] text-muted">
            <span className="block pt-1.5">{hint}</span>
          </span>
        </span>
      )}
    </label>
  );
}

export function FormError({ message }: { message: string }) {
  return (
    <div className="animate-in flex items-start gap-2 rounded-2xl bg-rose/10 px-4 py-3 text-sm font-medium text-rose-700">
      <span aria-hidden className="mt-0.5 h-2 w-2 shrink-0 rounded-full bg-rose" />
      {message}
    </div>
  );
}
