/**
 * /admin/abonnes — abonnés vidéos : ceux qui finissent dans les 7 jours (à
 * relancer sur WhatsApp), tous les actifs, et ce qui a été noté ce mois-ci.
 * Activer ou prolonger un compte se fait depuis sa fiche (Utilisateurs).
 */
import Link from "next/link";
import { redirect } from "next/navigation";

import { AuthApiError, adminVideoSubscribers, me, type VideoSubscribers } from "@/lib/auth-api";
import { getJwt } from "@/lib/session";

export const metadata = { title: "Admin — Abonnés vidéos" };
export const dynamic = "force-dynamic";

function fmtJour(iso: string | null): string {
  if (!iso) return "—";
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? iso : d.toLocaleDateString("fr-FR", { day: "numeric", month: "short", year: "numeric" });
}

function joursRestants(iso: string | null): number | null {
  if (!iso) return null;
  const t = new Date(iso).getTime();
  return Number.isNaN(t) ? null : Math.max(0, Math.ceil((t - Date.now()) / 86_400_000));
}

function Liste({ titre, data }: { titre: string; data: VideoSubscribers }) {
  return (
    <section className="mt-6">
      <h2 className="text-sm font-bold text-slate-900">
        {titre} <span className="font-normal text-slate-500">({data.subscribers.length})</span>
      </h2>
      {data.subscribers.length === 0 ? (
        <p className="mt-2 text-sm text-slate-500">Personne.</p>
      ) : (
        <ul className="mt-2 divide-y divide-slate-100 rounded-2xl border border-slate-200 bg-white">
          {data.subscribers.map((s) => (
            <li key={s.id} className="flex items-center justify-between gap-3 px-3 py-2 text-sm">
              <Link href={`/admin/users?q=${encodeURIComponent(s.whatsapp_phone || s.email)}`} className="min-w-0 truncate font-mono text-indigo-700 hover:underline">
                {s.whatsapp_phone || s.email}
              </Link>
              <span className="shrink-0 text-xs text-slate-600">
                {s.bac_filiere ? `Série ${s.bac_filiere} · ` : ""}jusqu&apos;au {fmtJour(s.video_sub_until)} ({joursRestants(s.video_sub_until)} j)
              </span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

export default async function AdminAbonnesPage() {
  const jwt = await getJwt();
  if (!jwt) redirect("/login?next=/admin/abonnes");
  try {
    const r = await me(jwt);
    if (!r.user.is_admin) {
      return (
        <main className="mx-auto max-w-2xl px-4 py-16 text-center">
          <h1 className="text-2xl font-extrabold text-slate-900">Accès refusé</h1>
          <p className="mt-2 text-sm text-slate-600">Cette page est réservée aux administrateurs.</p>
        </main>
      );
    }
  } catch (e) {
    if (e instanceof AuthApiError && e.status === 401) redirect("/login?next=/admin/abonnes");
    throw e;
  }

  let expiring: VideoSubscribers | null = null;
  let active: VideoSubscribers | null = null;
  let error: string | null = null;
  try {
    [expiring, active] = await Promise.all([adminVideoSubscribers(jwt, "expiring"), adminVideoSubscribers(jwt, "active")]);
  } catch (e) {
    error = e instanceof AuthApiError ? e.message : "auth-api ne répond pas.";
  }

  return (
    <main className="mx-auto max-w-3xl px-4 py-8">
      <h1 className="text-xl font-extrabold text-slate-900">Abonnés vidéos</h1>
      <p className="mt-1 text-sm text-slate-600">
        Pour activer ou prolonger un abonnement, ouvre la fiche de l&apos;élève dans{" "}
        <Link href="/admin/users" className="text-indigo-700 underline">Utilisateurs</Link>.
      </p>
      {error && <p className="mt-4 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}
      {active && (
        <div className="mt-4 grid grid-cols-3 gap-2">
          <div className="rounded-2xl border border-slate-200 bg-white p-3">
            <div className="text-2xl font-extrabold tabular-nums text-violet-700">{active.active_total}</div>
            <div className="text-xs text-slate-500">abonnés actifs</div>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-3">
            <div className="text-2xl font-extrabold tabular-nums text-slate-900">{active.month.activations}</div>
            <div className="text-xs text-slate-500">activations ce mois</div>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-3">
            <div className="text-2xl font-extrabold tabular-nums text-emerald-700">{active.month.amount_mru.toLocaleString("fr-FR")}</div>
            <div className="text-xs text-slate-500">MRU notés ce mois</div>
          </div>
        </div>
      )}
      {expiring && <Liste titre="Finissent dans les 7 jours" data={expiring} />}
      {active && <Liste titre="Tous les abonnés actifs" data={active} />}
    </main>
  );
}
