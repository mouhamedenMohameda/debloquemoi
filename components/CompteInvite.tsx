import { useRouter } from "expo-router";
import { UserCirclePlus } from "phosphor-react-native";
import { Modal, Pressable, View } from "react-native";

import { BrandButton, SoftButton, Text } from "@/components/ui";
import { useTranslation } from "@/lib/i18n";
import { fermerInvitation, useInvitation, useRepriseAuCompte } from "@/lib/invite";
import { texteInvitation } from "@/lib/inviteCore";
import { colors } from "@/lib/theme";

/**
 * « Crée ton compte » : une seule fenêtre pour toute l'appli, ouverte par
 * demanderCompte() (lib/invite.ts) quand l'élève sans compte touche l'IA, une
 * vidéo d'abonné, ou après quelques exercices.
 */
export function CompteInvite() {
  const router = useRouter();
  const { raison, credits } = useInvitation();
  const { locale } = useTranslation();
  const ar = locale === "ar";
  if (!raison) return null;
  const { titre, texte } = texteInvitation(raison, credits, ar);
  const aller = (href: "/(auth)/register" | "/(auth)/login") => {
    fermerInvitation();
    router.push(href);
  };

  return (
    <Modal visible transparent animationType="fade" onRequestClose={fermerInvitation}>
      <Pressable onPress={fermerInvitation} className="flex-1 items-center justify-center p-4" style={{ backgroundColor: "rgba(15,23,42,0.4)" }}>
        <Pressable onPress={() => {}} className="w-full max-w-sm items-center rounded-[32px] border border-line bg-white p-7">
          <View className="mb-4 h-14 w-14 items-center justify-center rounded-2xl" style={{ backgroundColor: "rgba(194,65,12,0.1)" }}>
            <UserCirclePlus size={30} weight="duotone" color={colors.brand} />
          </View>
          <Text className="text-center text-lg font-bold text-ink">{titre}</Text>
          <Text className="mt-2 text-center text-[13px] leading-5 text-muted">{texte}</Text>
          <View className="mt-6 w-full gap-2.5">
            <BrandButton label={ar ? "أنشئ حسابي" : "Créer mon compte"} onPress={() => aller("/(auth)/register")} />
            <SoftButton label={ar ? "لدي حساب، تسجيل الدخول" : "J'ai déjà un compte"} onPress={() => aller("/(auth)/login")} />
            <Pressable onPress={fermerInvitation} className="items-center py-2" accessibilityRole="button">
              <Text className="text-[13px] font-semibold text-muted">{ar ? "لاحقًا" : "Plus tard"}</Text>
            </Pressable>
          </View>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

/** Monté une fois sous SessionProvider : invitation au compte et reprise à la connexion. */
export function SansCompte() {
  useRepriseAuCompte();
  return <CompteInvite />;
}
