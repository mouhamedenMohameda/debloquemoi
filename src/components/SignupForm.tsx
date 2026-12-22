"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, CheckCircle, GraduationCap, LockSimple, Phone, WhatsappLogo } from "@phosphor-icons/react";

import { signupStartAction, signupStatusAction } from "@/app/(auth)/actions";
import { useTranslation } from "@/components/LanguageProvider";
import { RequestAccountForm } from "@/components/RequestAccountForm";
import { FormError, IconField } from "@/components/ui/IconField";
import type { SignupState } from "@/lib/auth-api";
import { normalizeWhatsapp } from "@/lib/phone";

const KEY = "debloquemoi_signup";
const POLL_MS = 3_000;

type Waiting = { request: string; code: string; url: string; until: number };

/** Le navigateur peut recharger la page pendant que l'élève est dans WhatsApp. */
function savedRequest(): Waiting | null {
  try {
    const w = JSON.parse(sessionStorage.getItem(KEY) ?? "null") as Waiting | null;
    return w && w.until > Date.now() ? w : null;
  } catch {
    return null;
  }
}

function save(w: Waiting | null) {
  try {
    if (w) sessionStorage.setItem(KEY, JSON.stringify(w));
    else sessionStorage.removeItem(KEY);
  } catch {
    // Navigation privée : l'inscription marche, sans reprise après rechargement.
  }
}

/** Inscription par l'élève : numéro et mot de passe, puis un message WhatsApp pour prouver le numéro. */
export function SignupForm({ betaCode }: { betaCode: string | null }) {
  const { locale } = useTranslation();
  const ar = locale === "ar";
  const [filiere, setFiliere] = useState<"C" | "D" | null>(null);
  const [waiting, setWaiting] = useState<Waiting | null>(null);
  const [state, setState] = useState<SignupState>("pending");
  const [credits, setCredits] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  useEffect(() => {
    // Après l'hydratation : sessionStorage n'existe pas sur le serveur.
    setWaiting(savedRequest());
  }, []);

  const polling = waiting !== null && (state === "pending" || state === "number_hidden");
  useEffect(() => {
    if (!polling || !waiting) return;
    let stop = false;
    let timer: ReturnType<typeof setTimeout>;
    const check = async () => {
      if (Date.now() > waiting.until) {
        save(null);
        setState("expired");
        return;
      }
      const r = document.hidden ? null : await signupStatusAction(waiting.request).catch(() => null);
      if (stop) return;
      if (r) {
        setCredits(r.credits);
        setState(r.status);
        if (r.status !== "pending" && r.status !== "number_hidden") {
          save(null);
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
  }, [polling, waiting]);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const phone = normalizeWhatsapp(String(fd.get("phone") ?? ""));
    const password = String(fd.get("password") ?? "");
    if (!phone) return setError(ar ? "اكتب رقم واتساب صحيحا." : "Écris un numéro WhatsApp valide.");
    if (password.length < 8) return setError(ar ? "كلمة المرور: 8 أحرف على الأقل." : "Mot de passe : 8 caractères minimum.");
    if (!filiere) return setError(ar ? "اختر شعبتك." : "Choisis ta série.");
    setError(null);
    setPending(true);
    const r = await signupStartAction({ whatsapp: phone, password, filiere, betaCode, locale }).catch(() => null);
    setPending(false);
    if (!r?.ok) {
      setError(r?.error ?? (ar ? "لم ينجح التسجيل. حاول مرة أخرى بعد قليل." : "L'inscription n'a pas marché. Réessaie dans un instant."));
      return;
    }
    const s = r.started;
    const w = { request: s.request, code: s.code, url: s.whatsapp_url, until: Date.now() + s.expires_in * 1000 };
    save(w);
    setState("pending");
    setWaiting(w);
  }

  function restart() {
    save(null);
    setWaiting(null);
    setState("pending");
    setError(null);
  }

  if (waiting && state === "confirmed") {
    return (
      <div className="space-y-4 text-center" role="status">
        <CheckCircle size={48} weight="fill" className="mx-auto text-[#25D366]" />
        <p className="text-lg font-bold text-ink">{ar ? "حسابك جاهز!" : "Ton compte est prêt !"}</p>
        <p className="text-sm text-muted">
          {credits > 0
            ? ar
              ? `لديك ${credits} أرصدة مجانية للبدء.`
              : `Tu as ${credits} crédits offerts pour commencer.`
            : ar
              ? "الأرصدة المجانية غير متوفرة لهذا الحساب اليوم."
              : "Pas de crédits offerts pour ce compte aujourd'hui."}
        </p>
        {/* Navigation complète : le serveur relit la session toute neuve. */}
        <a href="/" className="btn-brand w-full">
          {ar ? "ابدأ" : "Commencer"}
          <ArrowRight size={18} weight="bold" className="rtl:rotate-180" />
        </a>
      </div>
    );
  }

  if (waiting && (state === "exists" || state === "done")) {
    return (
      <div className="space-y-4 text-center">
        <p className="text-sm text-ink" role="status">
          {state === "exists"
            ? ar
              ? "هذا الرقم لديه حساب من قبل. سجل الدخول بكلمة مرورك القديمة."
              : "Ce numéro a déjà un compte. Connecte-toi avec ton ancien mot de passe."
            : ar
              ? "حسابك جاهز. سجل الدخول برقمك وكلمة مرورك."
              : "Ton compte est créé. Connecte-toi avec ton numéro et ton mot de passe."}
        </p>
        <Link href="/login" className="btn-brand w-full">
          {ar ? "تسجيل الدخول" : "Se connecter"}
        </Link>
        {state === "exists" && (
          <Link href="/forgot-password" className="block text-[13px] font-semibold text-muted hover:text-brand">
            {ar ? "نسيت كلمة المرور؟" : "Mot de passe oublié ?"}
          </Link>
        )}
      </div>
    );
  }

  if (waiting && (state === "expired" || state === "blocked")) {
    return (
      <div className="space-y-4">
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
        <button type="button" onClick={restart} className="btn-brand w-full">
          {ar ? "ابدأ من جديد" : "Recommencer"}
        </button>
      </div>
    );
  }

  if (waiting && state === "number_hidden") {
    return (
      <div className="space-y-4">
        <p className="text-sm text-ink" role="status">
          {ar
            ? "وصلت رسالتك، لكن واتساب يخفي رقمك. أرسل لنا طلبك هنا وسننشئ حسابك."
            : "Ton message est arrivé, mais WhatsApp cache ton numéro. Envoie-nous ta demande ici, on crée ton compte."}
        </p>
        <RequestAccountForm />
      </div>
    );
  }

  if (waiting) {
    return (
      <div className="space-y-4 text-center">
        <p className="text-sm text-ink">
          {ar ? "أرسل الرسالة المكتوبة على واتساب من هذا الرقم، دون تغييرها، ثم ارجع إلى هنا." : "Envoie le message déjà écrit depuis ce numéro WhatsApp, sans le changer, puis reviens ici."}
        </p>
        <a
          href={waiting.url}
          className="btn-brand w-full !bg-none !bg-[#25D366] !shadow-[0_14px_28px_-14px_rgba(37,211,102,0.9)]"
        >
          <WhatsappLogo size={20} weight="fill" />
          {ar ? "تأكيد على واتساب" : "Confirmer sur WhatsApp"}
        </a>
        <p className="text-sm text-muted">
          {ar ? "رمزك : " : "Ton code : "}
          <strong dir="ltr" className="font-mono text-base tracking-widest text-ink">
            {waiting.code}
          </strong>
        </p>
        <p className="flex items-center justify-center gap-2 text-xs text-muted" role="status">
          <span className="spinner h-3.5 w-3.5 rounded-full border-2 border-ink/15 border-t-ink/60" />
          {ar ? "ننتظر رسالتك…" : "On attend ton message…"}
        </p>
        <button type="button" onClick={restart} className="press cursor-pointer text-[13px] font-semibold text-muted hover:text-brand">
          {ar ? "تغيير الرقم" : "Changer de numéro"}
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="space-y-3" noValidate>
      <IconField
        icon={Phone}
        label={ar ? "رقم واتساب" : "Ton numéro WhatsApp"}
        id="phone"
        name="phone"
        type="tel"
        inputMode="tel"
        autoComplete="tel"
        dir="ltr"
        required
      />
      <IconField
        icon={LockSimple}
        label={ar ? "اختر كلمة مرور" : "Choisis un mot de passe"}
        hint={ar ? "8 أحرف على الأقل" : "8 caractères minimum"}
        id="password"
        name="password"
        type="password"
        autoComplete="new-password"
        minLength={8}
        maxLength={72}
        required
      />
      <div className="grid grid-cols-2 gap-2">
        {(["C", "D"] as const).map((f) => (
          <button
            key={f}
            type="button"
            onClick={() => setFiliere(f)}
            aria-pressed={filiere === f}
            className={`press flex cursor-pointer items-center justify-center gap-2 rounded-[1.1rem] py-3 text-sm font-bold transition ${
              filiere === f ? "bg-brand text-white" : "bg-[#f6eee3] text-ink"
            }`}
          >
            <GraduationCap size={18} weight={filiere === f ? "fill" : "duotone"} />
            {ar ? `شعبة ${f}` : `Série ${f}`}
          </button>
        ))}
      </div>
      {error && <FormError message={error} />}
      <button type="submit" disabled={pending} className="btn-brand w-full">
        {pending ? (
          <span className="spinner h-5 w-5 rounded-full border-2 border-white/40 border-t-white" />
        ) : (
          <>
            {ar ? "متابعة" : "Continuer"}
            <ArrowRight size={18} weight="bold" className="rtl:rotate-180" />
          </>
        )}
      </button>
    </form>
  );
}
