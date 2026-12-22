import * as Clipboard from "expo-clipboard";
import * as ImagePicker from "expo-image-picker";
import { Redirect, useFocusEffect } from "expo-router";
import {
  Camera,
  Check,
  CheckCircle,
  ClockCountdown,
  Coins,
  CopySimple,
  Crown,
  Gift,
  PaperPlaneTilt,
  WarningCircle,
  WhatsappLogo,
  XCircle,
} from "phosphor-react-native";
import { useCallback, useState } from "react";
import { Image, Linking, Platform, Pressable, View } from "react-native";
import Svg, { Defs, RadialGradient, Rect, Stop } from "react-native-svg";

import { TabScreen } from "@/components/TabScreen";
import { BrandButton, BrandGradient, Surface, Text } from "@/components/ui";
import { ApiError, authApi } from "@/lib/api";
import { whatsappContactUrl } from "@/lib/contact";
import { useTranslation } from "@/lib/i18n";
import { colors, MONO, shadowBrand } from "@/lib/theme";
import { useCanBuyCredits } from "@/lib/storePolicy";
import { reducedAsset } from "@/lib/photo";
import { useSession } from "@/lib/useSession";

/** Numéros de paiement : identiques au site (app/src/app/topup/page.tsx). */
const PAYMENT_CHANNELS = [
  { label: "Bankily", value: "32353437" },
  { label: "Sedad", value: "32164356" },
];

type Pack = { credits: number; price_mru: number; unit_price_mru: number };
const FALLBACK_PACKS: Pack[] = [
  { credits: 10, price_mru: 10, unit_price_mru: 1 },
  { credits: 30, price_mru: 27, unit_price_mru: 0.9 },
  { credits: 100, price_mru: 80, unit_price_mru: 0.8 },
];

type TopupRequest = {
  id: number;
  status: "pending" | "approved" | "rejected";
  created_at: string | null;
  admin_note: string | null;
  granted_mru_approx: number | null;
  requested_pack_credits?: number | null;
  dm_credits_granted?: number | null;
};

const STATUS = {
  pending: { Icon: ClockCountdown, bg: "rgba(255,210,63,0.2)", fg: "#b45309" },
  approved: { Icon: CheckCircle, bg: "rgba(21,127,59,0.15)", fg: "#166534" },
  rejected: { Icon: XCircle, bg: "rgba(180,35,24,0.1)", fg: colors.rose },
} as const;

function fmtDate(iso: string | null, locale: string): string {
  if (!iso) return "—";
  try {
    return new Date(iso).toLocaleString(locale === "ar" ? "ar-MR" : "fr-FR", { dateStyle: "short", timeStyle: "short" });
  } catch {
    return iso;
  }
}

function requestAmount(r: TopupRequest, ar: boolean): string | null {
  if (r.dm_credits_granted != null) return `+${r.dm_credits_granted} ${ar ? "رصيد" : "crédits"}`;
  if (r.status === "approved" && r.granted_mru_approx != null) return `+${r.granted_mru_approx.toFixed(2)} MRU`;
  if (r.requested_pack_credits != null) return `${r.requested_pack_credits} ${ar ? "رصيد" : "crédits"}`;
  return null;
}

function StepTitle({ n, children }: { n: number; children: string }) {
  return (
    <View className="flex-row items-center gap-2">
      <View className="h-6 w-6 items-center justify-center rounded-full bg-brand">
        <Text className="text-[11px] font-bold text-white">{n}</Text>
      </View>
      <Text className="text-sm font-bold text-ink">{children}</Text>
    </View>
  );
}

/** Réservé à l'admin (et jamais sur iPhone) : sinon l'écran renvoie à l'accueil. */
export default function TopupRoute() {
  const canBuy = useCanBuyCredits();
  const { loading } = useSession();
  if (loading) return null;
  if (!canBuy) return <Redirect href="/(tabs)/home" />;
  return <Topup />;
}

/** Écran Recharger : même parcours que /topup du site (pack → virement → capture). */
function Topup() {
  const { t, locale } = useTranslation();
  const ar = locale === "ar";
  const { user, refresh } = useSession();
  const [packs, setPacks] = useState<Pack[]>(FALLBACK_PACKS);
  const [requests, setRequests] = useState<TopupRequest[]>([]);
  const [selected, setSelected] = useState<number>(30);
  const [asset, setAsset] = useState<ImagePicker.ImagePickerAsset | null>(null);
  const [copied, setCopied] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    try {
      const [c, mine] = await Promise.all([
        authApi.get<{ dm_packs?: Pack[] }>("/api/credits/me"),
        authApi.get<{ requests: TopupRequest[] }>("/api/credits/topup-requests/mine"),
      ]);
      if (c.dm_packs?.length) setPacks(c.dm_packs);
      setRequests(mine.requests ?? []);
    } catch {
      /* hors ligne : on garde les packs par défaut */
    } finally {
      setRefreshing(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      void load();
      void refresh();
    }, [load, refresh]),
  );

  const balance = user?.dm_credits ?? 0;
  const base = packs[0]?.unit_price_mru ?? 1;
  const best = packs[packs.length - 1]?.credits;
  const pack = packs.find((p) => p.credits === selected) ?? packs[1] ?? packs[0];

  async function pickProof() {
    if (Platform.OS !== "web") {
      const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!perm.granted) {
        setError(ar ? "اسمح بالوصول إلى الصور." : "Autorise l'accès à tes photos.");
        return;
      }
    }
    const r = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ["images"], quality: 1 });
    if (!r.canceled && r.assets[0]) {
      setAsset(await reducedAsset(r.assets[0]));
      setError(null);
      setSuccess(null);
    }
  }

  async function copy(v: string) {
    await Clipboard.setStringAsync(v);
    setCopied(v);
    setTimeout(() => setCopied(null), 1500);
  }

  async function submit() {
    if (!asset) return;
    setError(null);
    setSuccess(null);
    if (asset.fileSize && asset.fileSize > 6 * 1024 * 1024) {
      setError(ar ? "الملف ثقيل جدا (6 ميغا كحد أقصى)." : "Fichier trop lourd (max 6 Mo).");
      return;
    }
    setPending(true);
    try {
      const form = new FormData();
      const type = asset.mimeType ?? "image/jpeg";
      const name = asset.fileName ?? `preuve.${type.split("/")[1] ?? "jpg"}`;
      if (Platform.OS === "web") {
        form.append("file", await (await fetch(asset.uri)).blob(), name);
      } else {
        // Forme attendue par React Native pour un fichier.
        form.append("file", { uri: asset.uri, name, type } as unknown as Blob);
      }
      form.append("pack_credits", String(pack.credits));
      const r = await authApi.postForm<{ id: number; message?: string }>("/api/credits/topup-requests", form);
      setSuccess(r.message || t.topup.uploadSuccess.replace("{id}", String(r.id)));
      setAsset(null);
      void load();
    } catch (e) {
      setError(e instanceof ApiError ? e.message : t.topup.uploadError);
    } finally {
      setPending(false);
    }
  }

  return (
    <TabScreen refreshing={refreshing} onRefresh={() => { setRefreshing(true); void load(); void refresh(); }}>
      {/* Solde */}
      <View style={[shadowBrand, { borderRadius: 32 }]}>
        <BrandGradient style={{ borderRadius: 32, overflow: "hidden", paddingHorizontal: 24, paddingVertical: 28 }}>
          <Svg style={{ position: "absolute", top: -64, right: -48 }} width={192} height={192}>
            <Defs>
              <RadialGradient id="glow" cx="50%" cy="50%" r="50%">
                <Stop offset="0" stopColor="#fff" stopOpacity={0.22} />
                <Stop offset="1" stopColor="#fff" stopOpacity={0} />
              </RadialGradient>
            </Defs>
            <Rect width="192" height="192" fill="url(#glow)" />
          </Svg>
          <View className="flex-row items-center gap-4">
            <View className="h-14 w-14 items-center justify-center rounded-2xl bg-white/20">
              <Coins size={30} weight="fill" color="#fff" />
            </View>
            <View>
              <Text className="text-5xl font-extrabold leading-none text-white" style={{ fontVariant: ["tabular-nums"] }}>
                {balance}
              </Text>
              <Text className="mt-1 text-sm font-medium text-white/80">
                {ar ? "رصيد · 1 = تصحيح أو صورة" : "crédits · 1 = 1 correction ou 1 photo"}
              </Text>
            </View>
          </View>
        </BrandGradient>
      </View>

      {/* Packs + virement + preuve */}
      <Surface className="mt-5 p-5">
        <View className="gap-6">
          <View className="gap-4">
            <StepTitle n={1}>{ar ? "اختر الباقة" : "Choisis ton pack"}</StepTitle>
            <View className="flex-row gap-2.5">
              {packs.map((p) => {
                const on = p.credits === pack.credits;
                const saving = Math.round((1 - p.unit_price_mru / base) * 100);
                const inner = (
                  <View className="items-center px-2 pb-4 pt-5">
                    <Text className={`text-3xl font-extrabold ${on ? "text-white" : "text-ink"}`} style={{ fontVariant: ["tabular-nums"] }}>
                      {p.credits}
                    </Text>
                    <Text className={`text-[11px] font-semibold ${on ? "text-white/80" : "text-muted"}`}>{ar ? "رصيد" : "crédits"}</Text>
                    <View className="mt-3 rounded-full px-2.5 py-1" style={{ backgroundColor: on ? "rgba(255,255,255,0.2)" : "rgba(194,65,12,0.1)" }}>
                      <Text className={`text-sm font-bold ${on ? "text-white" : "text-brand"}`}>
                        {p.price_mru} {t.common.mru}
                      </Text>
                    </View>
                    {saving > 0 ? (
                      <Text className={`mt-1.5 text-[11px] font-bold ${on ? "text-white" : "text-green-700"}`}>−{saving}%</Text>
                    ) : null}
                  </View>
                );
                return (
                  <Pressable
                    key={p.credits}
                    onPress={() => setSelected(p.credits)}
                    accessibilityState={{ selected: on }}
                    className="flex-1 active:scale-[0.96]"
                  >
                    {on ? (
                      <View style={[shadowBrand, { borderRadius: 22 }]}>
                        <BrandGradient style={{ borderRadius: 22 }}>{inner}</BrandGradient>
                      </View>
                    ) : (
                      <Surface className="rounded-[22px]">{inner}</Surface>
                    )}
                    {p.credits === best ? (
                      <View className="absolute -top-2.5 self-center flex-row items-center gap-1 rounded-full px-2 py-0.5" style={{ backgroundColor: on ? "#fff" : colors.sun }}>
                        <Crown size={11} weight="fill" color={on ? colors.brand : colors.ink} />
                        <Text className={`text-[10px] font-bold ${on ? "text-brand" : "text-ink"}`}>{ar ? "الأفضل" : "Top"}</Text>
                      </View>
                    ) : null}
                  </Pressable>
                );
              })}
            </View>
          </View>

          <View className="gap-2">
            <StepTitle n={2}>{ar ? `أرسل ${pack.price_mru} أوقية إلى` : `Envoie ${pack.price_mru} MRU à`}</StepTitle>
            {PAYMENT_CHANNELS.map((c) => (
              <Pressable key={c.label} onPress={() => void copy(c.value)} className="active:scale-[0.98]">
                <Surface className="flex-row items-center gap-3 rounded-2xl px-4 py-3">
                  <Text className="text-xs font-bold text-muted">{c.label}</Text>
                  <Text className="ms-auto text-base font-bold tracking-wider text-ink" style={{ fontFamily: MONO, fontWeight: "700" }}>
                    {c.value}
                  </Text>
                  {copied === c.value ? <Check size={18} weight="bold" color="#15803d" /> : <CopySimple size={18} color={colors.muted} />}
                </Surface>
              </Pressable>
            ))}
          </View>

          <View className="gap-2">
            <StepTitle n={3}>{ar ? "أرسل لقطة شاشة التحويل" : "Envoie la capture du virement"}</StepTitle>
            <Pressable
              onPress={pickProof}
              className="items-center justify-center rounded-[22px] p-6"
              style={{ borderWidth: 2, borderStyle: "dashed", borderColor: "rgba(194,65,12,0.25)", backgroundColor: "rgba(194,65,12,0.05)" }}
            >
              {asset ? (
                <Image
                  source={{ uri: asset.uri }}
                  resizeMode="contain"
                  style={{ width: "100%", height: 224, borderRadius: 12 }}
                />
              ) : (
                <>
                  <View className="h-14 w-14 items-center justify-center rounded-2xl bg-white">
                    <Camera size={28} weight="duotone" color={colors.brand} />
                  </View>
                  <Text className="mt-2 text-xs text-muted">PNG · JPG · 6 Mo</Text>
                </>
              )}
            </Pressable>
          </View>

          {error ? (
            <View className="flex-row items-start gap-2 rounded-2xl px-4 py-3" style={{ backgroundColor: "rgba(180,35,24,0.1)" }}>
              <WarningCircle size={18} weight="fill" color={colors.rose} />
              <Text className="flex-1 text-sm font-medium" style={{ color: "#be123c" }}>{error}</Text>
            </View>
          ) : null}
          {success ? (
            <View className="flex-row items-start gap-2 rounded-2xl px-4 py-3" style={{ backgroundColor: "rgba(21,127,59,0.12)" }}>
              <CheckCircle size={18} weight="fill" color="#166534" />
              <Text className="flex-1 text-sm font-medium text-green-800">{success}</Text>
            </View>
          ) : null}

          <BrandButton
            label={pending ? t.topup.uploadBtnSending : ar ? `إرسال · ${pack.credits} رصيد` : `Envoyer · ${pack.credits} crédits`}
            onPress={submit}
            disabled={!asset || pending}
            icon={<PaperPlaneTilt size={18} weight="fill" color="#fff" />}
          />
        </View>
        <View className="mt-4 flex-row items-center justify-center gap-1.5">
          <Gift size={14} weight="fill" color={colors.brand} />
          <Text className="text-center text-xs text-muted">
            {ar ? "شحنك الأول = رصيد إضافي لك ولمن دعاك" : "1re recharge : crédits bonus pour toi et ton parrain"}
          </Text>
        </View>
      </Surface>

      {/* Historique */}
      {requests.length > 0 ? (
        <View className="mt-5">
          <Text className="mb-2 px-1 text-sm font-bold text-muted">{t.topup.myRequestsTitle}</Text>
          <Surface>
            {requests.map((r, i) => {
              const { Icon, bg, fg } = STATUS[r.status];
              const amount = requestAmount(r, ar);
              return (
                <View key={r.id} className={`flex-row items-center gap-3 px-4 py-3 ${i > 0 ? "border-t border-line" : ""}`}>
                  <View className="h-10 w-10 items-center justify-center rounded-2xl" style={{ backgroundColor: bg }}>
                    <Icon size={20} weight="fill" color={fg} />
                  </View>
                  <View className="flex-1">
                    <Text className="text-sm font-semibold text-ink">
                      {r.status === "pending" ? t.topup.statusPending : r.status === "approved" ? t.topup.statusApproved : t.topup.statusRejected}
                    </Text>
                    <Text className="text-xs text-muted">{fmtDate(r.created_at, locale)}</Text>
                    {r.admin_note ? (
                      <Text numberOfLines={1} className="mt-0.5 text-xs italic text-muted">
                        « {r.admin_note} »
                      </Text>
                    ) : null}
                  </View>
                  {amount ? <Text className="text-sm font-bold text-ink">{amount}</Text> : null}
                </View>
              );
            })}
          </Surface>
        </View>
      ) : null}

      {/* Support */}
      <Pressable
        onPress={() => void Linking.openURL(whatsappContactUrl(t.topup.contactWhatsappMsg))}
        className="mt-6 flex-row items-center gap-2 self-center rounded-full px-4 py-2 active:scale-[0.96]"
        style={{ backgroundColor: "rgba(37,211,102,0.12)" }}
      >
        <WhatsappLogo size={18} weight="fill" color="#128C4B" />
        <Text className="text-sm font-semibold" style={{ color: "#128C4B" }}>{t.topup.contactTitle}</Text>
      </Pressable>
    </TabScreen>
  );
}
