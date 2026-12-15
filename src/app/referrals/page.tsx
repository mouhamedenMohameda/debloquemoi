import { redirect } from "next/navigation";

import { AuthApiError, referralInfo } from "@/lib/auth-api";
import { getJwt } from "@/lib/session";
import { CopyButton, ShareWhatsAppButton } from "./CopyButton";
import { getTranslationsServer } from "@/lib/i18n";

export async function generateMetadata() {
  const { t } = await getTranslationsServer();
  return {
    title: `${t.referrals.title.replace(/^[^\s]+\s+/, "")} — BacUp`,
  };
}

export default async function ReferralsPage() {
  const jwt = await getJwt();
  if (!jwt) redirect("/login?next=/referrals");

  const [{ t, locale }, info] = await Promise.all([
    getTranslationsServer(),
    referralInfo(jwt).catch((e) => {
      if (e instanceof AuthApiError && e.status === 401) {
        redirect("/login?next=/referrals");
      }
      throw e;
    }),
  ]);

  try {
    const code = info.referral_code;
    const shareUrl = info.share_url;
    const shareMessage = code
      ? t.referrals.shareMessage.replace("{code}", code) + (shareUrl ? `\n👉 ${shareUrl}` : "")
      : "";

    return (
      <main className="mx-auto max-w-2xl px-4 py-6 sm:py-10">
        <h1 className="font-display text-[1.75rem] font-extrabold leading-tight text-ink sm:text-3xl">{t.referrals.title}</h1>
        <p className="mt-1 text-[15px] text-muted">{t.referrals.subtitle}</p>

        {/* Code */}
        <section className="bg-brand-grad fade-up relative mt-5 overflow-hidden rounded-[2rem] px-5 py-6 text-white shadow-[0_30px_60px_-30px_rgba(194,65,12,0.9)] sm:px-7">
          <div aria-hidden className="absolute -top-16 -end-12 h-48 w-48 rounded-full bg-white/15 blur-2xl" />
          <div className="relative">
            <div className="text-xs font-bold uppercase tracking-wide text-white/75">{t.referrals.yourCode}</div>
            {code ? (
              <>
                <div className="mt-1 flex flex-wrap items-center justify-between gap-3">
                  <span className="font-mono text-3xl font-extrabold tracking-widest" dir="ltr">
                    {code}
                  </span>
                  <CopyButton text={code} label={t.referrals.btnCopyCode} tone="light" />
                </div>
                {shareUrl && (
                  <div className="mt-4">
                    <div className="text-xs font-bold uppercase tracking-wide text-white/75">{t.referrals.yourLink}</div>
                    <div className="mt-1.5 flex flex-wrap items-center gap-2">
                      <span dir="ltr" className="w-full break-all rounded-xl bg-white/15 px-3 py-2 font-mono text-xs">
                        {shareUrl}
                      </span>
                      <CopyButton text={shareUrl} label={t.referrals.btnCopyLink} tone="light" />
                    </div>
                  </div>
                )}
              </>
            ) : (
              <p className="mt-2 text-sm text-white/85">{t.referrals.codeUnavailable}</p>
            )}
          </div>
        </section>
        {code && (
          <div className="mt-3">
            <ShareWhatsAppButton text={shareMessage} label={t.referrals.whatsappShareBtn} />
          </div>
        )}

        {/* Stats */}
        <section className="mt-5 grid grid-cols-2 gap-3">
          <div className="surface p-4">
            <div className="text-xs font-semibold text-muted">{t.referrals.statReferredCount}</div>
            <div className="font-display mt-1 text-3xl font-extrabold tabular-nums text-ink">{info.referred_count}</div>
          </div>
          <div className="surface p-4">
            <div className="text-xs font-semibold text-muted">{t.referrals.statPaidCount}</div>
            <div className="font-display mt-1 text-3xl font-extrabold tabular-nums text-brand-2">{info.paid_referred_count}</div>
          </div>
        </section>

        {/* Comment ça marche */}
        <section className="surface mt-5 p-5 sm:p-6">
          <h2 className="text-base font-bold text-ink">{t.referrals.howItWorksTitle}</h2>
          <ol className="mt-3 space-y-2.5 text-[15px] leading-relaxed text-ink/85">
            <li>{t.referrals.howItWorksStep1}</li>
            <li>
              {t.referrals.howItWorksStep2.replace(
                "{bonusText}",
                info.bonus_signup_credits > 0
                  ? t.referrals.bonusTextBoth.replace("{amount}", String(info.bonus_signup_credits))
                  : ""
              )}
            </li>
            <li className="space-y-1">
              <div>{t.referrals.howItWorksStep3}</div>
              <ul className="list-disc space-y-1 ps-5 text-sm text-muted">
                <li>
                  {t.referrals.howItWorksBonusReferrer.replace("{amount}", String(info.bonus_paid_credits_referrer))}
                </li>
                <li>
                  {t.referrals.howItWorksBonusReferred.replace("{amount}", String(info.bonus_paid_credits_referred))}
                </li>
              </ul>
            </li>
          </ol>
        </section>
      </main>
    );
  } catch (e) {
    return (
      <main className="mx-auto max-w-2xl px-4 py-16 text-center">
        <h1 className="text-xl font-bold text-slate-900">{t.common.error}</h1>
        <p className="mt-2 text-sm text-red-600">
          {e instanceof Error ? e.message : "Error"}
        </p>
      </main>
    );
  }
}
