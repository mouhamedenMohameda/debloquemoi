"use server";

import { revalidatePath } from "next/cache";

import {
  AuthApiError,
  adminApproveTopup,
  adminCreateUser,
  adminGrantDmCredits,
  adminResetPassword,
  adminGrantWallet,
  adminRejectTopup,
  adminDevice,
  adminDeviceAllowNew,
  adminRevokeSessions,
  adminVideoSub,
  adminVideoSubActivate,
  adminVideoSubStop,
  me,
  type DeviceState,
  type VideoSubDetail,
} from "@/lib/auth-api";
import { getJwt } from "@/lib/session";
import { normalizeWhatsapp } from "@/lib/phone";

export type AdminActionResult =
  | { ok: true; message?: string }
  | { ok: false; error: string };

async function adminJwt(): Promise<string | { error: string }> {
  const jwt = await getJwt();
  if (!jwt) return { error: "Reconnecte-toi." };
  try {
    const r = await me(jwt);
    if (!r.user.is_admin) return { error: "Action réservée aux admins." };
    return jwt;
  } catch {
    return { error: "Session invalide." };
  }
}

export async function approveTopupAction(
  formData: FormData,
): Promise<AdminActionResult> {
  const idRaw = formData.get("request_id");
  const creditsRaw = formData.get("dm_credits");
  const mruRaw = formData.get("mru_credit");
  const note = String(formData.get("admin_note") ?? "").trim() || undefined;
  const daysRaw = formData.get("extend_validity_days");

  const requestId = Number(idRaw);
  const mru = Number(mruRaw);
  if (!Number.isInteger(requestId) || requestId <= 0) {
    return { ok: false, error: "ID demande invalide." };
  }

  // Mode crédits BacUp (par défaut) : nombre entier de crédits.
  if (creditsRaw !== null && String(creditsRaw).trim() !== "") {
    const credits = Number(creditsRaw);
    if (!Number.isInteger(credits) || credits <= 0) {
      return { ok: false, error: "Indique un nombre de crédits entier > 0." };
    }
    const j = await adminJwt();
    if (typeof j !== "string") return { ok: false, error: j.error };
    try {
      const r = await adminApproveTopup(j, requestId, { dm_credits: credits, admin_note: note });
      revalidatePath("/admin");
      return { ok: true, message: `Approuvée — +${credits} crédits · solde user ${r.user_id} : ${r.dm_credits ?? "?"} crédits` };
    } catch (e) {
      if (e instanceof AuthApiError) return { ok: false, error: e.message };
      return { ok: false, error: "Erreur d'approbation." };
    }
  }

  if (!Number.isFinite(mru) || mru <= 0) {
    return { ok: false, error: "Indique un montant MRU > 0." };
  }
  const days = daysRaw ? Number(daysRaw) : undefined;
  if (days !== undefined && (!Number.isInteger(days) || days < 1 || days > 3650)) {
    return { ok: false, error: "Durée de validité invalide (1..3650 jours)." };
  }

  const j = await adminJwt();
  if (typeof j !== "string") return { ok: false, error: j.error };

  try {
    const r = await adminApproveTopup(j, requestId, {
      mru_credit: mru,
      admin_note: note,
      extend_validity_days: days,
    });
    revalidatePath("/admin");
    return {
      ok: true,
      message: `Approuvée — solde user ${r.user_id} : ${r.balance_mru_approx.toLocaleString("fr-FR", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} MRU`,
    };
  } catch (e) {
    if (e instanceof AuthApiError) return { ok: false, error: e.message };
    return { ok: false, error: "Erreur d'approbation." };
  }
}

export async function rejectTopupAction(
  formData: FormData,
): Promise<AdminActionResult> {
  const requestId = Number(formData.get("request_id"));
  const note = String(formData.get("admin_note") ?? "").trim() || undefined;
  if (!Number.isInteger(requestId) || requestId <= 0) {
    return { ok: false, error: "ID demande invalide." };
  }

  const j = await adminJwt();
  if (typeof j !== "string") return { ok: false, error: j.error };

  try {
    await adminRejectTopup(j, requestId, { admin_note: note });
    revalidatePath("/admin");
    return { ok: true, message: "Demande rejetée." };
  } catch (e) {
    if (e instanceof AuthApiError) return { ok: false, error: e.message };
    return { ok: false, error: "Erreur de rejet." };
  }
}

export async function grantWalletAction(
  formData: FormData,
): Promise<AdminActionResult> {
  const userId = Number(formData.get("user_id"));
  const mru = Number(formData.get("mru_credit"));
  const note = String(formData.get("admin_note") ?? "").trim() || undefined;
  const daysRaw = formData.get("extend_validity_days");
  if (!Number.isInteger(userId) || userId <= 0) {
    return { ok: false, error: "ID utilisateur invalide." };
  }
  if (!Number.isFinite(mru) || mru === 0) {
    return {
      ok: false,
      error: "Indique un montant MRU non nul (positif pour créditer, négatif pour retirer).",
    };
  }
  const days = daysRaw ? Number(daysRaw) : undefined;
  if (days !== undefined && (!Number.isInteger(days) || days < 1 || days > 3650)) {
    return { ok: false, error: "Durée de validité invalide (1..3650 jours)." };
  }

  const j = await adminJwt();
  if (typeof j !== "string") return { ok: false, error: j.error };

  try {
    const r = await adminGrantWallet(j, userId, {
      mru_credit: mru,
      admin_note: note,
      extend_validity_days: days,
    });
    revalidatePath("/admin/users");
    const sign = mru >= 0 ? "+" : "";
    return {
      ok: true,
      message: `Ajusté (${sign}${mru} MRU) — nouveau solde user ${r.user_id} : ${r.balance_mru_approx.toLocaleString("fr-FR", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} MRU`,
    };
  } catch (e) {
    if (e instanceof AuthApiError) return { ok: false, error: e.message };
    return { ok: false, error: "Erreur lors de l'ajustement." };
  }
}

export async function grantDmCreditsAction(
  formData: FormData,
): Promise<AdminActionResult> {
  const userId = Number(formData.get("user_id"));
  const credits = Number(formData.get("credits"));
  const note = String(formData.get("admin_note") ?? "").trim() || undefined;
  if (!Number.isInteger(userId) || userId <= 0) {
    return { ok: false, error: "ID utilisateur invalide." };
  }
  if (!Number.isInteger(credits) || credits === 0) {
    return { ok: false, error: "Indique un nombre de crédits entier non nul (négatif pour retirer)." };
  }
  const j = await adminJwt();
  if (typeof j !== "string") return { ok: false, error: j.error };
  try {
    const r = await adminGrantDmCredits(j, userId, { credits, admin_note: note });
    revalidatePath("/admin/users");
    return { ok: true, message: `${credits > 0 ? "+" : ""}${credits} crédits — nouveau solde : ${r.dm_credits}` };
  } catch (e) {
    if (e instanceof AuthApiError) return { ok: false, error: e.message };
    return { ok: false, error: "Erreur lors de l'ajustement." };
  }
}

export type CredentialsResult =
  | { ok: true; userId: number; login: string; tempPassword: string; credits?: number }
  | { ok: false; error: string };

/** Crée un compte élève : identifiant = numéro WhatsApp, mot de passe temporaire. */
export async function createUserAction(formData: FormData): Promise<CredentialsResult> {
  const whatsapp = String(formData.get("whatsapp") ?? "").trim();
  const email = String(formData.get("email") ?? "").trim() || undefined;
  const f = String(formData.get("bac_filiere") ?? "").trim().toUpperCase();
  const creditsRaw = String(formData.get("credits") ?? "").trim();
  // La saisie part telle quelle : le serveur l'enregistre en +222XXXXXXXX et repère
  // aussi les doublons enregistrés sous une ancienne forme.
  if (!normalizeWhatsapp(whatsapp)) {
    return { ok: false, error: "Numéro WhatsApp invalide." };
  }
  const credits = creditsRaw === "" ? undefined : Number(creditsRaw);
  if (credits !== undefined && (!Number.isInteger(credits) || credits < 0)) {
    return { ok: false, error: "Crédits : nombre entier ≥ 0." };
  }
  const j = await adminJwt();
  if (typeof j !== "string") return { ok: false, error: j.error };
  try {
    const r = await adminCreateUser(j, {
      whatsapp,
      email,
      bac_filiere: f === "C" || f === "D" ? f : undefined,
      credits,
    });
    revalidatePath("/admin/users");
    return { ok: true, userId: r.user_id, login: r.login, tempPassword: r.temp_password, credits: r.dm_credits };
  } catch (e) {
    if (e instanceof AuthApiError) return { ok: false, error: e.message };
    return { ok: false, error: "Création impossible." };
  }
}

/** Nouveau mot de passe temporaire pour un élève (à changer à la connexion). */
export async function resetUserPasswordAction(userId: number): Promise<CredentialsResult> {
  if (!Number.isInteger(userId) || userId <= 0) return { ok: false, error: "ID utilisateur invalide." };
  const j = await adminJwt();
  if (typeof j !== "string") return { ok: false, error: j.error };
  try {
    const r = await adminResetPassword(j, userId);
    revalidatePath("/admin/users");
    return { ok: true, userId: r.user_id, login: r.login, tempPassword: r.temp_password };
  } catch (e) {
    if (e instanceof AuthApiError) return { ok: false, error: e.message };
    return { ok: false, error: "Réinitialisation impossible." };
  }
}


// ─── Abonnement vidéos et téléphone lié ──────────────────────────────────────

export type AbonnementResult =
  | { ok: true; sub: VideoSubDetail; device: DeviceState; message?: string }
  | { ok: false; error: string };

function idValide(userId: number): boolean {
  return Number.isInteger(userId) && userId > 0;
}

async function etatAbonnement(j: string, userId: number, message?: string): Promise<AbonnementResult> {
  const [sub, device] = await Promise.all([adminVideoSub(j, userId), adminDevice(j, userId)]);
  return { ok: true, sub, device, message };
}

async function avecAdmin(userId: number, faire: (j: string) => Promise<AbonnementResult>): Promise<AbonnementResult> {
  if (!idValide(userId)) return { ok: false, error: "ID utilisateur invalide." };
  const j = await adminJwt();
  if (typeof j !== "string") return { ok: false, error: j.error };
  try {
    return await faire(j);
  } catch (e) {
    if (e instanceof AuthApiError) return { ok: false, error: e.message };
    return { ok: false, error: "auth-api ne répond pas." };
  }
}

export async function abonnementAction(userId: number): Promise<AbonnementResult> {
  return avecAdmin(userId, (j) => etatAbonnement(j, userId));
}

/** Active ou prolonge d'un mois. La référence de la transaction ne peut servir qu'une fois. */
export async function activerAbonnementAction(
  userId: number,
  body: { months: number; amount_mru: number; payment_ref: string; admin_note: string },
): Promise<AbonnementResult> {
  if (!Number.isInteger(body.months) || body.months < 1 || body.months > 12) {
    return { ok: false, error: "Nombre de mois invalide (1 à 12)." };
  }
  if (!Number.isInteger(body.amount_mru) || body.amount_mru < 0) {
    return { ok: false, error: "Montant reçu invalide." };
  }
  if (!body.payment_ref.trim()) {
    return { ok: false, error: "Note la référence de la transaction (elle évite qu'une même preuve serve deux fois)." };
  }
  return avecAdmin(userId, async (j) => {
    await adminVideoSubActivate(j, userId, {
      months: body.months,
      amount_mru: body.amount_mru,
      payment_ref: body.payment_ref.trim(),
      admin_note: body.admin_note.trim() || undefined,
    });
    revalidatePath("/admin/users");
    revalidatePath("/admin/abonnes");
    return etatAbonnement(j, userId, "Abonnement activé.");
  });
}

export async function arreterAbonnementAction(userId: number, note: string): Promise<AbonnementResult> {
  return avecAdmin(userId, async (j) => {
    await adminVideoSubStop(j, userId, note.trim() || undefined);
    revalidatePath("/admin/users");
    revalidatePath("/admin/abonnes");
    return etatAbonnement(j, userId, "Abonnement arrêté.");
  });
}

export async function nouvelAppareilAction(userId: number): Promise<AbonnementResult> {
  return avecAdmin(userId, async (j) => {
    await adminDeviceAllowNew(j, userId);
    return etatAbonnement(j, userId, "Nouveau téléphone autorisé : l'ancien est déconnecté.");
  });
}

export async function deconnecterPartoutAction(userId: number): Promise<AbonnementResult> {
  return avecAdmin(userId, async (j) => {
    const r = await adminRevokeSessions(j, userId);
    return etatAbonnement(j, userId, `${r.revoked} session(s) fermée(s).`);
  });
}
