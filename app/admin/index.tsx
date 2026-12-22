import { useFocusEffect, useRouter } from "expo-router";
import { CaretRight, Receipt, Users } from "phosphor-react-native";
import { useCallback, useState, type ReactNode } from "react";
import { Pressable, View } from "react-native";

import { AdminCard, AdminScreen, Notice } from "@/components/admin/AdminUi";
import { ServicesCard } from "@/components/admin/ServicesCard";
import { Text } from "@/components/ui";
import { ApiError } from "@/lib/api";
import { adminApi, fmtMru, type AdminServices, type AdminStats } from "@/lib/admin";
import { colors } from "@/lib/theme";

function Stat({ label, value, hint, tone }: { label: string; value: string; hint: string; tone: string }) {
  return (
    <View className="mt-3 rounded-2xl border border-slate-200 bg-white p-4">
      <Text className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">{label}</Text>
      <Text className="mt-1 text-2xl font-extrabold" style={{ color: tone, fontVariant: ["tabular-nums"] }}>
        {value} <Text className="text-sm font-semibold text-slate-400">MRU</Text>
      </Text>
      <Text className="mt-1 text-[11px] text-slate-400">{hint}</Text>
    </View>
  );
}

function Entry({ icon, title, subtitle, onPress }: { icon: ReactNode; title: string; subtitle: string; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} className="active:opacity-80">
      <AdminCard className="flex-row items-center gap-3">
        <View className="h-11 w-11 items-center justify-center rounded-2xl" style={{ backgroundColor: "rgba(194,65,12,0.1)" }}>
          {icon}
        </View>
        <View className="flex-1">
          <Text className="text-base font-bold text-ink">{title}</Text>
          <Text className="text-xs text-slate-500">{subtitle}</Text>
        </View>
        <CaretRight size={18} color={colors.muted} />
      </AdminCard>
    </Pressable>
  );
}

/** Accueil de l'espace admin : chiffres + accès aux recharges et aux utilisateurs. */
export default function AdminHome() {
  const router = useRouter();
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [services, setServices] = useState<AdminServices | null>(null);
  const [pending, setPending] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    setError(null);
    try {
      const [s, p, sv] = await Promise.all([
        adminApi.stats(),
        adminApi.topups("pending"),
        // Absent tant que le serveur n'est pas à jour : l'écran s'affiche sans.
        adminApi.services().catch(() => null),
      ]);
      setServices(sv);
      setStats(s);
      setPending(p.requests.length);
    } catch (e) {
      setError(e instanceof ApiError ? e.message : "Erreur de chargement.");
    } finally {
      setRefreshing(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      void load();
    }, [load]),
  );

  return (
    <AdminScreen title="Espace admin" refreshing={refreshing} onRefresh={() => { setRefreshing(true); void load(); }}>
      {error ? <Notice ok={false} text={error} /> : null}

      {services ? <ServicesCard data={services} /> : null}

      <Entry
        icon={<Receipt size={22} color={colors.brand} weight="duotone" />}
        title="Recharges"
        subtitle={pending === null ? "Valider ou rejeter les demandes" : pending === 0 ? "Aucune demande en attente" : `${pending} en attente`}
        onPress={() => router.push("/admin/topups")}
      />
      <Entry
        icon={<Users size={22} color={colors.brand} weight="duotone" />}
        title="Utilisateurs"
        subtitle="Chercher, ajuster les crédits, créer un compte"
        onPress={() => router.push("/admin/users")}
      />

      {stats ? (
        <View className="mt-4">
          <Text className="text-sm font-bold uppercase tracking-wide text-slate-500">Chiffres</Text>
          <Stat label="Recharges reçues" value={fmtMru(stats.total_topups_mru)} hint="Total déposé par les élèves" tone={colors.ink} />
          <Stat
            label="Coût IA (estimé)"
            value={fmtMru(stats.estimated_provider_cost_mru)}
            hint={`Facturé ÷ marge ×${stats.margin_multiplier.toFixed(2)}`}
            tone="#c2410c"
          />
          <Stat
            label="Bénéfice (estimé)"
            value={fmtMru(stats.estimated_profit_mru)}
            hint={`Facturé − coût IA, sur ${fmtMru(stats.total_billed_mru)} MRU facturés`}
            tone={colors.brand2}
          />
        </View>
      ) : null}
    </AdminScreen>
  );
}
