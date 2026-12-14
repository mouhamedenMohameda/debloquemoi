import { LinearGradient } from "expo-linear-gradient";
import { useCallback, useEffect, useState } from "react";
import { ActivityIndicator, View } from "react-native";

import { CopyChip, ShareWhatsAppChip } from "@/components/CopyChip";
import { TabScreen } from "@/components/TabScreen";
import { Text } from "@/components/ui";
import { ApiError, authApi } from "@/lib/api";
import { useTranslation } from "@/lib/i18n";
import { useCanBuyCredits } from "@/lib/storePolicy";
import { colors, MONO } from "@/lib/theme";

type ReferralInfo = {
  referral_code: string | null;
  share_url: string | null;
  referred_count: number;
  paid_referred_count: number;
  bonus_signup_credits: number;
  bonus_paid_credits_referrer: number;
  bonus_paid_credits_referred: number;
};

const card = "rounded-2xl border border-slate-200 bg-white p-4";
const cardShadow = { shadowColor: "#000", shadowOpacity: 0.05, shadowRadius: 2, shadowOffset: { width: 0, height: 1 }, elevation: 1 };

/** Écran Parrainage : même contenu que /referrals du site. */
export default function Referrals() {
  const CAN_BUY_CREDITS = useCanBuyCredits();
  const { t, locale } = useTranslation();
  const [info, setInfo] = useState<ReferralInfo | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    try {
      setInfo(await authApi.get<ReferralInfo>("/api/referrals/me"));
      setError(null);
    } catch (e) {
      setError(e instanceof ApiError ? e.message : "Error");
    } finally {
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const code = info?.referral_code ?? null;
  const shareUrl = info?.share_url ?? null;
  const shareMessage = code
    ? t.referrals.shareMessage.replace("{code}", code) + (shareUrl ? `\n👉 ${shareUrl}` : "")
    : "";

  return (
    <TabScreen refreshing={refreshing} onRefresh={() => { setRefreshing(true); void load(); }}>
      <Text className="text-2xl font-extrabold text-slate-900">{t.referrals.title}</Text>
      <Text className="mt-1 text-sm text-slate-600">{t.referrals.subtitle}</Text>

      {error ? (
        <View className="items-center py-16">
          <Text className="text-xl font-bold text-slate-900">{t.common.error}</Text>
          <Text className="mt-2 text-sm text-red-600">{error}</Text>
        </View>
      ) : !info ? (
        <ActivityIndicator className="mt-10" color={colors.brand} />
      ) : (
        <>
          {/* Code */}
          <View className="mt-6 overflow-hidden rounded-2xl border border-slate-200" style={cardShadow}>
            <LinearGradient colors={["#fff1e6", "#ffffff", "#fff8d6"]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={{ padding: 20 }}>
              <Text className="text-xs font-semibold uppercase tracking-wide text-slate-500">{t.referrals.yourCode}</Text>
              {code ? (
                <>
                  <View className="mt-1 flex-row flex-wrap items-center gap-3">
                    <Text className="text-3xl font-extrabold tracking-widest text-slate-900" style={{ fontFamily: MONO, fontWeight: "800" }}>
                      {code}
                    </Text>
                    <CopyChip text={code} label={t.referrals.btnCopyCode} />
                  </View>
                  {shareUrl ? (
                    <View className="mt-3">
                      <Text className="text-xs font-semibold uppercase tracking-wide text-slate-500">{t.referrals.yourLink}</Text>
                      <View className="mt-1 flex-row flex-wrap items-center gap-2">
                        <View className="rounded-lg border border-slate-200 bg-white px-3 py-1.5">
                          <Text className="text-xs text-slate-700" style={{ fontFamily: MONO }}>{shareUrl}</Text>
                        </View>
                        <CopyChip text={shareUrl} label={t.referrals.btnCopyLink} />
                      </View>
                    </View>
                  ) : null}
                  <View className="mt-4">
                    <ShareWhatsAppChip text={shareMessage} label={t.referrals.whatsappShareBtn} />
                  </View>
                </>
              ) : (
                <Text className="mt-2 text-sm text-slate-600">{t.referrals.codeUnavailable}</Text>
              )}
            </LinearGradient>
          </View>

          {/* Stats */}
          <View className="mt-6 flex-row gap-3">
            <View className={`flex-1 ${card}`} style={cardShadow}>
              <Text className="text-xs font-semibold uppercase tracking-wide text-slate-500">{t.referrals.statReferredCount}</Text>
              <Text className="mt-1 text-3xl font-extrabold text-slate-900">{info.referred_count}</Text>
            </View>
            {CAN_BUY_CREDITS ? (
              <View className={`flex-1 ${card}`} style={cardShadow}>
                <Text className="text-xs font-semibold uppercase tracking-wide text-slate-500">{t.referrals.statPaidCount}</Text>
                <Text className="mt-1 text-3xl font-extrabold text-emerald-700">{info.paid_referred_count}</Text>
              </View>
            ) : null}
          </View>

          {/* Comment ça marche */}
          <View className={`mt-6 p-5 ${card}`} style={cardShadow}>
            <Text className="text-base font-bold text-slate-900">{t.referrals.howItWorksTitle}</Text>
            <View className="mt-3 gap-2.5">
              <Text className="text-sm text-slate-700">{t.referrals.howItWorksStep1}</Text>
              <Text className="text-sm text-slate-700">
                {t.referrals.howItWorksStep2.replace(
                  "{bonusText}",
                  info.bonus_signup_credits > 0
                    ? t.referrals.bonusTextBoth.replace("{amount}", String(info.bonus_signup_credits))
                    : "",
                )}
              </Text>
              {CAN_BUY_CREDITS ? (
              <View className="gap-1">
                <Text className="text-sm text-slate-700">{t.referrals.howItWorksStep3}</Text>
                <View className={`gap-1 ${locale === "ar" ? "mr-5" : "ml-5"}`}>
                  <Text className="text-xs text-slate-600">• {t.referrals.howItWorksBonusReferrer.replace("{amount}", String(info.bonus_paid_credits_referrer))}</Text>
                  <Text className="text-xs text-slate-600">• {t.referrals.howItWorksBonusReferred.replace("{amount}", String(info.bonus_paid_credits_referred))}</Text>
                </View>
              </View>
              ) : null}
            </View>
          </View>
        </>
      )}
    </TabScreen>
  );
}
