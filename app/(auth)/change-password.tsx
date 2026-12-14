import { Redirect, useRouter } from "expo-router";
import { Check, Key, LockSimple, ShieldCheck } from "phosphor-react-native";
import { useState } from "react";
import { View } from "react-native";

import { BrandButton, FormError, IconField } from "@/components/ui";
import { AuthShell } from "@/components/ui/AuthShell";
import { ApiError } from "@/lib/api";
import { useTranslation } from "@/lib/i18n";
import { useSession } from "@/lib/useSession";

/** Obligatoire après un mot de passe temporaire envoyé par l'admin. */
export default function ChangePassword() {
  const router = useRouter();
  const { user, loading, changePassword } = useSession();
  const { locale } = useTranslation();
  const ar = locale === "ar";
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  if (!loading && !user) return <Redirect href="/(auth)/login" />;

  async function onSubmit() {
    setError(null);
    if (!current) {
      setError(ar ? "اكتب كلمة المرور المؤقتة." : "Écris le mot de passe reçu.");
      return;
    }
    if (next.length < 8) {
      setError(ar ? "8 أحرف على الأقل." : "8 caractères minimum.");
      return;
    }
    if (next !== confirm) {
      setError(ar ? "كلمتا المرور غير متطابقتين." : "Les deux mots de passe ne sont pas identiques.");
      return;
    }
    setPending(true);
    try {
      await changePassword({ current_password: current, new_password: next });
      router.replace("/(tabs)/home");
    } catch (e) {
      setError(e instanceof ApiError ? e.message : ar ? "تعذر التغيير." : "Changement impossible.");
    } finally {
      setPending(false);
    }
  }

  return (
    <AuthShell
      icon={<ShieldCheck size={32} weight="fill" color="#fff" />}
      title={ar ? "اختر كلمة مرورك" : "Choisis ton mot de passe"}
      subtitle={ar ? "استبدل كلمة المرور المؤقتة بكلمة خاصة بك." : "Remplace le mot de passe reçu par le tien."}
    >
      <View className="gap-3">
        <IconField
          icon={Key}
          label={ar ? "كلمة المرور الحالية (المؤقتة)" : "Mot de passe actuel (reçu)"}
          value={current}
          onChangeText={setCurrent}
          secure
          autoCapitalize="none"
          autoComplete="current-password"
        />
        <IconField
          icon={LockSimple}
          label={ar ? "كلمة المرور الجديدة" : "Nouveau mot de passe"}
          hint={ar ? "8 أحرف على الأقل" : "8 caractères minimum"}
          value={next}
          onChangeText={setNext}
          secure
          autoCapitalize="none"
          autoComplete="new-password"
        />
        <IconField
          icon={LockSimple}
          label={ar ? "أعد كتابتها" : "Confirme-le"}
          value={confirm}
          onChangeText={setConfirm}
          secure
          autoCapitalize="none"
          autoComplete="new-password"
          onSubmitEditing={onSubmit}
        />
        {error ? <FormError message={error} /> : null}
        <BrandButton
          label={ar ? "حفظ" : "Enregistrer"}
          onPress={onSubmit}
          loading={pending}
          icon={<Check size={18} weight="bold" color="#fff" />}
        />
      </View>
    </AuthShell>
  );
}
