import { Key } from "phosphor-react-native";
import { Linking } from "react-native";

import { AuthShell } from "@/components/ui/AuthShell";
import { WhatsAppButton } from "@/components/ui/WhatsAppButton";
import { whatsappContactUrl } from "@/lib/contact";
import { useTranslation } from "@/lib/i18n";

/** Mot de passe oublié : l'admin envoie un mot de passe temporaire sur WhatsApp. */
export default function ForgotPassword() {
  const { t, locale } = useTranslation();
  const ar = locale === "ar";
  const msg = ar
    ? "السلام عليكم، نسيت كلمة مرور حسابي في Débloque-moi. رقمي : "
    : "Bonjour, j'ai oublié mon mot de passe Débloque-moi. Mon numéro : ";
  return (
    <AuthShell
      icon={<Key size={32} weight="fill" color="#fff" />}
      title={t.auth.forgotTitle}
      subtitle={ar ? "راسلنا على واتساب ونرسل لك كلمة مرور جديدة." : "Écris-nous sur WhatsApp, on t'envoie un nouveau mot de passe."}
      footer={{ href: "/(auth)/login", label: t.auth.loginLink }}
    >
      <WhatsAppButton
        label={ar ? "راسلنا على واتساب" : "Nous écrire sur WhatsApp"}
        onPress={() => void Linking.openURL(whatsappContactUrl(msg))}
      />
    </AuthShell>
  );
}
