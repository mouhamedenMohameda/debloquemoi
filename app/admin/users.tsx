import { Key, MagnifyingGlass, UserPlus } from "phosphor-react-native";
import { useCallback, useEffect, useState } from "react";
import { Pressable, View } from "react-native";

import {
  ActionButton,
  AdminCard,
  AdminInput,
  AdminScreen,
  CredentialsBox,
  Label,
  Notice,
} from "@/components/admin/AdminUi";
import { ConfirmModal, Text } from "@/components/ui";
import { ApiError } from "@/lib/api";
import { adminApi, fmtDateTime, type AdminUser, type TempPassword } from "@/lib/admin";
import { normalizeWhatsapp } from "@/lib/phone";
import { colors } from "@/lib/theme";

const PAGE = 30;

function errText(e: unknown, fallback: string): string {
  return e instanceof ApiError ? e.message : fallback;
}

/** Création d'un compte élève (identifiant = numéro WhatsApp). */
function CreateUser({ onCreated }: { onCreated: () => void }) {
  const [open, setOpen] = useState(false);
  const [whatsapp, setWhatsapp] = useState("");
  const [filiere, setFiliere] = useState<"C" | "D" | null>(null);
  const [credits, setCredits] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [created, setCreated] = useState<(TempPassword & { dm_credits: number }) | null>(null);

  async function submit() {
    setError(null);
    // La saisie part telle quelle : le serveur l'enregistre en +222XXXXXXXX et repère les doublons.
    if (!normalizeWhatsapp(whatsapp)) return setError("Numéro WhatsApp invalide.");
    const c = credits.trim() === "" ? undefined : Number(credits);
    if (c !== undefined && (!Number.isInteger(c) || c < 0)) return setError("Crédits : nombre entier ≥ 0.");
    setBusy(true);
    try {
      const r = await adminApi.createUser({ whatsapp: whatsapp.trim(), bac_filiere: filiere ?? undefined, credits: c });
      setCreated(r);
      setWhatsapp("");
      setCredits("");
      setFiliere(null);
      onCreated();
    } catch (e) {
      setError(errText(e, "Erreur lors de la création."));
    } finally {
      setBusy(false);
    }
  }

  if (!open) {
    return (
      <Pressable onPress={() => setOpen(true)} className="active:opacity-80">
        <AdminCard className="flex-row items-center gap-3">
          <UserPlus size={22} color={colors.brand} weight="duotone" />
          <Text className="flex-1 text-sm font-bold text-ink">Créer un compte élève</Text>
        </AdminCard>
      </Pressable>
    );
  }
  return (
    <AdminCard>
      <Text className="text-base font-bold text-ink">Créer un compte élève</Text>
      <View className="mt-3 gap-3">
        <View>
          <Label>Numéro WhatsApp</Label>
          <AdminInput value={whatsapp} onChangeText={setWhatsapp} keyboardType="phone-pad" placeholder="ex : 32 12 34 56" />
        </View>
        <View>
          <Label>Série (facultatif)</Label>
          <View className="flex-row gap-2">
            {(["C", "D"] as const).map((f) => (
              <Pressable
                key={f}
                onPress={() => setFiliere(filiere === f ? null : f)}
                className={`rounded-full px-4 py-1.5 ${filiere === f ? "bg-slate-900" : "border border-slate-200 bg-white"}`}
              >
                <Text className={`text-sm font-semibold ${filiere === f ? "text-white" : "text-slate-700"}`}>{f}</Text>
              </Pressable>
            ))}
          </View>
        </View>
        <View>
          <Label>Crédits offerts (vide = valeur par défaut)</Label>
          <AdminInput value={credits} onChangeText={setCredits} keyboardType="number-pad" placeholder="ex : 5" />
        </View>
        <View className="flex-row gap-2">
          <ActionButton label="Annuler" tone="plain" className="flex-1" onPress={() => { setOpen(false); setCreated(null); setError(null); }} />
          <ActionButton label="Créer" className="flex-1" busy={busy} onPress={() => void submit()} />
        </View>
      </View>
      {error ? <Notice ok={false} text={error} /> : null}
      {created ? (
        <>
          <Notice ok text={`Compte #${created.user_id} créé avec ${created.dm_credits} crédits.`} />
          <CredentialsBox login={created.login} password={created.temp_password} />
        </>
      ) : null}
    </AdminCard>
  );
}

function UserItem({ initial }: { initial: AdminUser }) {
  const [user, setUser] = useState(initial);
  const [open, setOpen] = useState(false);
  const [delta, setDelta] = useState("");
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState<"credits" | "reset" | null>(null);
  const [confirm, setConfirm] = useState<"credits" | "reset" | null>(null);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [temp, setTemp] = useState<TempPassword | null>(null);
  const n = Number(delta);
  const deltaOk = Number.isInteger(n) && n !== 0;

  async function run(kind: "credits" | "reset") {
    setConfirm(null);
    setBusy(kind);
    setMsg(null);
    try {
      if (kind === "credits") {
        const r = await adminApi.grantCredits(user.id, n, note.trim());
        setUser((u) => ({ ...u, dm_credits: r.dm_credits }));
        setMsg({ ok: true, text: `${n > 0 ? "+" : ""}${n} crédits. Nouveau solde : ${r.dm_credits}.` });
        setDelta("");
        setNote("");
      } else {
        const r = await adminApi.resetPassword(user.id);
        setTemp(r);
        setUser((u) => ({ ...u, must_change_password: true }));
      }
    } catch (e) {
      setMsg({ ok: false, text: errText(e, "Erreur.") });
    } finally {
      setBusy(null);
    }
  }

  return (
    <AdminCard>
      <Pressable onPress={() => setOpen((o) => !o)} className="flex-row items-center gap-3">
        <View className="flex-1">
          <Text className="text-sm font-semibold text-ink" numberOfLines={1}>
            {user.whatsapp_phone ?? user.email}
            {user.is_admin ? "  · admin" : ""}
          </Text>
          {user.whatsapp_phone ? (
            <Text className="text-xs text-slate-500" numberOfLines={1}>{user.email}</Text>
          ) : null}
          <Text className="text-[11px] text-slate-400">
            #{user.id} · créé le {fmtDateTime(user.created_at)}
            {user.must_change_password ? " · mot de passe provisoire" : ""}
          </Text>
        </View>
        <View className="items-end">
          <Text className="text-lg font-extrabold text-ink" style={{ fontVariant: ["tabular-nums"] }}>{user.dm_credits}</Text>
          <Text className="text-[11px] text-slate-500">crédits</Text>
        </View>
      </Pressable>

      {open ? (
        <View className="mt-4 gap-3 border-t border-slate-100 pt-4">
          <View>
            <Label>Ajouter ou retirer des crédits</Label>
            <AdminInput value={delta} onChangeText={setDelta} keyboardType="numbers-and-punctuation" placeholder="ex : 10 ou -5" />
          </View>
          <View>
            <Label>Motif (facultatif)</Label>
            <AdminInput value={note} onChangeText={setNote} placeholder="ex : geste commercial" />
          </View>
          <ActionButton label="Appliquer" disabled={!deltaOk} busy={busy === "credits"} onPress={() => setConfirm("credits")} />
          <ActionButton
            label="Réinitialiser le mot de passe"
            tone="plain"
            busy={busy === "reset"}
            onPress={() => setConfirm("reset")}
          />
        </View>
      ) : null}
      {msg ? <Notice ok={msg.ok} text={msg.text} /> : null}
      {temp ? <CredentialsBox login={temp.login} password={temp.temp_password} /> : null}

      <ConfirmModal
        visible={confirm !== null}
        icon={<Key size={28} color={colors.rose} weight="duotone" />}
        title={
          confirm === "credits"
            ? `${n > 0 ? "Ajouter" : "Retirer"} ${Math.abs(n)} crédits ?`
            : "Nouveau mot de passe ?"
        }
        message={
          confirm === "credits"
            ? `Solde actuel de ${user.whatsapp_phone ?? user.email} : ${user.dm_credits} crédits.`
            : `L'ancien mot de passe de ${user.whatsapp_phone ?? user.email} ne marchera plus. Tu devras lui envoyer le nouveau.`
        }
        cancelLabel="Annuler"
        confirmLabel="Confirmer"
        onCancel={() => setConfirm(null)}
        onConfirm={() => confirm && void run(confirm)}
      />
    </AdminCard>
  );
}

export default function AdminUsers() {
  const [q, setQ] = useState("");
  const [applied, setApplied] = useState("");
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  // Change à chaque rechargement complet, pour recréer les cartes avec les données fraîches.
  const [generation, setGeneration] = useState(0);

  const load = useCallback(async (query: string, offset: number) => {
    setLoading(true);
    setError(null);
    try {
      const r = await adminApi.users(query, offset, PAGE);
      setTotal(r.total);
      setUsers((prev) => (offset === 0 ? r.users : [...prev, ...r.users]));
      if (offset === 0) setGeneration((g) => g + 1);
    } catch (e) {
      setError(errText(e, "Erreur de chargement."));
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    void load(applied, 0);
  }, [load, applied]);

  const search = () => setApplied(q.trim());

  return (
    <AdminScreen title="Utilisateurs" refreshing={refreshing} onRefresh={() => { setRefreshing(true); void load(applied, 0); }}>
      <View className="flex-row items-center gap-2">
        <View className="flex-1">
          <AdminInput
            value={q}
            onChangeText={setQ}
            placeholder="Numéro ou e-mail"
            autoCapitalize="none"
            autoCorrect={false}
            returnKeyType="search"
            onSubmitEditing={search}
          />
        </View>
        <Pressable onPress={search} className="h-11 w-11 items-center justify-center rounded-xl bg-slate-900 active:opacity-80">
          <MagnifyingGlass size={20} color="#fff" weight="bold" />
        </Pressable>
      </View>
      {applied ? (
        <Pressable onPress={() => { setQ(""); setApplied(""); }} className="mt-2 self-start">
          <Text className="text-xs font-semibold text-indigo-600">Effacer la recherche</Text>
        </Pressable>
      ) : null}

      <CreateUser onCreated={() => void load(applied, 0)} />

      {error ? <Notice ok={false} text={error} /> : null}
      <Text className="mt-4 text-xs text-slate-500">
        {total} compte{total > 1 ? "s" : ""}
        {applied ? ` pour « ${applied} »` : ""}
      </Text>
      {users.map((u) => (
        <UserItem key={`${generation}-${u.id}`} initial={u} />
      ))}
      {users.length < total ? (
        <ActionButton
          label="Afficher plus"
          tone="plain"
          className="mt-4"
          busy={loading}
          onPress={() => void load(applied, users.length)}
        />
      ) : null}
      <Text className="mt-6 text-center text-[11px] text-slate-400">
        Les montants MRU de l'ancien portefeuille restent sur l'admin du site.
      </Text>
    </AdminScreen>
  );
}
