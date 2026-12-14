import { Sparkle } from "@phosphor-icons/react/dist/ssr";
import { RegisterForm } from "./RegisterForm";
import { getTranslationsServer } from "@/lib/i18n";
import { AuthShell } from "@/components/ui/AuthShell";

export async function generateMetadata() {
  const { t } = await getTranslationsServer();
  return {
    title: `${t.auth.registerTitle} — Débloque-moi`,
  };
}

export default async function RegisterPage() {
  const { t } = await getTranslationsServer();

  return (
    <AuthShell
      icon={<Sparkle size={32} weight="fill" />}
      title={t.auth.registerTitle}
      subtitle={t.auth.registerPromo}
      footer={{ text: t.auth.hasAccount, href: "/login", label: t.auth.loginLink }}
    >
      <RegisterForm />
    </AuthShell>
  );
}
