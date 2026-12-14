import Link from "next/link";
import type { ReactNode } from "react";

/**
 * Cadre commun des pages d'authentification : grande icône flottante,
 * titre court, carte vitrée, lien secondaire en bas.
 */
export function AuthShell({
  icon,
  title,
  subtitle,
  children,
  footer,
}: {
  icon: ReactNode;
  title: string;
  subtitle?: string;
  children: ReactNode;
  footer?: { text?: string; href: string; label: string };
}) {
  return (
    <div className="relative flex min-h-[100dvh] items-center justify-center overflow-hidden px-4 py-10">
      {/* Orbes décoratives */}
      <div aria-hidden className="pointer-events-none absolute -top-24 -start-20 h-72 w-72 rounded-full bg-brand/20 blur-3xl" />
      <div aria-hidden className="pointer-events-none absolute -bottom-24 -end-16 h-80 w-80 rounded-full bg-brand-2/20 blur-3xl" />

      <div className="relative w-full max-w-[400px]">
        <div className="fade-up mb-7 text-center">
          <div className="float-y bg-brand-grad mx-auto flex h-16 w-16 items-center justify-center rounded-[1.4rem] text-white shadow-[0_16px_32px_-12px_rgba(194, 65, 12,0.75)]">
            {icon}
          </div>
          <h1 className="font-display mt-5 text-[1.75rem] font-extrabold leading-tight text-ink">
            {title}
          </h1>
          {subtitle && <p className="mt-1.5 text-[15px] text-muted">{subtitle}</p>}
        </div>

        <div className="surface fade-up p-5 sm:p-7" style={{ animationDelay: "80ms" }}>
          {children}
        </div>

        {footer && (
          <p className="fade-up mt-6 text-center text-sm text-muted" style={{ animationDelay: "160ms" }}>
            {footer.text}{" "}
            <Link href={footer.href} className="font-bold text-brand hover:underline">
              {footer.label}
            </Link>
          </p>
        )}
      </div>
    </div>
  );
}
