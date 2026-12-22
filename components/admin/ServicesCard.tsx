import { useEffect, useState } from "react";
import { View } from "react-native";

import { ActionButton, AdminCard, Notice } from "@/components/admin/AdminUi";
import { Text } from "@/components/ui";
import { adminApi, fmtDateTime, type AdminServices } from "@/lib/admin";
import { AlertsError, alertsEnabled, disableAlerts, enableAlerts } from "@/lib/alerts";
import { ApiError } from "@/lib/api";

/** Au-delà, c'est la surveillance elle-même qui est arrêtée. */
const STALE_MS = 10 * 60_000;

/** État des services, dernières pannes, et alertes sur ce téléphone. */
export function ServicesCard({ data }: { data: AdminServices }) {
  const [enabled, setEnabled] = useState<boolean | null>(null);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);

  useEffect(() => {
    void alertsEnabled().then(setEnabled);
  }, []);

  async function run(action: () => Promise<unknown>, done: string) {
    setBusy(true);
    setMsg(null);
    try {
      await action();
      setMsg({ ok: true, text: done });
    } catch (e) {
      const known = e instanceof AlertsError || e instanceof ApiError;
      setMsg({ ok: false, text: known ? e.message : "Ça n'a pas marché. Réessaie." });
    } finally {
      setEnabled(await alertsEnabled());
      setBusy(false);
    }
  }

  const { services, incidents } = data;
  const last = Math.max(0, ...services.map((s) => (s.checked_at ? Date.parse(s.checked_at) : 0)));
  const stale = Date.now() - last > STALE_MS;
  const past = incidents.filter((i) => i.ended_at).slice(0, 3);

  return (
    <AdminCard>
      <Text className="text-base font-bold text-ink">État de BacUp</Text>
      {stale ? (
        <Notice
          ok={false}
          text={last ? `Surveillance arrêtée depuis le ${fmtDateTime(new Date(last).toISOString())}.` : "La surveillance n'est pas encore active sur le serveur."}
        />
      ) : null}
      <View className="mt-3 flex-row flex-wrap gap-2">
        {services.map((s) => (
          <View key={s.name} className={`rounded-full px-3 py-1 ${s.ok ? "bg-emerald-50" : "bg-red-100"}`}>
            <Text className={`text-xs font-semibold ${s.ok ? "text-emerald-800" : "text-red-800"}`}>
              {s.label} : {s.ok ? "en marche" : "en panne"}
            </Text>
          </View>
        ))}
      </View>
      {incidents
        .filter((i) => !i.ended_at)
        .map((i) => (
          <Notice key={i.id} ok={false} text={`${i.label} ne répond plus depuis le ${fmtDateTime(i.started_at)} (${i.detail}).`} />
        ))}
      {past.map((i) => (
        <Text key={i.id} className="mt-2 text-xs text-slate-500">
          {i.label} : panne du {fmtDateTime(i.started_at)} au {fmtDateTime(i.ended_at)} ({i.detail})
        </Text>
      ))}
      {msg ? <Notice ok={msg.ok} text={msg.text} /> : null}
      {enabled === false ? (
        <ActionButton
          className="mt-3"
          label="Recevoir les alertes sur ce téléphone"
          busy={busy}
          onPress={() => void run(enableAlerts, "Alertes activées sur ce téléphone.")}
        />
      ) : null}
      {enabled ? (
        <View className="mt-3 flex-row gap-2">
          <ActionButton
            className="flex-1"
            tone="plain"
            label="Envoyer un essai"
            busy={busy}
            onPress={() => void run(adminApi.pushTest, "Essai envoyé : il arrive dans quelques secondes.")}
          />
          <ActionButton
            className="flex-1"
            tone="plain"
            label="Désactiver"
            busy={busy}
            onPress={() => void run(disableAlerts, "Alertes désactivées sur ce téléphone.")}
          />
        </View>
      ) : null}
    </AdminCard>
  );
}
