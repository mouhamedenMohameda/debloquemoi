import { useRouter } from "expo-router";
import { Gift, WarningCircle, WhatsappLogo } from "phosphor-react-native";
import { Linking, Pressable, View } from "react-native";

import { Text } from "@/components/ui";
import { whatsappContactUrl } from "@/lib/contact";
import { useTranslation } from "@/lib/i18n";
import { noCreditsCopy } from "@/lib/noCredits";
import { colors } from "@/lib/theme";

/**
 * Élève sans crédit : quoi faire, avec deux boutons (Parrainage, WhatsApp).
 * Pas de prix ni de recharge : voir lib/noCredits.ts.
 */
export function NoCreditsHelp({ className = "" }: { className?: string }) {
  const router = useRouter();
  const { t, locale } = useTranslation();
  const copy = noCreditsCopy(locale === "ar");
  return (
    <View className={`gap-3 rounded-2xl px-4 py-3 ${className}`} style={{ backgroundColor: "rgba(180,35,24,0.08)" }}>
      <View className="flex-row items-start gap-2">
        <WarningCircle size={18} weight="fill" color={colors.rose} />
        <View className="flex-1 gap-0.5">
          <Text className="text-sm font-bold" style={{ color: "#be123c" }}>{copy.title}</Text>
          <Text className="text-[13px] text-ink">{copy.body}</Text>
        </View>
      </View>
      <View className="flex-row gap-2">
        <Pressable
          onPress={() => router.push("/(tabs)/referrals")}
          className="flex-1 flex-row items-center justify-center gap-1.5 rounded-full border border-line bg-white px-3 py-2 active:scale-[0.97]"
        >
          <Gift size={16} weight="fill" color={colors.brand} />
          <Text className="text-[13px] font-bold text-brand">{copy.referral}</Text>
        </Pressable>
        <Pressable
          onPress={() => void Linking.openURL(whatsappContactUrl(t.common.contactWhatsappMsg))}
          className="flex-1 flex-row items-center justify-center gap-1.5 rounded-full px-3 py-2 active:scale-[0.97]"
          style={{ backgroundColor: "#25D366" }}
        >
          <WhatsappLogo size={16} weight="fill" color="#fff" />
          <Text className="text-[13px] font-bold text-white">{copy.contact}</Text>
        </Pressable>
      </View>
    </View>
  );
}
