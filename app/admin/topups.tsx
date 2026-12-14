import { useFocusEffect } from "expo-router";
import { CheckCircle } from "phosphor-react-native";
import { useCallback, useEffect, useState } from "react";
import { Image, Pressable, ScrollView, View } from "react-native";

import { ActionButton, AdminCard, AdminInput, AdminScreen, Label, Notice } from "@/components/admin/AdminUi";
import { ConfirmModal, Text } from "@/components/ui";
import { ApiError } from "@/lib/api";
import { adminApi, fmtDateTime, fmtMru, type AdminTopup, type TopupFilter } from "@/lib/admin";
import { loadToken } from "@/lib/auth";
import { AUTH_API_URL } from "@/lib/config";
import { colors } from "@/lib/theme";

const FILTERS: { id: TopupFilter; label: string }[] = [
  { id: "pending", label: "En attente" },
  { id: "approved", label: "Approuvées" },
  { id: "rejected", label: "Rejetées" },
  { id: "all", label: "Toutes" },
];

const BADGE = {
  pending: { label: "En attente", bg: "rgba(255,210,63,0.2)", fg: "#b45309" },
  approved: { label: "Approuvée", bg: "rgba(21,127,59,0.15)", fg: "#166534" },
  rejected: { label: "Rejetée", bg: "rgba(180,35,24,0.1)", fg: colors.rose },
} as const;

/** Preuve de paiement : image servie par auth-api avec le JWT admin. */
function Proof({ id }: { id: number }) {
  const [token, setToken] = useState<string | null>(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    void loadToken().then(setToken);
  }, []);
  if (!token) return null;
  if (failed) {
    return <Text className="mt-3 text-xs text-slate-500">Impossible d'afficher ce fichier ici (peut-être un PDF). Ouvre-le depuis l'admin du site.</Text>;
  }
  return (
    <View className="mt-3 overflow-hidden rounded-xl border border-slate-200 bg-slate-50">
      <Image
        source={{ uri: `${AUTH_API_URL}${adminApi.proofPath(id)}`, headers: { Authorization: `Bearer ${token}` } }}
        style={{ width: "100%", height: 420 }}
        resizeMode="contain"
        onError={() => setFailed(true)}
        accessibilityLabel={`Preuve de la demande ${id}`}
      />
    </View>
  );
}

function TopupItem({ row }: { row: AdminTopup }) {
  const [showProof, setShowProof] = useState(false);
  const [credits, setCredits] = useState(row.requested_pack_credits ? String(row.requested_pack_credits) : "");
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState<"approve" | "reject" | null>(null);
  const [confirm, setConfirm] = useState<"approve" | "reject" | null>(null);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const badge = BADGE[row.status];
  const n = Number(credits);
  const creditsOk = Number.isInteger(n) && n > 0;

  async function run(kind: "approve" | "reject") {
    setConfirm(null);
    setBusy(kind);
    setMsg(null);
    try {
      if (kind === "approve") {
        const r = await adminApi.approveTopup(row.id, n, note.trim());
        setMsg({ ok: true, text: `Approuvée : +${n} crédits. Nouveau solde : ${r.dm_credits}.` });
      } else {
        await adminApi.rejectTopup(row.id, note.trim());
        setMsg({ ok: true, text: "Demande rejetée." });
      }
    } catch (e) {
      setMsg({ ok: false, text: e instanceof ApiError ? e.message : "Erreur." });
    } finally {
      setBusy(null);
    }
  }

  return (
    <AdminCard>
      <View className="flex-row items-start justify-between gap-3">
        <View className="flex-1">
          <View className="flex-row flex-wrap items-center gap-2">
            <Text className="text-xs font-semibold text-slate-500">#{row.id}</Text>
            <View className="rounded-full px-2.5 py-0.5" style={{ backgroundColor: badge.bg }}>
              <Text className="text-xs font-semibold" style={{ color: badge.fg }}>{badge.label}</Text>
            </View>
          </View>
          <Text className="mt-1 text-sm font-semibold text-ink" numberOfLines={1}>{row.user_email}</Text>
          <Text className="text-xs text-slate-500">
            Envoyée le {fmtDateTime(row.created_at)}
            {row.reviewed_at ? ` · traitée le ${fmtDateTime(row.reviewed_at)}` : ""}
          </Text>
          {row.requested_pack_credits != null ? (
            <Text className="mt-1 text-sm font-bold text-indigo-700">
              Pack demandé : {row.requested_pack_credits} crédits
              {row.requested_pack_price_mru != null ? ` · ${row.requested_pack_price_mru} MRU attendus` : ""}
            </Text>
          ) : null}
          {row.dm_credits_granted != null ? (
            <Text className="mt-1 text-sm font-bold text-emerald-700">Crédits accordés : +{row.dm_credits_granted}</Text>
          ) : row.granted_mru_approx != null ? (
            <Text className="mt-1 text-sm font-bold text-emerald-700">Crédit accordé : +{fmtMru(row.granted_mru_approx)} MRU</Text>
          ) : null}
          {row.admin_note ? <Text className="mt-1 text-xs italic text-slate-600">Note : « {row.admin_note} »</Text> : null}
        </View>
        <Pressable
          onPress={() => setShowProof((s) => !s)}
          className="rounded-full border border-slate-200 bg-white px-3 py-1.5 active:bg-slate-50"
        >
          <Text className="text-xs font-semibold text-slate-700">{showProof ? "Masquer" : "Voir preuve"}</Text>
        </Pressable>
      </View>

      {showProof ? <Proof id={row.id} /> : null}

      {row.status === "pending" && !msg?.ok ? (
        <View className="mt-4 gap-3 border-t border-slate-100 pt-4">
          <View>
            <Label>Crédits BacUp à accorder</Label>
            <AdminInput value={credits} onChangeText={setCredits} keyboardType="number-pad" placeholder="ex : 30" />
          </View>
          <View>
            <Label>Note (facultatif)</Label>
            <AdminInput value={note} onChangeText={setNote} placeholder="Visible par l'élève" />
          </View>
          <View className="flex-row gap-2">
            <ActionButton
              label="Approuver"
              tone="green"
              className="flex-1"
              disabled={!creditsOk}
              busy={busy === "approve"}
              onPress={() => setConfirm("approve")}
            />
            <ActionButton label="Rejeter" tone="red" className="flex-1" busy={busy === "reject"} onPress={() => setConfirm("reject")} />
          </View>
        </View>
      ) : null}
      {msg ? <Notice ok={msg.ok} text={msg.text} /> : null}

      <ConfirmModal
        visible={confirm !== null}
        icon={<CheckCircle size={28} color={colors.rose} weight="duotone" />}
        title={confirm === "approve" ? `Accorder ${n} crédits ?` : "Rejeter la demande ?"}
        message={
          confirm === "approve"
            ? `${row.user_email} recevra ${n} crédits. Vérifie la preuve de paiement avant.`
            : `La demande #${row.id} de ${row.user_email} sera rejetée.`
        }
        cancelLabel="Annuler"
        confirmLabel={confirm === "approve" ? "Approuver" : "Rejeter"}
        onCancel={() => setConfirm(null)}
        onConfirm={() => confirm && void run(confirm)}
      />
    </AdminCard>
  );
}

export default function AdminTopups() {
  const [filter, setFilter] = useState<TopupFilter>("pending");
  const [rows, setRows] = useState<AdminTopup[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async (f: TopupFilter) => {
    setError(null);
    try {
      const r = await adminApi.topups(f);
      setRows(r.requests);
    } catch (e) {
      setError(e instanceof ApiError ? e.message : "Erreur de chargement.");
    } finally {
      setRefreshing(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      void load(filter);
    }, [load, filter]),
  );

  return (
    <AdminScreen title="Recharges" refreshing={refreshing} onRefresh={() => { setRefreshing(true); void load(filter); }}>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 6 }}>
        {FILTERS.map((f) => {
          const active = f.id === filter;
          return (
            <Pressable
              key={f.id}
              onPress={() => { setRows(null); setFilter(f.id); }}
              className={`rounded-full px-3.5 py-1.5 ${active ? "bg-slate-900" : "border border-slate-200 bg-white"}`}
            >
              <Text className={`text-xs font-semibold ${active ? "text-white" : "text-slate-700"}`}>{f.label}</Text>
            </Pressable>
          );
        })}
      </ScrollView>

      {error ? <Notice ok={false} text={error} /> : null}
      {rows && rows.length === 0 ? (
        <Text className="mt-6 text-center text-sm text-slate-500">Aucune demande.</Text>
      ) : null}
      {rows?.map((r) => (
        // Après une action, la carte garde son message jusqu'au prochain rafraîchissement.
        <TopupItem key={r.id} row={r} />
      ))}
    </AdminScreen>
  );
}
