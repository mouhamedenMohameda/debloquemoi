import { UserPlus } from "@phosphor-icons/react/dist/ssr";

import { RequestAccountForm } from "@/components/RequestAccountForm";
import { AuthShell } from "@/components/ui/AuthShell";
import { getTranslationsServer } from "@/lib/i18n";

/**
 * Pas d'inscription libre : l'élève demande un compte sur WhatsApp,
 * l'admin le crée depuis /admin/users.
 */
export async function generateMetadata() {
  const { locale } = await getTranslationsServer();
  return { title: `${locale === "ar" ? "طلب حساب" : "Demander un compte"} — Débloque-moi` };
}

export default async function RequestAccountPage() {
  const { t, locale } = await getTranslationsServer();
  const ar = locale === "ar";
  return (
    <AuthShell
      icon={<UserPlus size={32} weight="fill" />}
      title={ar ? "طلب حساب" : "Demander un compte"}
      subtitle={ar ? "اكتب رقمك ونرسل لك حسابك على واتساب." : "Écris ton numéro, on te crée ton compte."}
      footer={{ text: t.auth.hasAccount, href: "/login", label: t.auth.loginLink }}
    >
      <RequestAccountForm />
    </AuthShell>
  );
}
