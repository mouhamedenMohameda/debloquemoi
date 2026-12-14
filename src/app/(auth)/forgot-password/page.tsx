import { Key } from "@phosphor-icons/react/dist/ssr";
import { ForgotPasswordForm } from "./ForgotPasswordForm";
import { getTranslationsServer } from "@/lib/i18n";
import { AuthShell } from "@/components/ui/AuthShell";

export async function generateMetadata() {
  const { t } = await getTranslationsServer();
  return {
    title: `${t.auth.forgotTitle} — Débloque-moi`,
  };
}

export default async function ForgotPasswordPage() {
  const { t } = await getTranslationsServer();

  return (
    <AuthShell
      icon={<Key size={32} weight="fill" />}
      title={t.auth.forgotTitle}
      subtitle={t.auth.forgotSubtitle}
      footer={{ href: "/login", label: t.auth.loginLink }}
    >
      <ForgotPasswordForm />
    </AuthShell>
  );
}
