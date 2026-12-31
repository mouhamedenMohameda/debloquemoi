import AsyncStorage from "@react-native-async-storage/async-storage";

import { authApi } from "./api";
import { champsSessionAppli, saveDeviceId } from "./auth";

/**
 * Inscription par WhatsApp : l'élève choisit son mot de passe puis envoie un
 * message déjà écrit, qui prouve son numéro. Règles : signup.py d'auth-api.
 */
export type SignupState = "pending" | "number_hidden" | "confirmed" | "exists" | "blocked" | "expired" | "done";
export type SignupWaiting = { request: string; code: string; url: string; until: number };

const KEY = "debloquemoi_signup";

export async function signupOpen(betaCode: string | null): Promise<boolean> {
  return (await authApi.post<{ enabled: boolean }>("/api/auth/signup/config", { beta_code: betaCode })).enabled;
}

export async function startSignup(body: {
  whatsapp: string;
  password: string;
  bac_filiere: "C" | "D";
  beta_code: string | null;
  locale: string;
}): Promise<SignupWaiting> {
  const s = await authApi.post<{ request: string; code: string; whatsapp_url: string; expires_in: number }>(
    "/api/auth/signup/start",
    body,
  );
  const w = { request: s.request, code: s.code, url: s.whatsapp_url, until: Date.now() + s.expires_in * 1000 };
  // Android ferme parfois l'appli pendant que l'élève est dans WhatsApp.
  await AsyncStorage.setItem(KEY, JSON.stringify(w)).catch(() => undefined);
  return w;
}

export async function savedSignup(): Promise<SignupWaiting | null> {
  try {
    const w = JSON.parse((await AsyncStorage.getItem(KEY)) ?? "null") as SignupWaiting | null;
    return w && w.until > Date.now() ? w : null;
  } catch {
    return null;
  }
}

export async function forgetSignup(): Promise<void> {
  await AsyncStorage.removeItem(KEY).catch(() => undefined);
}

export async function signupStatus(request: string) {
  const r = await authApi.post<{ status: SignupState; credits?: number; access_token?: string; device_id?: string }>("/api/auth/signup/status", {
    request,
    // Le compte créé ouvre directement une session BacUp « téléphone ».
    ...(await champsSessionAppli()),
  });
  await saveDeviceId(r.device_id);
  return r;
}
