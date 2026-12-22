import { headers } from "next/headers";
import { UserPlus } from "@phosphor-icons/react/dist/ssr";

import { RequestAccountForm } from "@/components/RequestAccountForm";
import { SignupForm } from "@/components/SignupForm";
import { AuthShell } from "@/components/ui/AuthShell";
import { signupConfig } from "@/lib/auth-api";
import { clientIp } from "@/lib/client-ip";
import { getTranslationsServer } from "@/lib/i18n";

/**
 * Inscription ouverte (à tous, ou aux testeurs avec /register?beta=CODE) :
 * l'élève crée son compte seul. Sinon il le demande sur WhatsApp et l'admin le
 * crée depuis /admin/users. Réglage : SIGNUP_MODE sur auth-api.
 */
export async function generateMetadata() {
  const { locale } = await getTranslationsServer();
  return { title: `${locale === "ar" ? "إنشاء حساب" : "Créer un compte"} — BacUp` };
}

export default async function RegisterPage({ searchParams }: { searchParams: Promise<{ beta?: string | string[] }> }) {
  const { beta } = await searchParams;
  const betaCode = typeof beta === "string" ? beta.slice(0, 64) : null;
  const ip = clientIp((await headers()).get("x-forwarded-for"));
  // Serveur de comptes ancien ou injoignable : demande à l'admin, comme avant.
  const [{ t, locale }, open] = await Promise.all([
    getTranslationsServer(),
    signupConfig(betaCode, ip).then((c) => c.enabled, () => false),
  ]);
  const ar = locale === "ar";
  const text = open
    ? {
        title: ar ? "إنشاء حساب" : "Créer un compte",
        subtitle: ar ? "دقيقة واحدة، وتؤكد رقمك على واتساب." : "Une minute, et tu confirmes ton numéro sur WhatsApp.",
      }
    : {
        title: ar ? "طلب حساب" : "Demander un compte",
        subtitle: ar ? "اكتب رقمك ونرسل لك حسابك على واتساب." : "Écris ton numéro, on te crée ton compte.",
      };
  return (
    <AuthShell
      icon={<UserPlus size={32} weight="fill" />}
      title={text.title}
      subtitle={text.subtitle}
      footer={{ text: t.auth.hasAccount, href: "/login", label: t.auth.loginLink }}
    >
      {open ? <SignupForm betaCode={betaCode} /> : <RequestAccountForm />}
    </AuthShell>
  );
}
