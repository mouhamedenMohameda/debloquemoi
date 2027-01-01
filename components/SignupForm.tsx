import { useRouter } from "expo-router";
import { CheckCircle, GraduationCap, LockSimple, Phone } from "phosphor-react-native";
import { useEffect, useState, type ReactNode } from "react";
import { ActivityIndicator, AppState, Linking, Pressable, View } from "react-native";

import { BrandButton, FormError, IconField, Text } from "@/components/ui";
import { WhatsAppButton } from "@/components/ui/WhatsAppButton";
import { ApiError } from "@/lib/api";
import { useTranslation } from "@/lib/i18n";
import { lireFiliereInvite } from "@/lib/invite";
import { normalizeWhatsapp } from "@/lib/phone";
import { forgetSignup, savedSignup, signupStatus, startSignup, type SignupState, type SignupWaiting } from "@/lib/signup";
import { colors, MONO } from "@/lib/theme";
import { useSession } from "@/lib/useSession";

const POLL_MS = 3_000;

/** Inscription par l'élève (même parcours que SignupForm.tsx du site). */
export function SignupForm({ betaCode, hiddenNumber }: { betaCode: string | null; hiddenNumber: ReactNode }) {
  const router = useRouter();
  const { enter } = useSession();
  const { locale } = useTranslation();
  const ar = locale === "ar";
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [filiere, setFiliere] = useState<"C" | "D" | null>(null);
  const [waiting, setWaiting] = useState<SignupWaiting | null>(null);
  const [state, setState] = useState<SignupState>("pending");
  const [credits, setCredits] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  useEffect(() => {
    void savedSignup().then((w) => w && setWaiting(w));
    // Série déjà choisie sans compte : reprise à l'inscription.
    void lireFiliereInvite().then((f) => f && setFiliere((x) => x ?? f));
  }, []);

  const polling = waiting !== null && (state === "pending" || state === "number_hidden");
  useEffect(() => {
    if (!polling || !waiting) return;
    let stop = false;
    let timer: ReturnType<typeof setTimeout>;
    const check = async () => {
      if (Date.now() > waiting.until) {
        void forgetSignup();
        setState("expired");
        return;
      }
      // Coupure passagère : on redemande trois secondes plus tard.
      const r = AppState.currentState === "active" ? await signupStatus(waiting.request).catch(() => null) : null;
      // La connexion n'est donnée qu'une fois : on la garde même si l'écran vient de se fermer.
      if (r?.access_token) await enter(r.access_token);
      if (stop) return;
      if (r) {
        setCredits(r.credits ?? 0);
        setState(r.status);
        if (r.status !== "pending" && r.status !== "number_hidden") {
          void forgetSignup();
          return;
        }
      }
      timer = setTimeout(check, POLL_MS);
    };
    timer = setTimeout(check, POLL_MS);
    return () => {
      stop = true;
      clearTimeout(timer);
    };
  }, [polling, waiting, enter]);

  async function onSubmit() {
    const canonical = normalizeWhatsapp(phone);
    if (!canonical) return setError(ar ? "اكتب رقم واتساب صحيحا." : "Écris un numéro WhatsApp valide.");
    if (password.length < 8) return setError(ar ? "كلمة المرور: 8 أحرف على الأقل." : "Mot de passe : 8 caractères minimum.");
    if (!filiere) return setError(ar ? "اختر شعبتك." : "Choisis ta série.");
    setError(null);
    setPending(true);
    try {
      const w = await startSignup({ whatsapp: canonical, password, bac_filiere: filiere, beta_code: betaCode, locale });
      setState("pending");
      setWaiting(w);
    } catch (e) {
      const fromServer = e instanceof ApiError && e.status > 0 && !ar ? e.message : null;
      setError(fromServer ?? (ar ? "لم ينجح التسجيل. حاول مرة أخرى بعد قليل." : "L'inscription n'a pas marché. Réessaie dans un instant."));
    } finally {
      setPending(false);
    }
  }

  function restart() {
    void forgetSignup();
    setWaiting(null);
    setState("pending");
    setError(null);
  }

  if (waiting && state === "confirmed") {
    return (
      <View className="items-center gap-4">
        <CheckCircle size={48} weight="fill" color="#25D366" />
        <Text className="text-lg font-bold text-ink">{ar ? "حسابك جاهز!" : "Ton compte est prêt !"}</Text>
        <Text className="text-center text-sm text-muted">
          {credits > 0
            ? ar
              ? `لديك ${credits} أرصدة مجانية للبدء.`
              : `Tu as ${credits} crédits offerts pour commencer.`
            : ar
              ? "الأرصدة المجانية غير متوفرة لهذا الحساب اليوم."
              : "Pas de crédits offerts pour ce compte aujourd'hui."}
        </Text>
        <View className="w-full">
          <BrandButton label={ar ? "ابدأ" : "Commencer"} onPress={() => router.replace("/(tabs)/home")} />
        </View>
      </View>
    );
  }

  if (waiting && (state === "exists" || state === "done")) {
    return (
      <View className="gap-4">
        <Text className="text-center text-sm text-ink">
          {state === "exists"
            ? ar
              ? "هذا الرقم لديه حساب من قبل. سجل الدخول بكلمة مرورك القديمة."
              : "Ce numéro a déjà un compte. Connecte-toi avec ton ancien mot de passe."
            : ar
              ? "حسابك جاهز. سجل الدخول برقمك وكلمة مرورك."
              : "Ton compte est créé. Connecte-toi avec ton numéro et ton mot de passe."}
        </Text>
        <BrandButton label={ar ? "تسجيل الدخول" : "Se connecter"} onPress={() => router.replace("/(auth)/login")} />
      </View>
    );
  }

  if (waiting && (state === "expired" || state === "blocked")) {
    return (
      <View className="gap-4">
        <FormError
          message={
            state === "expired"
              ? ar
                ? "انتهت صلاحية الرمز. ابدأ من جديد."
                : "Le code n'est plus valable. Recommence."
              : ar
                ? "أُرسل رمز خاطئ عدة مرات. ابدأ من جديد."
                : "Un mauvais code a été envoyé plusieurs fois. Recommence."
          }
        />
        <BrandButton label={ar ? "ابدأ من جديد" : "Recommencer"} onPress={restart} />
      </View>
    );
  }

  if (waiting && state === "number_hidden") {
    return (
      <View className="gap-4">
        <Text className="text-sm text-ink">
          {ar
            ? "وصلت رسالتك، لكن واتساب يخفي رقمك. أرسل لنا طلبك هنا وسننشئ حسابك."
            : "Ton message est arrivé, mais WhatsApp cache ton numéro. Envoie-nous ta demande ici, on crée ton compte."}
        </Text>
        {hiddenNumber}
      </View>
    );
  }

  if (waiting) {
    return (
      <View className="gap-4">
        <Text className="text-center text-sm text-ink">
          {ar
            ? "أرسل الرسالة المكتوبة على واتساب من هذا الرقم، دون تغييرها، ثم ارجع إلى هنا."
            : "Envoie le message déjà écrit depuis ce numéro WhatsApp, sans le changer, puis reviens ici."}
        </Text>
        <WhatsAppButton label={ar ? "تأكيد على واتساب" : "Confirmer sur WhatsApp"} onPress={() => void Linking.openURL(waiting.url)} />
        <Text className="text-center text-sm text-muted">
          {ar ? "رمزك : " : "Ton code : "}
          <Text className="text-base font-bold text-ink" style={{ fontFamily: MONO, letterSpacing: 2 }} selectable>
            {waiting.code}
          </Text>
        </Text>
        <View className="flex-row items-center justify-center gap-2">
          <ActivityIndicator size="small" color={colors.muted} />
          <Text className="text-xs text-muted">{ar ? "ننتظر رسالتك…" : "On attend ton message…"}</Text>
        </View>
        <Pressable onPress={restart} className="self-center active:opacity-70">
          <Text className="text-[13px] font-semibold text-muted">{ar ? "تغيير الرقم" : "Changer de numéro"}</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <View className="gap-3">
      <IconField
        icon={Phone}
        label={ar ? "رقم واتساب" : "Ton numéro WhatsApp"}
        value={phone}
        onChangeText={setPhone}
        keyboardType="phone-pad"
        autoComplete="tel"
      />
      <IconField
        icon={LockSimple}
        label={ar ? "اختر كلمة مرور" : "Choisis un mot de passe"}
        hint={ar ? "8 أحرف على الأقل" : "8 caractères minimum"}
        value={password}
        onChangeText={setPassword}
        secure
        maxLength={72}
        textContentType="newPassword"
        autoComplete="new-password"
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
      <BrandButton label={ar ? "متابعة" : "Continuer"} onPress={() => void onSubmit()} loading={pending} />
    </View>
  );
}
