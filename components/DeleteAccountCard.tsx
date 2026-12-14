import { useRouter } from "expo-router";
import { LockKey, Trash } from "phosphor-react-native";
import { useState } from "react";
import { ActivityIndicator, Alert, Modal, Platform, Pressable, View } from "react-native";

import { FormError, IconField, SoftButton, Surface, Text } from "@/components/ui";
import { ApiError, authApi } from "@/lib/api";
import { clearSessions } from "@/lib/history";
import { useTranslation } from "@/lib/i18n";
import { colors } from "@/lib/theme";
import { useSession } from "@/lib/useSession";

/**
 * Suppression du compte depuis l'app (exigée par l'App Store, règle 5.1.1(v)).
 * L'élève confirme avec son mot de passe ; auth-api efface le compte et ses
 * données (POST /api/auth/me/delete), puis on vide l'historique local.
 */
export function DeleteAccountCard() {
  const { locale } = useTranslation();
  const ar = locale === "ar";
  const router = useRouter();
  const { user, logout } = useSession();
  const [open, setOpen] = useState(false);
  const [password, setPassword] = useState("");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const txt = ar
    ? {
        title: "حذف حسابي",
        body: "يحذف حسابك ورصيدك وسجل الشحن والإحالة نهائيا. لا يمكن التراجع عن ذلك.",
        open: "حذف حسابي",
        modalTitle: "حذف الحساب نهائيا ؟",
        modalBody: "سيضيع رصيدك المتبقي. اكتب كلمة المرور للتأكيد.",
        password: "كلمة المرور",
        cancel: "إلغاء",
        confirm: "حذف نهائيا",
        missing: "اكتب كلمة المرور.",
        done: "تم حذف حسابك.",
        failed: "تعذر حذف الحساب. حاول مرة أخرى.",
      }
    : {
        title: "Supprimer mon compte",
        body: "Supprime définitivement ton compte, tes crédits, ton historique de recharges et de parrainage. Impossible de revenir en arrière.",
        open: "Supprimer mon compte",
        modalTitle: "Supprimer ton compte pour de bon ?",
        modalBody: "Tes crédits restants seront perdus. Écris ton mot de passe pour confirmer.",
        password: "Mot de passe",
        cancel: "Annuler",
        confirm: "Supprimer",
        missing: "Écris ton mot de passe.",
        done: "Ton compte a été supprimé.",
        failed: "Impossible de supprimer le compte. Réessaie.",
      };

  function close() {
    if (pending) return;
    setOpen(false);
    setPassword("");
    setError(null);
  }

  async function confirm() {
    if (!password) {
      setError(txt.missing);
      return;
    }
    setPending(true);
    setError(null);
    try {
      await authApi.post("/api/auth/me/delete", { password });
      if (user?.email) await clearSessions(user.email);
      setOpen(false);
      setPassword("");
      await logout();
      router.replace("/(auth)/login");
      if (Platform.OS === "web") globalThis.alert?.(txt.done);
      else Alert.alert(txt.done);
    } catch (e) {
      setError(e instanceof ApiError && e.message ? e.message : txt.failed);
    } finally {
      setPending(false);
    }
  }

  return (
    <>
      <Surface className="mt-5 p-5">
        <Text className="text-sm font-bold text-ink">{txt.title}</Text>
        <Text className="mt-1 text-xs leading-5 text-muted">{txt.body}</Text>
        <Pressable
          onPress={() => setOpen(true)}
          accessibilityRole="button"
          className="mt-4 flex-row items-center justify-center gap-2 rounded-[18px] border px-4 py-3 active:scale-[0.97]"
          style={{ borderColor: "rgba(255,107,139,0.5)" }}
        >
          <Trash size={18} weight="bold" color="#be123c" />
          <Text className="text-sm font-bold" style={{ color: "#be123c" }}>{txt.open}</Text>
        </Pressable>
      </Surface>

      <Modal visible={open} transparent animationType="fade" onRequestClose={close}>
        <Pressable onPress={close} className="flex-1 items-center justify-center p-4" style={{ backgroundColor: "rgba(15,23,42,0.4)" }}>
          <Pressable onPress={() => {}} className="w-full max-w-sm rounded-[32px] border border-line bg-white p-7">
            <View className="mb-4 h-14 w-14 items-center justify-center self-center rounded-2xl" style={{ backgroundColor: "rgba(255,107,139,0.1)" }}>
              <Trash size={28} weight="duotone" color={colors.rose} />
            </View>
            <Text className="text-center text-lg font-bold text-ink">{txt.modalTitle}</Text>
            <Text className="mb-4 mt-2 text-center text-xs leading-5 text-slate-500">{txt.modalBody}</Text>
            <View className="gap-3">
              <IconField
                icon={LockKey}
                label={txt.password}
                value={password}
                onChangeText={setPassword}
                secure
                autoCapitalize="none"
                autoComplete="current-password"
                textContentType="password"
              />
              {error ? <FormError message={error} /> : null}
            </View>
            <View className="mt-6 w-full flex-row gap-3">
              <SoftButton label={txt.cancel} onPress={close} disabled={pending} className="flex-1" />
              <Pressable
                onPress={() => void confirm()}
                disabled={pending}
                className={`flex-1 items-center justify-center rounded-[18px] bg-rose px-4 py-3 active:scale-[0.97] ${pending ? "opacity-60" : ""}`}
              >
                {pending ? <ActivityIndicator color="#fff" /> : <Text className="text-sm font-bold text-white">{txt.confirm}</Text>}
              </Pressable>
            </View>
          </Pressable>
        </Pressable>
      </Modal>
    </>
  );
}
