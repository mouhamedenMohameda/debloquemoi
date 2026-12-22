import { authApi } from "./api";

/**
 * Espace admin : appels directs à auth-api (mêmes routes que l'admin du site).
 * Le serveur vérifie lui-même que le compte est admin (ADMIN_EMAIL) : cacher
 * les écrans aux élèves est un confort, pas la sécurité.
 */

export type AdminStats = {
  total_topups_mru: number;
  total_billed_mru: number;
  estimated_provider_cost_mru: number;
  estimated_profit_mru: number;
  margin_multiplier: number;
};

export type AdminServices = {
  services: { name: string; label: string; ok: boolean; checked_at: string | null }[];
  incidents: { id: number; label: string; detail: string; started_at: string; ended_at: string | null }[];
};

export type TopupStatus = "pending" | "approved" | "rejected";
export type TopupFilter = TopupStatus | "all";

export type AdminTopup = {
  id: number;
  user_id: number;
  user_email: string;
  status: TopupStatus;
  original_filename: string | null;
  created_at: string | null;
  reviewed_at: string | null;
  granted_mru_approx: number | null;
  admin_note: string | null;
  requested_pack_credits: number | null;
  requested_pack_price_mru: number | null;
  dm_credits_granted: number | null;
};

export type AdminUser = {
  id: number;
  email: string;
  is_admin: boolean;
  balance_mru_approx: number;
  created_at: string | null;
  dm_credits: number;
  whatsapp_phone: string | null;
  must_change_password: boolean;
};

export type TempPassword = { user_id: number; login: string | null; temp_password: string };

export const adminApi = {
  stats: () => authApi.get<AdminStats>("/api/admin/stats?app_id=debloquemoi"),

  services: () => authApi.get<AdminServices>("/api/admin/services"),

  pushTest: () => authApi.post<{ ok: boolean }>("/api/admin/push-test"),

  topups: (status: TopupFilter) =>
    authApi.get<{ requests: AdminTopup[] }>(`/api/admin/credit-topups?status=${encodeURIComponent(status)}`),

  approveTopup: (id: number, credits: number, note?: string) =>
    authApi.post<{ user_id: number; dm_credits: number }>(`/api/admin/credit-topups/${id}/approve`, {
      dm_credits: credits,
      admin_note: note || undefined,
    }),

  rejectTopup: (id: number, note?: string) =>
    authApi.post<{ ok: boolean }>(`/api/admin/credit-topups/${id}/reject`, { admin_note: note || undefined }),

  /** Chemin de la preuve de paiement (image servie avec le JWT). */
  proofPath: (id: number) => `/api/admin/credit-topups/${id}/proof`,

  users: (q: string, offset: number, limit = 30) => {
    const p = new URLSearchParams({ limit: String(limit), offset: String(offset) });
    if (q.trim()) p.set("q", q.trim());
    return authApi.get<{ users: AdminUser[]; total: number }>(`/api/admin/users?${p.toString()}`);
  },

  grantCredits: (userId: number, credits: number, note?: string) =>
    authApi.post<{ user_id: number; dm_credits: number }>(`/api/admin/users/${userId}/grant-dm-credits`, {
      credits,
      admin_note: note || undefined,
    }),

  resetPassword: (userId: number) =>
    authApi.post<TempPassword>(`/api/admin/users/${userId}/reset-password`),

  createUser: (body: { whatsapp: string; bac_filiere?: "C" | "D"; credits?: number }) =>
    authApi.post<TempPassword & { dm_credits: number }>("/api/admin/users", body),
};

export function fmtMru(v: number): string {
  return v.toLocaleString("fr-FR", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

export function fmtDateTime(iso: string | null): string {
  if (!iso) return "—";
  try {
    return new Date(iso).toLocaleString("fr-FR", { dateStyle: "short", timeStyle: "short" });
  } catch {
    return iso;
  }
}

/** Message prêt à envoyer à l'élève sur WhatsApp. */
export function credentialsMessage(login: string | null, password: string): string {
  return `Ton compte BacUp :\nIdentifiant : ${login ?? "ton numéro WhatsApp"}\nMot de passe provisoire : ${password}\nTu choisiras ton propre mot de passe à la première connexion.`;
}
