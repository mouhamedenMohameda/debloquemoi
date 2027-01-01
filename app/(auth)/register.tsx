import { GraduationCap, Phone, User, UserPlus } from "phosphor-react-native";
import { useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
import { Linking, Pressable, View } from "react-native";

import { SignupForm } from "@/components/SignupForm";
import { FormError, IconField, Text } from "@/components/ui";
import { AuthShell } from "@/components/ui/AuthShell";
import { WhatsAppButton } from "@/components/ui/WhatsAppButton";
import { whatsappContactUrl } from "@/lib/contact";
import { useTranslation } from "@/lib/i18n";
import { signupOpen } from "@/lib/signup";
import { formatWhatsapp, normalizeWhatsapp } from "@/lib/phone";
import { colors } from "@/lib/theme";

/**
 * Inscription ouverte (à tous, ou aux testeurs avec le lien
 * debloquemoi://register?beta=CODE) : l'élève crée son compte seul. Sinon il
 * envoie sa demande sur WhatsApp et l'admin lui crée son compte.
 */
export default function Register() {
  const { t, locale } = useTranslation();
  const ar = locale === "ar";
  const { beta } = useLocalSearchParams<{ beta?: string }>();
  const betaCode = typeof beta === "string" ? beta : null;
  const [open, setOpen] = useState(false);

  useEffect(() => {
    let stop = false;
    // Sans réseau ou avec un ancien serveur : demande à l'admin, comme avant.
    signupOpen(betaCode).then((o) => !stop && setOpen(o), () => undefined);
    return () => {
      stop = true;
    };
  }, [betaCode]);

  const title = open ? (ar ? "إنشاء حساب" : "Créer un compte") : ar ? "طلب حساب" : "Demander un compte";
  const subtitle = open
    ? ar
      ? "دقيقة واحدة، وتؤكد رقمك على واتساب."
      : "Une minute, et tu confirmes ton numéro sur WhatsApp."
    : ar
      ? "اكتب رقمك ونرسل لك حسابك على واتساب."
      : "Écris ton numéro, on te crée ton compte.";
  return (
    <AuthShell
      sansCompte
      icon={<UserPlus size={32} weight="fill" color="#fff" />}
      title={title}
      subtitle={subtitle}
      footer={{ text: t.auth.hasAccount, href: "/(auth)/login", label: t.auth.loginLink }}
    >
      {open ? <SignupForm betaCode={betaCode} hiddenNumber={<RequestForm />} /> : <RequestForm />}
    </AuthShell>
  );
}

/** Demande de compte à l'admin (message WhatsApp déjà rédigé). */
function RequestForm() {
  const { locale } = useTranslation();
  const ar = locale === "ar";
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [filiere, setFiliere] = useState<"C" | "D" | null>(null);
  const [error, setError] = useState<string | null>(null);

  function onSend() {
    // 8 chiffres, +222…, 00222…, chiffres arabes : tout est accepté et envoyé sous une seule forme.
    const canonical = normalizeWhatsapp(phone);
    if (!canonical) {
      setError(ar ? "اكتب رقم واتساب صحيحا." : "Écris un numéro WhatsApp valide.");
      return;
    }
    setError(null);
    const n = name.trim();
    const p = formatWhatsapp(canonical);
    const lines = ar
      ? ["السلام عليكم، أريد حسابا في BacUp.", n && `الاسم : ${n}`, `واتساب : ${p}`, filiere && `الشعبة : ${filiere}`]
      : ["Bonjour, je voudrais un compte BacUp.", n && `Nom : ${n}`, `WhatsApp : ${p}`, filiere && `Série : ${filiere}`];
    void Linking.openURL(whatsappContactUrl(lines.filter(Boolean).join("\n")));
  }

  return (
    <View className="gap-3">
      <IconField icon={User} label={ar ? "الاسم" : "Ton nom"} value={name} onChangeText={setName} maxLength={80} autoComplete="name" />
      <IconField
        icon={Phone}
        label={ar ? "رقم واتساب" : "Ton numéro WhatsApp"}
        value={phone}
        onChangeText={setPhone}
        keyboardType="phone-pad"
        autoComplete="tel"
      />
      <View className="flex-row gap-2">
        {(["C", "D"] as const).map((f) => {
          const on = filiere === f;
          return (
            <Pressable
              key={f}
              onPress={() => setFiliere(f)}
              accessibilityState={{ selected: on }}
              className={`flex-1 flex-row items-center justify-center gap-2 rounded-[18px] py-3 active:scale-[0.97] ${on ? "bg-brand" : "bg-field"}`}
            >
              <GraduationCap size={18} weight={on ? "fill" : "duotone"} color={on ? "#fff" : colors.ink} />
              <Text className={`text-sm font-bold ${on ? "text-white" : "text-ink"}`}>{ar ? `شعبة ${f}` : `Série ${f}`}</Text>
            </Pressable>
          );
        })}
      </View>
      {error ? <FormError message={error} /> : null}
      <WhatsAppButton label={ar ? "أرسل الطلب على واتساب" : "Envoyer sur WhatsApp"} onPress={onSend} />
      <Text className="text-center text-xs text-muted">
        {ar ? "سنرسل لك رقمك وكلمة مرور مؤقتة على واتساب." : "On t'envoie ton accès (numéro + mot de passe) sur WhatsApp."}
      </Text>
    </View>
  );
}
