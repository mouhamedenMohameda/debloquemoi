import type { AdminServices } from "@/lib/auth-api";

/** Au-delà, c'est la surveillance elle-même qui est arrêtée. */
const STALE_MS = 10 * 60_000;

const fmt = (iso: string) =>
  new Date(iso).toLocaleString("fr-FR", { dateStyle: "short", timeStyle: "short", timeZone: "Africa/Nouakchott" });

/** Services en marche ou en panne, et dernières pannes. */
export function ServicesCard({ data }: { data: AdminServices }) {
  const { services, incidents } = data;
  if (services.length === 0) return null;
  const last = Math.max(...services.map((s) => (s.checked_at ? Date.parse(s.checked_at) : 0)));
  const stale = Date.now() - last > STALE_MS;
  const past = incidents.filter((i) => i.ended_at).slice(0, 5);
  return (
    <section aria-label="État des services" className="mt-5 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
      {stale && (
        <p className="mb-3 rounded-xl bg-amber-50 p-3 text-sm text-amber-800">
          La surveillance est arrêtée depuis le {fmt(new Date(last).toISOString())} : cet état n&apos;est plus à jour.
        </p>
      )}
      <ul className="flex flex-wrap gap-2">
        {services.map((s) => (
          <li
            key={s.name}
            className={`rounded-full px-3 py-1 text-xs font-semibold ${s.ok ? "bg-emerald-50 text-emerald-800" : "bg-red-100 text-red-800"}`}
          >
            {s.label} : {s.ok ? "en marche" : "en panne"}
          </li>
        ))}
      </ul>
      {incidents
        .filter((i) => !i.ended_at)
        .map((i) => (
          <p key={i.id} className="mt-3 text-sm font-medium text-red-700">
            {i.label} ne répond plus depuis le {fmt(i.started_at)} ({i.detail}).
          </p>
        ))}
      {past.length > 0 && (
        <details className="mt-3 text-xs text-slate-600">
          <summary className="cursor-pointer font-semibold">Dernières pannes</summary>
          <ul className="mt-2 space-y-1">
            {past.map((i) => (
              <li key={i.id}>
                {i.label} : du {fmt(i.started_at)} au {fmt(i.ended_at!)} ({i.detail})
              </li>
            ))}
          </ul>
        </details>
      )}
    </section>
  );
}
