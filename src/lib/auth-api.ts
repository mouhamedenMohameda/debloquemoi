/**
 * Client TypeScript pour l'API auth-api (https://api.radar-mr.com).
 *
 * IMPORTANT : ce module n'est utilisable QUE côté serveur Next.js
 * (Server Components, API routes, Server Actions). Ne JAMAIS importer ce
 * fichier dans un composant client : il contient la clé S2S secrète.
 */

import "server-only";

const BASE = process.env.AUTH_API_URL ?? "https://api.radar-mr.com";
const S2S_KEY = process.env.AUTH_API_S2S_KEY ?? "";

/** Lectures et connexions : au-delà de 10 s, auth-api ne répondra plus utilement ;
 *  mieux vaut une erreur claire qu'une page qui tourne sans fin. Les débits et
 *  crédits de solde n'en ont pas : couper un débit en cours laisserait un doute
 *  sur ce qui a été pris. */
const AUTH_TIMEOUT_MS = 10_000;
const quick = () => AbortSignal.timeout(AUTH_TIMEOUT_MS);

if (!S2S_KEY && process.env.NODE_ENV !== "test") {
  // En dev, on warn une fois au boot. En prod, on laisse passer pour pouvoir
  // lire les logs au démarrage avant de crash.
  console.warn(
    "[auth-api] AUTH_API_S2S_KEY manquante. Les appels S2S vont échouer.",
  );
}

// ─── Types ───────────────────────────────────────────────────────────────────

export type AuthUser = {
  email: string;
  nni_masked: string;
  whatsapp_masked: string;
  is_admin: boolean;
  credit_balance: number;
  balance_mru: number;
  credits_expire_at: string | null;
  credits_blocked_reason: string | null;
  can_use_paid_features: boolean;
  referral_code: string | null;
  /** Série du bac (BacUp) : "C", "D", ou null si pas encore choisie. */
  bac_filiere?: string | null;
  /** Crédits BacUp (1 crédit = 1 correction ou 1 photo). */
  dm_credits?: number;
  /** Mot de passe temporaire à remplacer. */
  must_change_password?: boolean;
};

/** Pack de crédits vendu (prix en MRU). */
export type CreditPack = {
  credits: number;
  price_mru: number;
  unit_price_mru: number;
};

export type WalletInfo = {
  user_id: number;
  balance_units: number;
  balance_mru: number;
  blocked_reason: string | null;
  expires_at: string | null;
};

export type LoginResult = {
  access_token: string;
  token_type: string;
  user: {
    email: string;
    nni_masked: string;
    whatsapp_masked: string;
    is_admin: boolean;
    must_change_password?: boolean;
  };
};

export type CreditsMe = {
  feature_enabled: boolean;
  credit_balance: number;
  balance_mru: number;
  credits_expire_at: string | null;
  can_use_features: boolean;
  block_reason: string | null;
  email: string;
  is_admin: boolean;
  free_hints_remaining: number;
  free_hints_expires_at: string | null;
  /** Crédits BacUp. */
  dm_credits: number;
  dm_packs: CreditPack[];
};

export type FreeHintConsumeResult = {
  consumed: boolean;
  remaining: number;
  expires_at: string | null;
  reason?: "expired" | "exhausted" | null;
};

export type TopupRequest = {
  id: number;
  status: "pending" | "approved" | "rejected";
  created_at: string | null;
  reviewed_at: string | null;
  credits_granted: number | null;
  granted_mru_approx: number | null;
  admin_note: string | null;
  /** Pack demandé (nombre de crédits) et crédits accordés à la validation. */
  requested_pack_credits?: number | null;
  dm_credits_granted?: number | null;
};

export type AdminTopupRequest = TopupRequest & {
  user_id: number;
  user_email: string;
  original_filename: string;
  requested_pack_price_mru?: number | null;
};

export type ReferralInfo = {
  referral_code: string | null;
  share_url: string | null;
  referred_count: number;
  paid_referred_count: number;
  bonus_signup_units: number;
  bonus_paid_units_referrer: number;
  bonus_paid_units_referred: number;
  /** Bonus en crédits BacUp. */
  bonus_signup_credits: number;
  bonus_paid_credits_referrer: number;
  bonus_paid_credits_referred: number;
};

class AuthApiError extends Error {
  constructor(
    message: string,
    public status: number,
    public detail?: unknown,
  ) {
    super(message);
    this.name = "AuthApiError";
  }
}

// ─── Helpers ─────────────────────────────────────────────────────────────────

async function jsonOrThrow<T>(res: Response): Promise<T> {
  const text = await res.text();
  let body: unknown;
  try {
    body = text ? JSON.parse(text) : null;
  } catch {
    body = text;
  }
  if (!res.ok) {
    const detail =
      (body && typeof body === "object" && "detail" in body
        ? (body as { detail: unknown }).detail
        : body) ?? res.statusText;
    throw new AuthApiError(
      typeof detail === "string" ? detail : "Erreur auth-api",
      res.status,
      detail,
    );
  }
  return body as T;
}

// ─── Appels côté JWT utilisateur (login/register/me) ─────────────────────────

/** `ip` : adresse de l'élève. Sans elle, auth-api compterait les connexions de
 *  tous les élèves du site ensemble (crue seulement avec la clé S2S). */
export async function login(input: {
  email: string;
  password: string;
  ip?: string | null;
}): Promise<LoginResult> {
  const { ip, ...credentials } = input;
  const res = await fetch(`${BASE}/api/auth/login`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...(ip && S2S_KEY ? { "X-Api-Key": S2S_KEY, "X-Client-Ip": ip } : {}),
    },
    // Session BacUp du site (auth-api sessions.py) : une seule à la fois, à côté du téléphone.
    body: JSON.stringify({ ...credentials, app: "bacup", client: "web" }),
    cache: "no-store", signal: quick(),
  });
  return jsonOrThrow<LoginResult>(res);
}

// ─── Inscription par WhatsApp (règles : signup.py d'auth-api) ────────────────

async function signupCall<T>(step: "config" | "start" | "status", body: object, ip?: string | null): Promise<T> {
  const res = await fetch(`${BASE}/api/auth/signup/${step}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...(ip && S2S_KEY ? { "X-Api-Key": S2S_KEY, "X-Client-Ip": ip } : {}),
    },
    body: JSON.stringify(body),
    cache: "no-store", signal: quick(),
  });
  return jsonOrThrow<T>(res);
}

/** L'inscription est-elle ouverte (à tous, ou à ce testeur) ? */
export const signupConfig = (betaCode: string | null, ip: string | null) =>
  signupCall<{ enabled: boolean }>("config", { beta_code: betaCode }, ip);

export type SignupStarted = { request: string; code: string; whatsapp_url: string; expires_in: number };

export const signupStart = (
  body: { whatsapp: string; password: string; bac_filiere: "C" | "D" | null; beta_code: string | null; locale: string },
  ip: string | null,
) => signupCall<SignupStarted>("start", body, ip);

export type SignupState =
  | "pending"
  | "number_hidden"
  | "confirmed"
  | "exists"
  | "blocked"
  | "expired"
  | "done";

export const signupStatus = (request: string) =>
  signupCall<{ status: SignupState; credits?: number; access_token?: string }>("status", { request, app: "bacup", client: "web" });

/** Remplace le mot de passe de l'utilisateur connecté (lève le « mot de passe temporaire »). */
export async function changePassword(
  jwt: string,
  body: { current_password: string; new_password: string },
): Promise<{ ok: true }> {
  const res = await fetch(`${BASE}/api/auth/change-password`, {
    method: "POST",
    headers: { Authorization: `Bearer ${jwt}`, "Content-Type": "application/json" },
    body: JSON.stringify(body),
    cache: "no-store", signal: quick(),
  });
  return jsonOrThrow(res);
}

export async function me(jwt: string): Promise<{ authenticated: true; user: AuthUser }> {
  const res = await fetch(`${BASE}/api/auth/me`, {
    headers: { Authorization: `Bearer ${jwt}` },
    cache: "no-store", signal: quick(),
  });
  return jsonOrThrow<{ authenticated: true; user: AuthUser }>(res);
}

// ─── Appels S2S (clé X-Api-Key, jamais exposée au client) ────────────────────

export async function walletInfo(userId: number): Promise<WalletInfo> {
  const res = await fetch(
    `${BASE}/s2s/wallet/me?user_id=${userId}`,
    {
      headers: { "X-Api-Key": S2S_KEY },
      cache: "no-store", signal: quick(),
    },
  );
  return jsonOrThrow<WalletInfo>(res);
}

/** Consomme un free hint (upload gratuit). À appeler AVANT walletDebit côté /api/hint.
 * Si {consumed:true} : on a décrémenté le compteur user, on n'a PAS débité MRU.
 * Si {consumed:false} : free hints expirés ou épuisés → bascule sur MRU.
 */
export async function freeHintConsume(userId: number): Promise<FreeHintConsumeResult> {
  const res = await fetch(`${BASE}/s2s/free-hint/consume`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-Api-Key": S2S_KEY,
    },
    body: JSON.stringify({ user_id: userId }),
    cache: "no-store",
  });
  return jsonOrThrow<FreeHintConsumeResult>(res);
}

// ─── Crédits BacUp (S2S) ─────────────────────────────────────────────

export type DmConsumeResult = {
  consumed: boolean;
  credits: number;
  transaction_id: number | null;
};

/** Solde de crédits BacUp d'un utilisateur. */
export async function dmCreditsMe(userId: number): Promise<{ user_id: number; credits: number }> {
  const res = await fetch(`${BASE}/s2s/dm-credits/me?user_id=${userId}`, {
    headers: { "X-Api-Key": S2S_KEY },
    cache: "no-store", signal: quick(),
  });
  return jsonOrThrow(res);
}

/**
 * Débite des crédits AVANT l'appel IA (atomique côté auth-api).
 * `consumed:false` → solde insuffisant, rien n'a été débité.
 * En cas d'échec de l'IA, rendre les crédits avec `dmCreditsRefund`.
 */
export async function dmCreditsConsume(input: {
  user_id: number;
  amount?: number;
  external_ref?: string;
  note?: string;
}): Promise<DmConsumeResult> {
  const res = await fetch(`${BASE}/s2s/dm-credits/consume`, {
    method: "POST",
    headers: { "Content-Type": "application/json", "X-Api-Key": S2S_KEY },
    body: JSON.stringify(input),
    cache: "no-store",
  });
  return jsonOrThrow<DmConsumeResult>(res);
}

/** Rend les crédits d'une consommation (une seule fois par consommation). */
export async function dmCreditsRefund(input: {
  user_id: number;
  transaction_id: number;
  note?: string;
}): Promise<{ refunded: boolean; credits: number }> {
  const res = await fetch(`${BASE}/s2s/dm-credits/refund`, {
    method: "POST",
    headers: { "Content-Type": "application/json", "X-Api-Key": S2S_KEY },
    body: JSON.stringify(input),
    cache: "no-store",
  });
  return jsonOrThrow(res);
}

export async function walletDebit(input: {
  user_id: number;
  amount_units: number;
  external_ref?: string;
  note?: string;
}): Promise<WalletInfo & { debited_units: number; transaction_id: number }> {
  const res = await fetch(`${BASE}/s2s/wallet/debit`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-Api-Key": S2S_KEY,
    },
    body: JSON.stringify(input),
    cache: "no-store",
  });
  return jsonOrThrow(res);
}

export async function walletCredit(input: {
  user_id: number;
  amount_units: number;
  external_ref?: string;
  note?: string;
}) {
  const res = await fetch(`${BASE}/s2s/wallet/credit`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-Api-Key": S2S_KEY,
    },
    body: JSON.stringify(input),
    cache: "no-store",
  });
  return jsonOrThrow(res);
}

// ─── Appels JWT user (topup / referral / profile) ────────────────────────────

function authHeaders(jwt: string): HeadersInit {
  return { Authorization: `Bearer ${jwt}` };
}

/** Détails portefeuille (solde, expiration, raison de blocage). */
export async function creditsMe(jwt: string): Promise<CreditsMe> {
  const res = await fetch(`${BASE}/api/credits/me`, {
    headers: authHeaders(jwt),
    cache: "no-store", signal: quick(),
  });
  return jsonOrThrow<CreditsMe>(res);
}

/** Liste des demandes de top-up du user connecté. */
export async function myTopupRequests(
  jwt: string,
): Promise<{ requests: TopupRequest[] }> {
  const res = await fetch(`${BASE}/api/credits/topup-requests/mine`, {
    headers: authHeaders(jwt),
    cache: "no-store", signal: quick(),
  });
  return jsonOrThrow(res);
}

/** Upload d'une preuve de paiement (image). Retourne la demande créée. */
export async function createTopupRequest(
  jwt: string,
  file: File,
  packCredits?: number,
): Promise<{ id: number; status: string; message: string }> {
  const form = new FormData();
  form.append("file", file, file.name);
  if (packCredits) form.append("pack_credits", String(packCredits));
  const res = await fetch(`${BASE}/api/credits/topup-requests`, {
    method: "POST",
    headers: authHeaders(jwt), // pas de Content-Type : fetch le pose seul pour multipart
    body: form,
    cache: "no-store",
  });
  return jsonOrThrow(res);
}

/** Infos de parrainage du user connecté. */
export async function referralInfo(jwt: string): Promise<ReferralInfo> {
  const res = await fetch(`${BASE}/api/referrals/me`, {
    headers: authHeaders(jwt),
    cache: "no-store", signal: quick(),
  });
  return jsonOrThrow<ReferralInfo>(res);
}

// ─── Endpoints admin (JWT du compte admin) ───────────────────────────────────

export async function adminListTopups(
  jwt: string,
  status: "pending" | "approved" | "rejected" | "all" = "pending",
): Promise<{ requests: AdminTopupRequest[] }> {
  const res = await fetch(
    `${BASE}/api/admin/credit-topups?status=${encodeURIComponent(status)}`,
    { headers: authHeaders(jwt), cache: "no-store", signal: quick() },
  );
  return jsonOrThrow(res);
}

export async function adminApproveTopup(
  jwt: string,
  requestId: number,
  body:
    | { dm_credits: number; admin_note?: string }
    | { mru_credit: number; admin_note?: string; extend_validity_days?: number },
): Promise<{
  ok: true;
  user_id: number;
  balance_mru_approx: number;
  credits_expire_at: string | null;
  dm_credits?: number;
  dm_credits_granted?: number | null;
}> {
  const res = await fetch(`${BASE}/api/admin/credit-topups/${requestId}/approve`, {
    method: "POST",
    headers: { ...authHeaders(jwt), "Content-Type": "application/json" },
    body: JSON.stringify(body),
    cache: "no-store",
  });
  return jsonOrThrow(res);
}

export async function adminRejectTopup(
  jwt: string,
  requestId: number,
  body: { admin_note?: string },
): Promise<{ ok: true }> {
  const res = await fetch(`${BASE}/api/admin/credit-topups/${requestId}/reject`, {
    method: "POST",
    headers: { ...authHeaders(jwt), "Content-Type": "application/json" },
    body: JSON.stringify(body),
    cache: "no-store",
  });
  return jsonOrThrow(res);
}

/** URL absolue d'une preuve de virement (à passer en src d'une <img>). */
export function adminProofUrl(requestId: number): string {
  return `${BASE}/api/admin/credit-topups/${requestId}/proof`;
}

// ─── Admin users (recherche + ajustement portefeuille manuel) ────────────────

export type AdminUserSummary = {
  id: number;
  email: string;
  is_admin: boolean;
  credit_balance: number;
  balance_mru_approx: number;
  credits_expire_at?: string | null;
  created_at?: string | null;
  dm_credits?: number;
  whatsapp_phone?: string;
  must_change_password?: boolean;
  /** Abonnement vidéos : date de fin (ISO), null = jamais abonné. */
  video_sub_until?: string | null;
  video_sub_active?: boolean;
};

export type TempPasswordResult = {
  ok: true;
  user_id: number;
  /** Identifiant de connexion : numéro WhatsApp (+222…). */
  login: string;
  temp_password: string;
  dm_credits?: number;
};

/** Crée un compte élève (identifiant : numéro WhatsApp, mot de passe temporaire). */
export async function adminCreateUser(
  jwt: string,
  body: { whatsapp: string; email?: string; bac_filiere?: "C" | "D"; credits?: number },
): Promise<TempPasswordResult> {
  const res = await fetch(`${BASE}/api/admin/users`, {
    method: "POST",
    headers: { ...authHeaders(jwt), "Content-Type": "application/json" },
    body: JSON.stringify(body),
    cache: "no-store",
  });
  return jsonOrThrow(res);
}

/** Génère un nouveau mot de passe temporaire (à changer à la connexion). */
export async function adminResetPassword(jwt: string, userId: number): Promise<TempPasswordResult> {
  const res = await fetch(`${BASE}/api/admin/users/${userId}/reset-password`, {
    method: "POST",
    headers: authHeaders(jwt),
    cache: "no-store",
  });
  return jsonOrThrow(res);
}

/** Ajoute (ou retire, si négatif) des crédits BacUp à un utilisateur. */
export async function adminGrantDmCredits(
  jwt: string,
  userId: number,
  body: { credits: number; admin_note?: string },
): Promise<{ ok: true; user_id: number; dm_credits: number }> {
  const res = await fetch(`${BASE}/api/admin/users/${userId}/grant-dm-credits`, {
    method: "POST",
    headers: { ...authHeaders(jwt), "Content-Type": "application/json" },
    body: JSON.stringify(body),
    cache: "no-store",
  });
  return jsonOrThrow(res);
}

export async function adminListUsers(
  jwt: string,
  opts: { q?: string; limit?: number; offset?: number } = {},
): Promise<{ users: AdminUserSummary[]; total: number; limit: number; offset: number }> {
  const params = new URLSearchParams();
  if (opts.q) params.set("q", opts.q);
  if (opts.limit !== undefined) params.set("limit", String(opts.limit));
  if (opts.offset !== undefined) params.set("offset", String(opts.offset));
  const qs = params.toString();
  const res = await fetch(`${BASE}/api/admin/users${qs ? `?${qs}` : ""}`, {
    headers: authHeaders(jwt),
    cache: "no-store", signal: quick(),
  });
  return jsonOrThrow(res);
}

export async function adminGrantWallet(
  jwt: string,
  userId: number,
  body: { mru_credit: number; admin_note?: string; extend_validity_days?: number },
): Promise<{
  ok: true;
  user_id: number;
  credit_balance: number;
  balance_mru_approx: number;
  wallet_units_added: number;
  mru_credited_approx: number;
  credits_expire_at: string | null;
}> {
  const res = await fetch(`${BASE}/api/admin/users/${userId}/grant-wallet`, {
    method: "POST",
    headers: { ...authHeaders(jwt), "Content-Type": "application/json" },
    body: JSON.stringify(body),
    cache: "no-store",
  });
  return jsonOrThrow(res);
}

export type AdminStats = {
  app_id: string;
  /** Total des recharges approuvées (ce que les users ont payé en MRU). */
  total_topups_mru: number;
  /** Total facturé aux users pour l'IA — débits wallet (en MRU). */
  total_billed_mru: number;
  /** Estimation du coût fournisseur = total_billed / margin (en MRU). */
  estimated_provider_cost_mru: number;
  /** Bénéfice estimé = total_billed - estimated_provider_cost (en MRU). */
  estimated_profit_mru: number;
  margin_multiplier: number;
};

export async function adminStats(
  jwt: string,
  appId: string = "debloquemoi",
): Promise<AdminStats> {
  const res = await fetch(
    `${BASE}/api/admin/stats?app_id=${encodeURIComponent(appId)}`,
    { headers: authHeaders(jwt), cache: "no-store", signal: quick() },
  );
  return jsonOrThrow<AdminStats>(res);
}

export { AuthApiError };

/** Enregistre la série du bac (C / D) dans le profil de l'utilisateur connecté. */
export async function updateBacFiliere(
  jwt: string,
  bac_filiere: "C" | "D",
): Promise<{ ok: true; bac_filiere: string }> {
  const res = await fetch(`${BASE}/api/auth/me/profile`, {
    method: "PATCH",
    headers: { ...authHeaders(jwt), "Content-Type": "application/json" },
    body: JSON.stringify({ bac_filiere }),
    cache: "no-store", signal: quick(),
  });
  return jsonOrThrow(res);
}

// ─── Historique des exercices (partagé entre le site et l'appli) ─────────────

/** Session d'historique telle que le site et l'appli la manipulent (JSON libre côté serveur). */
export type HistorySessionPayload = Record<string, unknown> & { id: string };

export async function historyList(jwt: string): Promise<{ sessions: HistorySessionPayload[] }> {
  const res = await fetch(`${BASE}/api/history/sessions`, {
    headers: authHeaders(jwt),
    cache: "no-store", signal: quick(),
  });
  return jsonOrThrow(res);
}

export async function historyPut(
  jwt: string,
  id: string,
  session: unknown,
): Promise<{ ok: true; applied: boolean }> {
  const res = await fetch(`${BASE}/api/history/sessions/${encodeURIComponent(id)}`, {
    method: "PUT",
    headers: { ...authHeaders(jwt), "Content-Type": "application/json" },
    body: JSON.stringify(session),
    cache: "no-store", signal: quick(),
  });
  return jsonOrThrow(res);
}

export async function historyDelete(jwt: string, id: string): Promise<{ ok: true }> {
  const res = await fetch(`${BASE}/api/history/sessions/${encodeURIComponent(id)}`, {
    method: "DELETE",
    headers: authHeaders(jwt),
    cache: "no-store", signal: quick(),
  });
  return jsonOrThrow(res);
}

export async function historyImport(
  jwt: string,
  sessions: unknown[],
): Promise<{ imported: number; skipped: number; sessions: HistorySessionPayload[] }> {
  const res = await fetch(`${BASE}/api/history/sessions/import`, {
    method: "POST",
    headers: { ...authHeaders(jwt), "Content-Type": "application/json" },
    body: JSON.stringify({ sessions }),
    cache: "no-store", signal: quick(),
  });
  return jsonOrThrow(res);
}

// ─── Surveillance (compte admin) ─────────────────────────────────────────────

export type AdminServices = {
  services: { name: string; label: string; ok: boolean; checked_at: string | null }[];
  incidents: { id: number; label: string; detail: string; started_at: string; ended_at: string | null }[];
};

/** État des services et pannes récentes, écrits chaque minute par la surveillance d'auth-api. */
export async function adminServices(jwt: string): Promise<AdminServices> {
  const res = await fetch(`${BASE}/api/admin/services`, { headers: authHeaders(jwt), cache: "no-store", signal: quick() });
  return jsonOrThrow(res);
}


// ─── Session BacUp (S2S) ─────────────────────────────────────────────────────

export type BacupSessionCheck = {
  /** false : session fermée (autre appareil, admin…) ; message à montrer. */
  valid: boolean;
  message: string | null;
  /** « app » (téléphone) ou « web » ; null pour un jeton sans session BacUp. */
  client: "app" | "web" | null;
  /** La session est celle du téléphone lié de l'abonné. */
  is_bound_device: boolean;
  video_sub_until: string | null;
  video_sub_active: boolean;
};

export async function bacupSessionCheck(userId: number, sid: string | null): Promise<BacupSessionCheck> {
  const qs = new URLSearchParams({ user_id: String(userId) });
  if (sid) qs.set("sid", sid);
  const res = await fetch(`${BASE}/s2s/bacup/session?${qs.toString()}`, {
    headers: { "X-Api-Key": S2S_KEY },
    cache: "no-store",
    // Appelé par getSession (pages et API) : court, pour ne pas bloquer le site si auth-api tarde.
    signal: AbortSignal.timeout(3_000),
  });
  return jsonOrThrow<BacupSessionCheck>(res);
}

// ─── Abonnement vidéos et téléphone lié (admin) ──────────────────────────────

export type VideoSubEvent = {
  id: number;
  kind: "activate" | "stop";
  days: number;
  amount_mru: number | null;
  payment_ref: string | null;
  until_after: string | null;
  note: string | null;
  created_at: string | null;
};

export type VideoSubDetail = {
  user_id: number;
  video_sub_until: string | null;
  video_sub_active: boolean;
  price_per_month_mru: number;
  days_per_month: number;
  events: VideoSubEvent[];
};

export type DeviceState = {
  user_id: number;
  device_bound: boolean;
  /** Fin de l'identifiant du téléphone lié, pour le reconnaître. */
  device_hint: string | null;
  device_bound_at: string | null;
  device_changes: number;
  app_last_seen_at: string | null;
  open_sessions: { app: number; web: number };
  /** Verrou SESSION_UNIQUE allumé sur auth-api. */
  session_unique: boolean;
};

export type VideoSubscribers = {
  scope: "active" | "expiring";
  subscribers: { id: number; email: string; whatsapp_phone: string; bac_filiere: string | null; video_sub_until: string | null }[];
  active_total: number;
  month: { since: string; activations: number; amount_mru: number };
};

async function adminCall<T>(jwt: string, path: string, body?: unknown): Promise<T> {
  const res = await fetch(`${BASE}${path}`, {
    method: body === undefined ? "GET" : "POST",
    headers: body === undefined ? authHeaders(jwt) : { ...authHeaders(jwt), "Content-Type": "application/json" },
    body: body === undefined ? undefined : JSON.stringify(body),
    cache: "no-store",
  });
  return jsonOrThrow(res);
}

export const adminVideoSub = (jwt: string, userId: number) =>
  adminCall<VideoSubDetail>(jwt, `/api/admin/users/${userId}/video-subscription`);

/** Active ou prolonge l'abonnement (s'ajoute à la date de fin). 409 si la référence a déjà servi. */
export const adminVideoSubActivate = (
  jwt: string,
  userId: number,
  body: { months?: number; amount_mru?: number; payment_ref?: string; admin_note?: string },
) => adminCall<VideoSubDetail>(jwt, `/api/admin/users/${userId}/video-subscription`, body);

export const adminVideoSubStop = (jwt: string, userId: number, admin_note?: string) =>
  adminCall<VideoSubDetail>(jwt, `/api/admin/users/${userId}/video-subscription/stop`, { admin_note });

export const adminVideoSubscribers = (jwt: string, scope: "active" | "expiring") =>
  adminCall<VideoSubscribers>(jwt, `/api/admin/video-subscribers?scope=${scope}`);

export const adminDevice = (jwt: string, userId: number) =>
  adminCall<DeviceState>(jwt, `/api/admin/users/${userId}/device`);

/** Autorise un nouveau téléphone : l'ancien est déconnecté, la prochaine connexion lie le nouveau. */
export const adminDeviceAllowNew = (jwt: string, userId: number) =>
  adminCall<DeviceState>(jwt, `/api/admin/users/${userId}/device/allow-new`, {});

/** Déconnecte le compte partout (téléphone et site). */
export const adminRevokeSessions = (jwt: string, userId: number) =>
  adminCall<DeviceState & { revoked: number }>(jwt, `/api/admin/users/${userId}/sessions/revoke-all`, {});
