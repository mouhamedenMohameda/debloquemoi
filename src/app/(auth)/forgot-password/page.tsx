import { Key, WhatsappLogo } from "@phosphor-icons/react/dist/ssr";

import { AuthShell } from "@/components/ui/AuthShell";
import { whatsappContactUrl } from "@/lib/contact";
import { getTranslationsServer } from "@/lib/i18n";

/** Mot de passe oublié : l'admin envoie un mot de passe temporaire sur WhatsApp. */
export async function generateMetadata() {
  const { t } = await getTranslationsServer();
  return { title: `${t.auth.forgotTitle} — Débloque-moi` };
}

export default async function ForgotPasswordPage() {
  const { t, locale } = await getTranslationsServer();
  const ar = locale === "ar";
  const msg = ar
    ? "السلام عليكم، نسيت كلمة مرور حسابي في Débloque-moi. رقمي : "
    : "Bonjour, j'ai oublié mon mot de passe Débloque-moi. Mon numéro : ";
  return (
    <AuthShell
      icon={<Key size={32} weight="fill" />}
      title={t.auth.forgotTitle}
      subtitle={ar ? "راسلنا على واتساب ونرسل لك كلمة مرور جديدة." : "Écris-nous sur WhatsApp, on t'envoie un nouveau mot de passe."}
      footer={{ href: "/login", label: t.auth.loginLink }}
    >
      <a href={whatsappContactUrl(msg)} className="btn-brand w-full !bg-none !bg-[#25D366]">
        <WhatsappLogo size={20} weight="fill" />
        {ar ? "راسلنا على واتساب" : "Nous écrire sur WhatsApp"}
      </a>
    </AuthShell>
  );
}
