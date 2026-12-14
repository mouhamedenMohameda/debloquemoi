import { HandWaving } from "@phosphor-icons/react/dist/ssr";
import { LoginForm } from "./LoginForm";
import { getTranslationsServer } from "@/lib/i18n";
import { AuthShell } from "@/components/ui/AuthShell";

export async function generateMetadata() {
  const { t } = await getTranslationsServer();
  return {
    title: `${t.auth.loginTitle} — Débloque-moi`,
  };
}

export default async function LoginPage() {
  const { t, locale } = await getTranslationsServer();

  return (
    <AuthShell
      icon={<HandWaving size={32} weight="fill" />}
      title={t.auth.loginTitle}
      footer={{ text: t.auth.noAccount, href: "/register", label: locale === "ar" ? "اطلب حسابا" : "Demander un compte" }}
    >
      <LoginForm />
    </AuthShell>
  );
}
