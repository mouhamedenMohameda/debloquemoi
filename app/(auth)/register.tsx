import { Link } from "expo-router";
import { useState } from "react";
import {
  KeyboardAvoidingView,
  Linking,
  Platform,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { whatsappContactUrl } from "@/lib/contact";
import { useTranslation } from "@/lib/i18n";

/**
 * Pas d'inscription libre : l'élève envoie sa demande sur WhatsApp (message
 * déjà rédigé) et l'admin lui crée son compte.
 */
export default function RequestAccount() {
  const { locale } = useTranslation();
  const ar = locale === "ar";
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [filiere, setFiliere] = useState<"C" | "D" | null>(null);
  const [error, setError] = useState<string | null>(null);

  function onSend() {
    const digits = phone.replace(/\D/g, "");
    if (digits.length < 8 || digits.length > 15) {
      setError(ar ? "اكتب رقم واتساب صحيحا." : "Écris un numéro WhatsApp valide.");
      return;
    }
    setError(null);
    const lines = ar
      ? ["السلام عليكم، أريد حسابا في Débloque-moi.", name.trim() && `الاسم : ${name.trim()}`, `واتساب : ${phone.trim()}`, filiere && `الشعبة : ${filiere}`]
      : ["Bonjour, je voudrais un compte Débloque-moi.", name.trim() && `Nom : ${name.trim()}`, `WhatsApp : ${phone.trim()}`, filiere && `Série : ${filiere}`];
    void Linking.openURL(whatsappContactUrl(lines.filter(Boolean).join("\n")));
  }

  return (
    <SafeAreaView className="flex-1 bg-white">
      <KeyboardAvoidingView className="flex-1" behavior={Platform.OS === "ios" ? "padding" : undefined}>
        <ScrollView contentContainerClassName="flex-grow justify-center px-6 py-8" keyboardShouldPersistTaps="handled">
          <Text className="text-3xl font-bold text-slate-900 mb-2">
            {ar ? "طلب حساب" : "Demander un compte"}
          </Text>
          <Text className="text-base text-slate-500 mb-8">
            {ar ? "اكتب رقمك ونرسل لك حسابك على واتساب." : "Écris ton numéro, on te crée ton compte sur WhatsApp."}
          </Text>

          <Text className="text-sm font-medium text-slate-700 mb-1">{ar ? "الاسم" : "Ton nom"}</Text>
          <TextInput
            value={name}
            onChangeText={setName}
            className="border border-slate-300 rounded-xl px-4 py-3 text-base mb-4 text-slate-900"
            placeholderTextColor="#94a3b8"
          />

          <Text className="text-sm font-medium text-slate-700 mb-1">{ar ? "رقم واتساب" : "Ton numéro WhatsApp"}</Text>
          <TextInput
            value={phone}
            onChangeText={setPhone}
            keyboardType="phone-pad"
            className="border border-slate-300 rounded-xl px-4 py-3 text-base mb-4 text-slate-900"
            placeholder="41 23 45 67"
            placeholderTextColor="#94a3b8"
          />

          <View className="flex-row gap-3 mb-5">
            {(["C", "D"] as const).map((f) => (
              <Pressable
                key={f}
                onPress={() => setFiliere(f)}
                className={`flex-1 rounded-xl py-3 items-center ${filiere === f ? "bg-brand" : "bg-slate-100"}`}
              >
                <Text className={`font-semibold ${filiere === f ? "text-white" : "text-slate-800"}`}>
                  {ar ? `شعبة ${f}` : `Série ${f}`}
                </Text>
              </Pressable>
            ))}
          </View>

          {error ? (
            <View className="rounded-xl border border-red-200 bg-red-50 p-3 mb-4">
              <Text className="text-sm text-red-700">⚠️ {error}</Text>
            </View>
          ) : null}

          <Pressable onPress={onSend} className="rounded-xl py-4 items-center mb-3" style={{ backgroundColor: "#25D366" }}>
            <Text className="text-white font-semibold text-base">
              {ar ? "أرسل الطلب على واتساب" : "Envoyer sur WhatsApp"}
            </Text>
          </Pressable>

          <View className="flex-row justify-center items-center mt-2">
            <Link href="/(auth)/login" asChild>
              <Pressable hitSlop={8}>
                <Text className="text-brand text-sm font-medium">{ar ? "لدي حساب" : "J'ai déjà un compte"}</Text>
              </Pressable>
            </Link>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
