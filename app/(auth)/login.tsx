import { Link, useRouter } from "expo-router";
import { ArrowRight, HandWaving, LockSimple, Phone } from "phosphor-react-native";
import { useState } from "react";
import { I18nManager, View } from "react-native";

import { BrandButton, FormError, IconField, Text } from "@/components/ui";
import { AuthShell } from "@/components/ui/AuthShell";
import { ApiError, prendreMotifDeconnexion } from "@/lib/api";
import { useTranslation } from "@/lib/i18n";
import { useSession } from "@/lib/useSession";

export default function Login() {
  const router = useRouter();
  const { login } = useSession();
  const { t, locale } = useTranslation();
  const ar = locale === "ar";
  const [ident, setIdent] = useState("");
  const [password, setPassword] = useState("");
  // Session fermée par le serveur (ouverte sur un autre appareil…) : on dit pourquoi.
  const [error, setError] = useState<string | null>(() => prendreMotifDeconnexion());
  const [pending, setPending] = useState(false);

  async function onSubmit() {
    setError(null);
    const e = ident.trim();
    if (!e || !password) {
      setError(ar ? "الرقم وكلمة المرور مطلوبان." : "Numéro et mot de passe requis.");
      return;
    }
    setPending(true);
    try {
      // Identifiant : numéro WhatsApp (comptes créés par l'admin) ou e-mail.
      const u = await login({ email: e.includes("@") ? e.toLowerCase() : e, password });
      router.replace(u.must_change_password ? "/(auth)/change-password" : "/(tabs)/home");
    } catch (err) {
      setError(err instanceof ApiError ? err.message : ar ? "فشل الاتصال. حاول مرة أخرى." : "Erreur de connexion. Réessaye.");
    } finally {
      setPending(false);
    }
  }

  return (
    <AuthShell
      sansCompte
      icon={<HandWaving size={32} weight="fill" color="#fff" />}
      title={t.auth.loginTitle}
      footer={{ text: t.auth.noAccount, href: "/(auth)/register", label: ar ? "اطلب حسابا" : "Demander un compte" }}
    >
      <View className="gap-3">
        <IconField
          icon={Phone}
          label={ar ? "رقم واتساب" : "Numéro WhatsApp"}
          hint={ar ? "أو بريدك الإلكتروني" : "ou ton e-mail"}
          value={ident}
          onChangeText={setIdent}
          autoCapitalize="none"
          autoCorrect={false}
          keyboardType="phone-pad"
          textContentType="username"
          autoComplete="username"
        />
        <IconField
          icon={LockSimple}
          label={t.auth.fieldPassword}
          value={password}
          onChangeText={setPassword}
          secure
          textContentType="password"
          autoComplete="current-password"
          onSubmitEditing={onSubmit}
        />
        <View className="flex-row justify-end px-1">
          <Link href="/(auth)/forgot-password">
            <Text className="text-[13px] font-semibold text-muted">{t.auth.forgotLink}</Text>
          </Link>
        </View>
        {error ? <FormError message={error} /> : null}
        <BrandButton
          label={t.auth.btnConnect}
          onPress={onSubmit}
          loading={pending}
          iconRight={
            <View style={{ transform: [{ scaleX: I18nManager.isRTL ? -1 : 1 }] }}>
              <ArrowRight size={18} weight="bold" color="#fff" />
            </View>
          }
        />
      </View>
    </AuthShell>
  );
}
