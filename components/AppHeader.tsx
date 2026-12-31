import { useRouter } from "expo-router";
import { Coins, SignIn, SignOut, WarningCircle, WhatsappLogo } from "phosphor-react-native";
import { useState } from "react";
import { Linking, Pressable, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { BrandMark } from "@/components/BrandMark";
import { LanguageToggle } from "@/components/LanguageToggle";
import { BrandTile, ConfirmModal, Text } from "@/components/ui";
import { whatsappContactUrl } from "@/lib/contact";
import { useTranslation } from "@/lib/i18n";
import { colors, shadowSoft } from "@/lib/theme";
import { useCanBuyCredits } from "@/lib/storePolicy";
import { useSession } from "@/lib/useSession";

/** En-tête du site (Header.tsx) : logo, crédits, WhatsApp, langue, déconnexion. */
export function AppHeader() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { t, locale } = useTranslation();
  const ar = locale === "ar";
  const { user, loading, logout } = useSession();
  const CAN_BUY_CREDITS = useCanBuyCredits();
  const [confirm, setConfirm] = useState(false);
  const credits = user?.dm_credits ?? null;
  const low = credits !== null && credits < 3;
  const tone =
    credits === 0
      ? { bg: "rgba(239,68,68,0.1)", fg: "#dc2626" }
      : low
        ? { bg: "rgba(255,210,63,0.2)", fg: "#b45309" }
        : { bg: "rgba(21,127,59,0.12)", fg: "#166534" };

  return (
    <View
      style={{ paddingTop: insets.top, backgroundColor: "rgba(255,248,239,0.85)", borderBottomWidth: 1, borderColor: colors.line }}
    >
      <View className="flex-row items-center justify-between gap-3 px-4 py-2.5">
        <Pressable onPress={() => router.navigate("/(tabs)/home")} accessibilityLabel="BacUp" className="active:scale-[0.96]">
          <BrandTile size={36} radius={14}>
            <BrandMark size={20} />
          </BrandTile>
        </Pressable>

        <View className="flex-row items-center gap-1.5">
          {credits !== null && (
            <Pressable
              onPress={() => (CAN_BUY_CREDITS ? router.navigate("/(tabs)/topup") : router.navigate("/(tabs)/profile"))}
              className="flex-row items-center gap-1.5 rounded-full px-3 py-1.5 active:scale-[0.96]"
              style={{ backgroundColor: tone.bg }}
              accessibilityLabel={`${credits} crédits`}
            >
              {low ? <WarningCircle size={16} weight="fill" color={tone.fg} /> : <Coins size={16} weight="fill" color={tone.fg} />}
              <Text className="text-[12.5px] font-bold" style={{ color: tone.fg, fontVariant: ["tabular-nums"] }}>
                {credits}
              </Text>
            </Pressable>
          )}
          <Pressable
            onPress={() => void Linking.openURL(whatsappContactUrl(t.common.contactWhatsappMsg))}
            accessibilityLabel={t.common.contactUs}
            className="h-9 w-9 items-center justify-center rounded-full active:scale-[0.96]"
            style={{ backgroundColor: colors.whatsapp, shadowColor: colors.whatsapp, shadowOpacity: 0.5, shadowRadius: 8, shadowOffset: { width: 0, height: 4 }, elevation: 3 }}
          >
            <WhatsappLogo size={19} weight="fill" color="#fff" />
          </Pressable>
          <LanguageToggle />
          {!user && !loading ? (
            // Sans compte : l'appli reste ouverte, on propose la connexion.
            <Pressable
              onPress={() => router.push("/(auth)/login")}
              accessibilityLabel={ar ? "تسجيل الدخول" : "Se connecter"}
              className="h-9 flex-row items-center gap-1.5 rounded-full px-3 active:scale-[0.96]"
              style={{ backgroundColor: colors.brand }}
            >
              <SignIn size={16} weight="bold" color="#fff" />
              <Text className="text-[12.5px] font-bold text-white">{ar ? "دخول" : "Connexion"}</Text>
            </Pressable>
          ) : null}
          {user ? (
            <Pressable
              onPress={() => setConfirm(true)}
              accessibilityLabel={t.nav.logout}
              className="h-9 w-9 items-center justify-center rounded-full border border-line bg-white/90 active:scale-[0.96]"
              style={shadowSoft}
            >
              <SignOut size={18} weight="bold" color={colors.muted} />
            </Pressable>
          ) : null}
        </View>
      </View>

      <ConfirmModal
        visible={confirm}
        icon={<SignOut size={28} weight="duotone" color={colors.rose} />}
        title={t.nav.logout}
        message={t.nav.confirmLogout}
        cancelLabel={t.common.cancel}
        confirmLabel={t.nav.logout}
        onCancel={() => setConfirm(false)}
        onConfirm={async () => {
          setConfirm(false);
          await logout();
          // L'appli reste ouverte sans compte.
          router.replace("/(tabs)/home");
        }}
      />
    </View>
  );
}
