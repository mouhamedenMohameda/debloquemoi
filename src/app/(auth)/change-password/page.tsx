import { redirect } from "next/navigation";
import { ShieldCheck } from "@phosphor-icons/react/dist/ssr";

import { AuthShell } from "@/components/ui/AuthShell";
import { getTranslationsServer } from "@/lib/i18n";
import { getSession } from "@/lib/session";
import { ChangePasswordForm } from "./ChangePasswordForm";

export async function generateMetadata() {
  const { locale } = await getTranslationsServer();
  return { title: `${locale === "ar" ? "كلمة مرور جديدة" : "Nouveau mot de passe"} — Débloque-moi` };
}

export default async function ChangePasswordPage() {
  if (!(await getSession())) redirect("/login");
  const { locale } = await getTranslationsServer();
  const ar = locale === "ar";
  return (
    <AuthShell
      icon={<ShieldCheck size={32} weight="fill" />}
      title={ar ? "اختر كلمة مرورك" : "Choisis ton mot de passe"}
      subtitle={ar ? "استبدل كلمة المرور المؤقتة بكلمة خاصة بك." : "Remplace le mot de passe reçu par le tien."}
    >
      <ChangePasswordForm />
    </AuthShell>
  );
}
