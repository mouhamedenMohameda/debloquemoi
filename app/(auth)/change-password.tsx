import { Redirect, useRouter } from "expo-router";
import { useState } from "react";
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { ApiError } from "@/lib/api";
import { useSession } from "@/lib/useSession";
import { useTranslation } from "@/lib/i18n";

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

  const field = "border border-slate-300 rounded-xl px-4 py-3 text-base mb-4 text-slate-900";
  return (
    <SafeAreaView className="flex-1 bg-white">
      <KeyboardAvoidingView className="flex-1" behavior={Platform.OS === "ios" ? "padding" : undefined}>
        <ScrollView contentContainerClassName="flex-grow justify-center px-6 py-8" keyboardShouldPersistTaps="handled">
          <Text className="text-3xl font-bold text-slate-900 mb-2">{ar ? "اختر كلمة مرورك" : "Choisis ton mot de passe"}</Text>
          <Text className="text-base text-slate-500 mb-8">
            {ar ? "استبدل كلمة المرور المؤقتة بكلمة خاصة بك." : "Remplace le mot de passe reçu par le tien."}
          </Text>
          <Text className="text-sm font-medium text-slate-700 mb-1">{ar ? "كلمة المرور المؤقتة" : "Mot de passe reçu"}</Text>
          <TextInput value={current} onChangeText={setCurrent} secureTextEntry autoCapitalize="none" className={field} />
          <Text className="text-sm font-medium text-slate-700 mb-1">{ar ? "كلمة المرور الجديدة" : "Nouveau mot de passe"}</Text>
          <TextInput value={next} onChangeText={setNext} secureTextEntry autoCapitalize="none" className={field} />
          <Text className="text-sm font-medium text-slate-700 mb-1">{ar ? "أعد كتابتها" : "Confirme-le"}</Text>
          <TextInput value={confirm} onChangeText={setConfirm} secureTextEntry autoCapitalize="none" className={field} />
          {error ? (
            <View className="rounded-xl border border-red-200 bg-red-50 p-3 mb-4">
              <Text className="text-sm text-red-700">⚠️ {error}</Text>
            </View>
          ) : null}
          <Pressable onPress={onSubmit} disabled={pending} className="bg-brand rounded-xl py-4 items-center disabled:opacity-60">
            {pending ? <ActivityIndicator color="#fff" /> : <Text className="text-white font-semibold text-base">{ar ? "حفظ" : "Enregistrer"}</Text>}
          </Pressable>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
