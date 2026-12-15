import { redirect } from "next/navigation";
import Link from "next/link";

import {
  AuthApiError,
  creditsMe,
  me,
  myTopupRequests,
  referralInfo,
  type TopupRequest,
} from "@/lib/auth-api";
import { getJwt } from "@/lib/session";
import { getTranslationsServer } from "@/lib/i18n";

export async function generateMetadata() {
  const { t } = await getTranslationsServer();
  return {
    title: `${t.profile.title.replace(/^[^\s]+\s+/, "")} — BacUp`,
  };
}

function fmtMRU(value: number, locale: string): string {
  return value.toLocaleString(locale === "ar" ? "ar-MR" : "fr-FR", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

function fmtDate(iso: string | null, locale: string): string {
  if (!iso) return "—";
  try {
    return new Date(iso).toLocaleString(locale === "ar" ? "ar-MR" : "fr-FR", {
      dateStyle: "short",
      timeStyle: "short",
    });
  } catch {
    return iso;
  }
}

function fmtDateOnly(iso: string | null, locale: string): string {
  if (!iso) return "—";
  try {
    return new Date(iso).toLocaleDateString(locale === "ar" ? "ar-MR" : "fr-FR", {
      day: "2-digit",
      month: "long",
      year: "numeric",
    });
  } catch {
    return iso;
  }
}

function StatusBadge({ status, t }: { status: TopupRequest["status"]; t: any }) {
  const map = {
    pending: { label: t.topup.statusPending, cls: "bg-amber-50 text-amber-700 ring-amber-200" },
    approved: { label: t.topup.statusApproved, cls: "bg-emerald-50 text-emerald-700 ring-emerald-200" },
    rejected: { label: t.topup.statusRejected, cls: "bg-red-50 text-red-700 ring-red-200" },
  };
  const m = map[status];
  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ${m.cls}`}>
      {m.label}
    </span>
  );
}

export default async function ProfilePage() {
  const jwt = await getJwt();
  if (!jwt) redirect("/login?next=/profile");

  const [{ t, locale }, profile, credits, topups, refInfo] = await Promise.all([
    getTranslationsServer(),
    me(jwt).catch((e) => {
      if (e instanceof AuthApiError && e.status === 401) redirect("/login?next=/profile");
      throw e;
    }),
    creditsMe(jwt).catch((e) => {
      if (e instanceof AuthApiError && e.status === 401) redirect("/login?next=/profile");
      throw e;
    }),
    myTopupRequests(jwt).catch((e) => {
      if (e instanceof AuthApiError && e.status === 401) redirect("/login?next=/profile");
      throw e;
    }),
    referralInfo(jwt).catch(() => null),
  ]);

  const u = profile.user;

  return (
    <main className="mx-auto max-w-2xl px-4 py-6 sm:py-10">
      <h1 className="font-display text-[1.75rem] font-extrabold leading-tight text-ink sm:text-3xl">{t.profile.title}</h1>

      {/* Identité */}
      <section className="surface mt-5 p-5">
        <h2 className="text-xs font-bold uppercase tracking-wide text-muted">
          {t.profile.sectionIdentity}
        </h2>
        <dl className="mt-3 grid gap-3 text-[15px] sm:grid-cols-2">
          <div>
            <dt className="text-xs text-muted">{t.profile.fieldEmail}</dt>
            <dd className="break-words font-semibold text-ink">{u.email}</dd>
          </div>
          <div>
            <dt className="text-xs text-muted">{t.profile.fieldNni}</dt>
            <dd className="font-mono text-ink"><bdi dir="ltr">{u.nni_masked}</bdi></dd>
          </div>
          <div>
            <dt className="text-xs text-muted">{t.profile.fieldWhatsapp}</dt>
            <dd className="font-mono text-ink"><bdi dir="ltr">{u.whatsapp_masked}</bdi></dd>
          </div>
          <div>
            <dt className="text-xs text-muted">{t.profile.fieldStatus}</dt>
            <dd className="break-words font-semibold text-ink">
              {u.is_admin ? t.profile.statusAdmin : t.profile.statusStudent}
            </dd>
          </div>
        </dl>
      </section>

      {/* Crédits BacUp */}
      <section className="bg-brand-grad mt-5 rounded-[1.75rem] p-5 text-white shadow-[0_30px_60px_-30px_rgba(194,65,12,0.9)]">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0">
            <h2 className="text-xs font-bold uppercase tracking-wide text-white/75">
              {locale === "ar" ? "رصيدي" : "Mes crédits"}
            </h2>
            <div className="font-display mt-1 text-5xl font-extrabold tabular-nums leading-none">
              {credits.dm_credits ?? 0}
            </div>
            <p className="mt-2 text-sm text-white/80">
              {locale === "ar" ? "1 رصيد = تصحيح واحد أو صورة واحدة · بلا انتهاء صلاحية" : "1 crédit = 1 correction ou 1 photo · sans expiration"}
            </p>
            {credits.balance_mru > 0 && (
              <p className="mt-2 text-xs text-white/70">
                {locale === "ar" ? "المحفظة القديمة" : "Ancien portefeuille"} : {fmtMRU(credits.balance_mru, locale)} {t.common.mru}
                {credits.credits_expire_at && ` · ${t.profile.walletValidUntil.replace("{date}", fmtDateOnly(credits.credits_expire_at, locale))}`}
              </p>
            )}
          </div>
          <Link
            href="/topup"
            className="press inline-flex min-h-11 shrink-0 items-center rounded-full bg-white px-5 text-sm font-bold text-brand shadow-[var(--shadow-soft)]"
          >
            {t.profile.btnWalletTopup}
          </Link>
        </div>
      </section>

      {/* Parrainage (compact) */}
      {refInfo?.referral_code && (
        <section className="surface mt-5 p-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="min-w-0">
              <h2 className="text-xs font-bold uppercase tracking-wide text-muted">
                {t.profile.sectionReferrals}
              </h2>
              <div className="mt-2 text-[15px] text-ink/85">
                {t.profile.referralCode} <span className="font-mono font-bold text-ink">{refInfo.referral_code}</span>
              </div>
              <div className="mt-1 text-sm text-muted">
                {t.profile.referralStats
                  .replace("{referredCount}", String(refInfo.referred_count))
                  .replace(/{referredPlural}/g, refInfo.referred_count > 1 ? "s" : "")
                  .replace("{paidCount}", String(refInfo.paid_referred_count))}
              </div>
            </div>
            <Link
              href="/referrals"
              className="press inline-flex min-h-10 shrink-0 items-center rounded-full border border-[var(--line)] bg-white px-4 text-sm font-semibold text-ink shadow-[var(--shadow-soft)]"
            >
              {t.profile.btnReferralsDetails}
            </Link>
          </div>
        </section>
      )}

      {/* Historique de recharges */}
      <section className="surface mt-5 p-5">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-xs font-bold uppercase tracking-wide text-muted">
            {t.profile.sectionHistory}
          </h2>
          <Link
            href="/topup"
            className="press inline-flex min-h-10 items-center text-sm font-bold text-brand"
          >
            {t.profile.btnNewHistoryTopup}
          </Link>
        </div>
        {topups.requests.length === 0 ? (
          <p className="mt-3 text-sm text-muted">
            {t.profile.emptyHistory}
          </p>
        ) : (
          <ul className="mt-2 divide-y divide-[var(--line)]">
            {topups.requests.map((r) => (
              <li key={r.id} className="flex items-center justify-between gap-3 py-3">
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-semibold text-muted">#{r.id}</span>
                    <StatusBadge status={r.status} t={t} />
                  </div>
                  <div className="mt-0.5 text-xs text-muted">
                    {fmtDate(r.created_at, locale)}
                  </div>
                  {r.admin_note && (
                    <div className="mt-1 max-w-md truncate text-xs italic text-muted">
                      &laquo; {r.admin_note} &raquo;
                    </div>
                  )}
                </div>
                {r.granted_mru_approx != null && (
                  <div className="shrink-0 text-sm font-bold tabular-nums text-brand-2">
                    +{fmtMRU(r.granted_mru_approx, locale)} {t.common.mru}
                  </div>
                )}
              </li>
            ))}
          </ul>
        )}
      </section>
    </main>
  );
}
