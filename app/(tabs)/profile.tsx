import { LinearGradient } from "expo-linear-gradient";
import { useFocusEffect, useRouter } from "expo-router";
import { useCallback, useState, type ReactNode } from "react";
import { Pressable, View } from "react-native";

import { DeleteAccountCard } from "@/components/DeleteAccountCard";
import { TabScreen } from "@/components/TabScreen";
import { BrandButton, SoftButton, Text } from "@/components/ui";
import { authApi } from "@/lib/api";
import { useTranslation } from "@/lib/i18n";
import { MONO } from "@/lib/theme";
import { useCanBuyCredits } from "@/lib/storePolicy";
import { useFiliere } from "@/lib/invite";
import { useSession } from "@/lib/useSession";

type ReferralInfo = { referral_code: string | null; referred_count: number; paid_referred_count: number };

type TopupRequest = {
  id: number;
  status: "pending" | "approved" | "rejected";
  created_at: string | null;
  admin_note: string | null;
  granted_mru_approx: number | null;
};

const cardShadow = { shadowColor: "#000", shadowOpacity: 0.05, shadowRadius: 2, shadowOffset: { width: 0, height: 1 }, elevation: 1 };

function fmtMRU(v: number, locale: string): string {
  return v.toLocaleString(locale === "ar" ? "ar-MR" : "fr-FR", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function fmtDate(iso: string | null, locale: string): string {
  if (!iso) return "—";
  try {
    return new Date(iso).toLocaleString(locale === "ar" ? "ar-MR" : "fr-FR", { dateStyle: "short", timeStyle: "short" });
  } catch {
    return iso;
  }
}

function fmtDateOnly(iso: string | null | undefined, locale: string): string {
  if (!iso) return "—";
  try {
    return new Date(iso).toLocaleDateString(locale === "ar" ? "ar-MR" : "fr-FR", { day: "2-digit", month: "long", year: "numeric" });
  } catch {
    return iso;
  }
}

function Card({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <View className={`mt-5 rounded-2xl border border-slate-200 bg-white p-5 ${className}`} style={cardShadow}>
      {children}
    </View>
  );
}

function SectionTitle({ children, className = "text-slate-500" }: { children: string; className?: string }) {
  return <Text className={`text-sm font-bold uppercase tracking-wide ${className}`}>{children}</Text>;
}

function Field({ label, value, mono }: { label: string; value: string; mono?: boolean }) {
  return (
    <View>
      <Text className="text-xs text-slate-500">{label}</Text>
      <Text className={`text-sm text-slate-800 ${mono ? "" : "font-semibold"}`} style={mono ? { fontFamily: MONO } : undefined}>
        {value}
      </Text>
    </View>
  );
}

const BADGE = {
  pending: { bg: "bg-amber-50 border-amber-200", fg: "text-amber-700" },
  approved: { bg: "bg-emerald-50 border-emerald-200", fg: "text-emerald-700" },
  rejected: { bg: "bg-red-50 border-red-200", fg: "text-red-700" },
} as const;

/** Écran Compte : même contenu que /profile du site. */
export default function Profile() {
  const router = useRouter();
  const { t, locale } = useTranslation();
  const ar = locale === "ar";
  const { user, loading, refresh } = useSession();
  const CAN_BUY_CREDITS = useCanBuyCredits();
  const [refInfo, setRefInfo] = useState<ReferralInfo | null>(null);
  const [topups, setTopups] = useState<TopupRequest[]>([]);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    const [ref, mine] = await Promise.all([
      authApi.get<ReferralInfo>("/api/referrals/me").catch(() => null),
      authApi.get<{ requests: TopupRequest[] }>("/api/credits/topup-requests/mine").catch(() => null),
    ]);
    setRefInfo(ref);
    if (mine) setTopups(mine.requests ?? []);
    setRefreshing(false);
  }, []);

  useFocusEffect(
    useCallback(() => {
      if (!user) return;
      void load();
      void refresh();
    }, [user, load, refresh]),
  );

  // Sans compte : ce qui est ouvert, et le compte proposé pour l'IA.
  if (!user && !loading) return <SansCompteProfil />;

  const balanceMru = user?.balance_mru ?? 0;
  const statusLabel = { pending: t.topup.statusPending, approved: t.topup.statusApproved, rejected: t.topup.statusRejected };

  return (
    <TabScreen refreshing={refreshing} onRefresh={() => { setRefreshing(true); void load(); void refresh(); }}>
      <Text className="text-2xl font-extrabold text-slate-900">{t.profile.title}</Text>

      {/* Identité */}
      <Card>
        <SectionTitle>{t.profile.sectionIdentity}</SectionTitle>
        <View className="mt-3 gap-2">
          <Field label={t.profile.fieldEmail} value={user?.email ?? "—"} />
          <Field label={t.profile.fieldNni} value={user?.nni_masked ?? "—"} mono />
          <Field label={t.profile.fieldWhatsapp} value={user?.whatsapp_masked ?? "—"} mono />
          <Field label={t.profile.fieldStatus} value={user?.is_admin ? t.profile.statusAdmin : t.profile.statusStudent} />
        </View>
      </Card>

      {/* Espace admin : seulement pour un compte admin (jamais pour un élève ni le compte de démonstration). */}
      {user?.is_admin ? (
        <Pressable onPress={() => router.push("/admin")} className="active:opacity-80">
          <Card className="flex-row items-center justify-between gap-3">
            <View className="flex-1">
              <SectionTitle className="text-slate-900">Espace admin</SectionTitle>
              <Text className="mt-1 text-xs text-slate-600">Recharges, utilisateurs, chiffres</Text>
            </View>
            <Text className="text-sm font-semibold text-indigo-600">Ouvrir →</Text>
          </Card>
        </Pressable>
      ) : null}

      {/* Crédits BacUp */}
      <View className="mt-5 overflow-hidden rounded-2xl border border-indigo-200" style={cardShadow}>
        <LinearGradient colors={["#fff1e6", "#fff8d6"]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={{ padding: 20 }}>
          <View className="flex-row items-start justify-between gap-3">
            <View className="flex-1">
              <SectionTitle className="text-indigo-700">{ar ? "رصيدي" : "Mes crédits"}</SectionTitle>
              <Text className="mt-2 text-4xl font-extrabold text-indigo-900" style={{ fontVariant: ["tabular-nums"] }}>
                {user?.dm_credits ?? 0}
              </Text>
              <Text className="mt-1 text-xs text-slate-600">
                {ar ? "1 رصيد = تصحيح واحد أو صورة واحدة · بلا انتهاء صلاحية" : "1 crédit = 1 correction ou 1 photo · sans expiration"}
              </Text>
              {CAN_BUY_CREDITS && balanceMru > 0 ? (
                <Text className="mt-2 text-xs text-slate-500">
                  {ar ? "المحفظة القديمة" : "Ancien portefeuille"} : {fmtMRU(balanceMru, locale)} {t.common.mru}
                  {user?.credits_expire_at
                    ? ` · ${t.profile.walletValidUntil.replace("{date}", fmtDateOnly(user.credits_expire_at, locale))}`
                    : ""}
                </Text>
              ) : null}
            </View>
            {CAN_BUY_CREDITS ? (
            <Pressable onPress={() => router.push("/(tabs)/topup")} className="active:opacity-80">
              <LinearGradient
                colors={["#4f46e5", "#059669"]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={{ borderRadius: 999, paddingHorizontal: 16, paddingVertical: 8 }}
              >
                <Text className="text-sm font-semibold text-white">{t.profile.btnWalletTopup}</Text>
              </LinearGradient>
            </Pressable>
            ) : null}
          </View>
        </LinearGradient>
      </View>

      {/* Parrainage (compact) */}
      {refInfo?.referral_code ? (
        <Card>
          <View className="flex-row items-start justify-between gap-3">
            <View className="flex-1">
              <SectionTitle>{t.profile.sectionReferrals}</SectionTitle>
              <Text className="mt-2 text-sm text-slate-700">
                {t.profile.referralCode}{" "}
                <Text className="font-bold text-slate-900" style={{ fontFamily: MONO, fontWeight: "700" }}>
                  {refInfo.referral_code}
                </Text>
              </Text>
              <Text className="mt-1 text-xs text-slate-500">
                {t.profile.referralStats
                  .replace("{referredCount}", String(refInfo.referred_count))
                  .replace(/{referredPlural}/g, refInfo.referred_count > 1 ? "s" : "")
                  .replace("{paidCount}", String(refInfo.paid_referred_count))}
              </Text>
            </View>
            <Pressable
              onPress={() => router.push("/(tabs)/referrals")}
              className="rounded-full border border-slate-200 bg-white px-3 py-1.5 active:bg-slate-50"
            >
              <Text className="text-xs font-semibold text-slate-700">{t.profile.btnReferralsDetails}</Text>
            </Pressable>
          </View>
        </Card>
      ) : null}

      {/* Historique de recharges (pas sur iOS : aucun achat dans l'app) */}
      {CAN_BUY_CREDITS ? (
      <Card>
        <View className="flex-row items-center justify-between gap-3">
          <View className="flex-1">
            <SectionTitle>{t.profile.sectionHistory}</SectionTitle>
          </View>
          <Pressable onPress={() => router.push("/(tabs)/topup")}>
            <Text className="text-xs font-semibold text-indigo-600">{t.profile.btnNewHistoryTopup}</Text>
          </Pressable>
        </View>
        {topups.length === 0 ? (
          <Text className="mt-3 text-sm text-slate-500">{t.profile.emptyHistory}</Text>
        ) : (
          <View className="mt-3">
            {topups.map((r, i) => (
              <View key={r.id} className={`flex-row items-center justify-between gap-3 py-3 ${i > 0 ? "border-t border-slate-100" : ""}`}>
                <View className="flex-1">
                  <View className="flex-row items-center gap-2">
                    <Text className="text-xs font-semibold text-slate-500">#{r.id}</Text>
                    <View className={`rounded-full border px-2.5 py-0.5 ${BADGE[r.status].bg}`}>
                      <Text className={`text-xs font-semibold ${BADGE[r.status].fg}`}>{statusLabel[r.status]}</Text>
                    </View>
                  </View>
                  <Text className="mt-0.5 text-xs text-slate-500">{fmtDate(r.created_at, locale)}</Text>
                  {r.admin_note ? (
                    <Text numberOfLines={1} className="mt-1 text-xs italic text-slate-600">
                      « {r.admin_note} »
                    </Text>
                  ) : null}
                </View>
                {r.granted_mru_approx != null ? (
                  <Text className="text-sm font-bold text-emerald-700">
                    +{fmtMRU(r.granted_mru_approx, locale)} {t.common.mru}
                  </Text>
                ) : null}
              </View>
            ))}
          </View>
        )}
      </Card>
      ) : null}

      {/* Suppression du compte (App Store 5.1.1(v)) */}
      <DeleteAccountCard />
    </TabScreen>
  );
}

/** Onglet Compte sans compte : ce qui est gratuit, la série, et le compte pour l'IA. */
function SansCompteProfil() {
  const router = useRouter();
  const { locale } = useTranslation();
  const ar = locale === "ar";
  const { filiere, choisir } = useFiliere();
  const libre = ar
    ? ["الباكالوريات والتصحيحات", "الدروس بصيغة PDF والمكتبة", "باك تجريبي يومي", "أول فيديو من كل فصل"]
    : ["Annales et corrigés", "Cours PDF et Bibliothèque", "Bac blanc du jour", "Première vidéo de chaque chapitre"];
  return (
    <TabScreen>
      <Text className="text-2xl font-extrabold text-slate-900">{ar ? "حسابي" : "Compte"}</Text>
      <Card>
        <SectionTitle>{ar ? "بدون حساب" : "Sans compte"}</SectionTitle>
        <Text className="mt-2 text-[13px] leading-5 text-slate-700">
          {ar ? "تستعمل BacUp بدون حساب. هذا مجاني:" : "Tu utilises BacUp sans compte. Tout ceci est gratuit :"}
        </Text>
        <View className="mt-2 gap-1">
          {libre.map((l) => (
            <Text key={l} className="text-[13px] text-slate-700">
              • {l}
            </Text>
          ))}
        </View>
        <Text className="mt-3 text-[13px] leading-5 text-slate-700">
          {ar
            ? "الحساب مجاني ويُطلب فقط للذكاء الاصطناعي. يحفظ أيضًا تقدّمك."
            : "Le compte est gratuit et n'est demandé que pour l'IA. Il garde aussi ta progression."}
        </Text>
        <View className="mt-4 gap-2.5">
          <BrandButton label={ar ? "أنشئ حسابي" : "Créer mon compte"} onPress={() => router.push("/(auth)/register")} />
          <SoftButton label={ar ? "لدي حساب، تسجيل الدخول" : "J'ai déjà un compte"} onPress={() => router.push("/(auth)/login")} />
        </View>
      </Card>
      <Card>
        <SectionTitle>{ar ? "شعبتي" : "Ma série"}</SectionTitle>
        <View className="mt-3 flex-row gap-2.5">
          {(["C", "D"] as const).map((f) => (
            <Pressable
              key={f}
              onPress={() => void choisir(f)}
              accessibilityRole="button"
              accessibilityState={{ selected: filiere === f }}
              className="flex-1 items-center rounded-2xl border py-3 active:scale-[0.97]"
              style={{ borderColor: filiere === f ? "#c2410c" : "#e5e7eb", backgroundColor: filiere === f ? "rgba(194,65,12,0.08)" : "#fff" }}
            >
              <Text className="text-[15px] font-bold" style={{ color: filiere === f ? "#c2410c" : "#334155" }}>
                {ar ? `شعبة ${f}` : `Série ${f}`}
              </Text>
            </Pressable>
          ))}
        </View>
      </Card>
    </TabScreen>
  );
}
