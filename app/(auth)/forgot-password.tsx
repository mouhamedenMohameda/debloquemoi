import { Link } from "expo-router";
import { Linking, Pressable, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { whatsappContactUrl } from "@/lib/contact";
import { useTranslation } from "@/lib/i18n";

/** Mot de passe oublié : l'admin envoie un mot de passe temporaire sur WhatsApp. */
export default function ForgotPassword() {
  const { locale } = useTranslation();
  const ar = locale === "ar";
  const msg = ar
    ? "السلام عليكم، نسيت كلمة مرور حسابي في Débloque-moi. رقمي : "
    : "Bonjour, j'ai oublié mon mot de passe Débloque-moi. Mon numéro : ";
  return (
    <SafeAreaView className="flex-1 bg-white">
      <View className="flex-1 justify-center px-6">
        <Text className="text-3xl font-bold text-slate-900 mb-2">
          {ar ? "نسيت كلمة المرور" : "Mot de passe oublié"}
        </Text>
        <Text className="text-base text-slate-500 mb-8">
          {ar ? "راسلنا على واتساب ونرسل لك كلمة مرور جديدة." : "Écris-nous sur WhatsApp, on t'envoie un nouveau mot de passe."}
        </Text>
        <Pressable
          onPress={() => void Linking.openURL(whatsappContactUrl(msg))}
          className="rounded-xl py-4 items-center mb-4"
          style={{ backgroundColor: "#25D366" }}
        >
          <Text className="text-white font-semibold text-base">{ar ? "راسلنا على واتساب" : "Nous écrire sur WhatsApp"}</Text>
        </Pressable>
        <Link href="/(auth)/login" asChild>
          <Pressable hitSlop={8} className="items-center">
            <Text className="text-brand text-sm font-medium">{ar ? "العودة لتسجيل الدخول" : "Retour à la connexion"}</Text>
          </Pressable>
        </Link>
      </View>
    </SafeAreaView>
  );
}
