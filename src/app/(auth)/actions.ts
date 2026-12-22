"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import {
  AuthApiError,
  changePassword as apiChangePassword,
  login as apiLogin,
} from "@/lib/auth-api";
import { clientIp } from "@/lib/client-ip";
import { clearSessionCookie, getJwt, setMustChangeCookie, setSessionCookie } from "@/lib/session";

export type ActionResult =
  | { ok: true }
  | { ok: false; error: string };

export async function loginAction(formData: FormData): Promise<ActionResult> {
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  if (!email || !password) {
    return { ok: false, error: "Numéro et mot de passe requis." };
  }
  let mustChange = false;
  try {
    const r = await apiLogin({
      email,
      password,
      ip: clientIp((await headers()).get("x-forwarded-for")),
    });
    await setSessionCookie(r.access_token);
    mustChange = !!r.user.must_change_password;
    await setMustChangeCookie(mustChange);
  } catch (e) {
    if (e instanceof AuthApiError) {
      return { ok: false, error: e.message };
    }
    return { ok: false, error: "Erreur de connexion. Réessaye." };
  }
  // En cas de succès on redirige côté serveur (ne PAS renvoyer ok: true ici
  // car redirect() throw et l'appelant ne le voit pas — l'élève sera redirigé).
  redirect(mustChange ? "/change-password" : "/");
}

export async function changePasswordAction(formData: FormData): Promise<ActionResult> {
  const current_password = String(formData.get("current_password") ?? "");
  const new_password = String(formData.get("new_password") ?? "");
  const confirm = String(formData.get("confirm_password") ?? "");
  if (!current_password || !new_password) {
    return { ok: false, error: "Tous les champs sont requis." };
  }
  if (new_password.length < 8) {
    return { ok: false, error: "Nouveau mot de passe : 8 caractères minimum." };
  }
  if (new_password !== confirm) {
    return { ok: false, error: "Les deux mots de passe ne sont pas identiques." };
  }
  const jwt = await getJwt();
  if (!jwt) redirect("/login");
  try {
    await apiChangePassword(jwt, { current_password, new_password });
  } catch (e) {
    if (e instanceof AuthApiError) return { ok: false, error: e.message };
    return { ok: false, error: "Changement impossible. Réessaye." };
  }
  await setMustChangeCookie(false);
  redirect("/");
}

export async function logoutAction() {
  await clearSessionCookie();
  redirect("/login");
}
