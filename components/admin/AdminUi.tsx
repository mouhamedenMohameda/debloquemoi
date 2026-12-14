import { useRouter } from "expo-router";
import { CaretLeft } from "phosphor-react-native";
import type { ReactNode } from "react";
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Linking,
  Pressable,
  RefreshControl,
  ScrollView,
  View,
  type TextInputProps,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { CopyChip } from "@/components/CopyChip";
import { Backdrop, Text, TextInput } from "@/components/ui";
import { credentialsMessage } from "@/lib/admin";
import { colors, MONO, shadowSoft } from "@/lib/theme";

/** Écran de l'espace admin : en-tête avec retour, contenu défilant. */
export function AdminScreen({
  title,
  children,
  refreshing,
  onRefresh,
}: {
  title: string;
  children: ReactNode;
  refreshing?: boolean;
  onRefresh?: () => void;
}) {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  return (
    <View className="flex-1">
      <Backdrop />
      <View
        style={{ paddingTop: insets.top, backgroundColor: "rgba(255,248,239,0.85)", borderBottomWidth: 1, borderColor: colors.line }}
      >
        <View className="flex-row items-center gap-2 px-3 py-2.5">
          <Pressable
            onPress={() => (router.canGoBack() ? router.back() : router.replace("/(tabs)/profile"))}
            accessibilityLabel="Retour"
            className="h-9 w-9 items-center justify-center rounded-full active:scale-[0.96]"
          >
            <CaretLeft size={22} color={colors.ink} weight="bold" />
          </Pressable>
          <Text className="flex-1 text-lg font-extrabold text-ink" numberOfLines={1}>
            {title}
          </Text>
        </View>
      </View>
      <KeyboardAvoidingView className="flex-1" behavior={Platform.OS === "ios" ? "padding" : undefined}>
        <ScrollView
          contentContainerStyle={{ paddingHorizontal: 16, paddingTop: 16, paddingBottom: insets.bottom + 32 }}
          keyboardShouldPersistTaps="handled"
          refreshControl={onRefresh ? <RefreshControl refreshing={!!refreshing} onRefresh={onRefresh} /> : undefined}
        >
          {children}
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

export function AdminCard({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <View className={`mt-4 rounded-2xl border border-slate-200 bg-white p-4 ${className}`} style={shadowSoft}>
      {children}
    </View>
  );
}

export function Label({ children }: { children: string }) {
  return <Text className="mb-1 text-[11px] font-semibold uppercase tracking-wide text-slate-500">{children}</Text>;
}

export function AdminInput(props: TextInputProps) {
  return (
    <TextInput
      placeholderTextColor={colors.placeholder}
      {...props}
      className="rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-ink"
    />
  );
}

/** Petit bouton plein ou contour. */
export function ActionButton({
  label,
  onPress,
  tone = "brand",
  busy,
  disabled,
  className = "",
}: {
  label: string;
  onPress: () => void;
  tone?: "brand" | "green" | "red" | "plain";
  busy?: boolean;
  disabled?: boolean;
  className?: string;
}) {
  const bg = { brand: colors.brand, green: colors.brand2, red: colors.rose, plain: "#fff" }[tone];
  const fg = tone === "plain" ? colors.ink : "#fff";
  const off = disabled || busy;
  return (
    <Pressable
      onPress={onPress}
      disabled={off}
      className={`items-center justify-center rounded-xl px-4 py-2.5 active:scale-[0.97] ${className}`}
      style={{
        backgroundColor: bg,
        borderWidth: tone === "plain" ? 1 : 0,
        borderColor: "#e2e8f0",
        opacity: off && !busy ? 0.5 : 1,
      }}
    >
      {busy ? <ActivityIndicator color={fg} /> : <Text className="text-sm font-bold" style={{ color: fg }}>{label}</Text>}
    </Pressable>
  );
}

export function Notice({ ok, text }: { ok: boolean; text: string }) {
  return (
    <View
      className="mt-3 rounded-xl px-3 py-2"
      style={{ backgroundColor: ok ? "rgba(21,127,59,0.1)" : "rgba(180,35,24,0.1)" }}
    >
      <Text className="text-sm font-medium" style={{ color: ok ? "#166534" : "#be123c" }}>
        {text}
      </Text>
    </View>
  );
}

/** Ouvre la discussion WhatsApp de l'élève quand l'identifiant est son numéro. */
function whatsappUrl(login: string | null, text: string): string {
  const digits = (login ?? "").replace(/\D/g, "");
  const to = digits.length >= 8 ? digits : "";
  return `https://wa.me/${to}?text=${encodeURIComponent(text)}`;
}

/** Identifiants à transmettre à l'élève (création ou mot de passe réinitialisé). */
export function CredentialsBox({ login, password }: { login: string | null; password: string }) {
  const msg = credentialsMessage(login, password);
  return (
    <View className="mt-3 rounded-xl border border-emerald-200 bg-emerald-50 p-3">
      <Text className="text-xs text-slate-600">Identifiant</Text>
      <Text className="text-sm text-ink" style={{ fontFamily: MONO }} selectable>
        {login ?? "—"}
      </Text>
      <Text className="mt-2 text-xs text-slate-600">Mot de passe provisoire</Text>
      <Text className="text-base font-bold text-ink" style={{ fontFamily: MONO }} selectable>
        {password}
      </Text>
      <Text className="mt-2 text-xs text-slate-500">Il ne sera plus affiché après. L'élève le change à sa première connexion.</Text>
      <View className="mt-3 flex-row flex-wrap gap-2">
        <CopyChip text={msg} label="Copier le message" />
        <Pressable
          onPress={() => void Linking.openURL(whatsappUrl(login, msg))}
          className="flex-row items-center gap-1 self-start rounded-full bg-emerald-600 px-3 py-1.5 active:scale-[0.97]"
        >
          <Text className="text-xs font-semibold text-white">💬 Envoyer sur WhatsApp</Text>
        </Pressable>
      </View>
    </View>
  );
}
