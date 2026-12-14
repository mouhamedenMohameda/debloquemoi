import { redirect } from "next/navigation";
import {
  CheckCircle,
  ClockCountdown,
  Coins,
  Gift,
  WhatsappLogo,
  XCircle,
} from "@phosphor-icons/react/dist/ssr";

import { AuthApiError, creditsMe, myTopupRequests, type TopupRequest } from "@/lib/auth-api";
import { getJwt } from "@/lib/session";
import { TopupForm } from "./TopupForm";
import { getTranslationsServer } from "@/lib/i18n";
import { whatsappContactUrl } from "@/lib/contact";

export async function generateMetadata() {
  const { locale } = await getTranslationsServer();
  return { title: `${locale === "ar" ? "شحن الرصيد" : "Recharger"} — Débloque-moi` };
}

// Numéros de paiement
const PAYMENT_CHANNELS = [
  { label: "Bankily", value: "42986738" },
  { label: "Sedad", value: "32164356" },
];

const FALLBACK_PACKS = [
  { credits: 10, price_mru: 10, unit_price_mru: 1 },
  { credits: 30, price_mru: 27, unit_price_mru: 0.9 },
  { credits: 100, price_mru: 80, unit_price_mru: 0.8 },
];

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

const STATUS = {
  pending: { Icon: ClockCountdown, cls: "bg-sun/20 text-amber-700" },
  approved: { Icon: CheckCircle, cls: "bg-brand-2/15 text-teal-700" },
  rejected: { Icon: XCircle, cls: "bg-rose/10 text-rose" },
} as const;

function requestAmount(r: TopupRequest, ar: boolean): string | null {
  if (r.dm_credits_granted != null) return `+${r.dm_credits_granted} ${ar ? "رصيد" : "crédits"}`;
  if (r.status === "approved" && r.granted_mru_approx != null) return `+${r.granted_mru_approx.toFixed(2)} MRU`;
  if (r.requested_pack_credits != null) return `${r.requested_pack_credits} ${ar ? "رصيد" : "crédits"}`;
  return null;
}

export default async function TopupPage() {
  const jwt = await getJwt();
  if (!jwt) redirect("/login?next=/topup");

  const [{ t, locale }, credits, mine] = await Promise.all([
    getTranslationsServer(),
    creditsMe(jwt).catch((e) => {
      if (e instanceof AuthApiError && e.status === 401) redirect("/login?next=/topup");
      throw e;
    }),
    myTopupRequests(jwt).catch((e) => {
      if (e instanceof AuthApiError && e.status === 401) redirect("/login?next=/topup");
      throw e;
    }),
  ]);
  const ar = locale === "ar";
  const packs = credits.dm_packs?.length ? credits.dm_packs : FALLBACK_PACKS;
  const balance = credits.dm_credits ?? 0;
  const requests = mine.requests;

  return (
    <main className="mx-auto max-w-2xl px-4 py-6 sm:py-10">
      {/* Solde */}
      <section className="bg-brand-grad fade-up relative overflow-hidden rounded-[2rem] px-6 py-7 text-white shadow-[0_30px_60px_-30px_rgba(91,77,255,0.9)]">
        <div aria-hidden className="absolute -top-16 -end-12 h-48 w-48 rounded-full bg-white/15 blur-2xl" />
        <div className="relative flex items-center gap-4">
          <span className="icon-tile h-14 w-14 bg-white/20">
            <Coins size={30} weight="fill" />
          </span>
          <div>
            <div className="font-display text-5xl font-extrabold tabular-nums leading-none">{balance}</div>
            <div className="mt-1 text-sm font-medium text-white/80">
              {ar ? "رصيد · 1 = تصحيح أو صورة" : "crédits · 1 = 1 correction ou 1 photo"}
            </div>
          </div>
        </div>
      </section>

      {/* Packs + virement + preuve */}
      <section className="surface fade-up mt-5 p-5 sm:p-7" style={{ animationDelay: "80ms" }}>
        <TopupForm packs={packs} channels={PAYMENT_CHANNELS} />
        <p className="mt-4 flex items-center justify-center gap-1.5 text-center text-xs text-muted">
          <Gift size={14} weight="fill" className="text-brand" />
          {ar ? "شحنك الأول = رصيد إضافي لك ولمن دعاك" : "1re recharge : crédits bonus pour toi et ton parrain"}
        </p>
      </section>

      {/* Historique */}
      {requests.length > 0 && (
        <section className="fade-up mt-5" style={{ animationDelay: "160ms" }}>
          <h2 className="mb-2 px-1 text-sm font-bold text-muted">{t.topup.myRequestsTitle}</h2>
          <ul className="surface divide-y divide-[var(--line)] !p-0">
            {requests.map((r) => {
              const { Icon, cls } = STATUS[r.status];
              const amount = requestAmount(r, ar);
              return (
                <li key={r.id} className="flex items-center gap-3 px-4 py-3">
                  <span className={`icon-tile h-10 w-10 ${cls}`}>
                    <Icon size={20} weight="fill" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="text-sm font-semibold text-ink">
                      {r.status === "pending" ? t.topup.statusPending : r.status === "approved" ? t.topup.statusApproved : t.topup.statusRejected}
                    </div>
                    <div className="text-xs text-muted">{fmtDate(r.created_at, locale)}</div>
                    {r.admin_note && <div className="mt-0.5 truncate text-xs italic text-muted">« {r.admin_note} »</div>}
                  </div>
                  {amount && <span className="shrink-0 text-sm font-bold tabular-nums text-ink">{amount}</span>}
                </li>
              );
            })}
          </ul>
        </section>
      )}

      {/* Support */}
      <a
        href={whatsappContactUrl(t.topup.contactWhatsappMsg)}
        target="_blank"
        rel="noopener noreferrer"
        className="press mx-auto mt-6 flex w-fit items-center gap-2 rounded-full bg-[#25D366]/12 px-4 py-2 text-sm font-semibold text-[#128C4B]"
      >
        <WhatsappLogo size={18} weight="fill" />
        {t.topup.contactTitle}
      </a>
    </main>
  );
}
