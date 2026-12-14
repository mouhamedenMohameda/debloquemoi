import { useCallback, useEffect, useState } from "react";
import { authApi, ApiError, onUnauthenticated } from "./api";
import { clearToken, loadToken, saveToken } from "./auth";

export type SessionUser = {
  email: string;
  nni_masked?: string;
  whatsapp_masked?: string;
  is_admin?: boolean;
  credit_balance?: number;
  balance_mru?: number;
  credits_expire_at?: string | null;
  credits_blocked_reason?: string | null;
  can_use_paid_features?: boolean;
  referral_code?: string;
  free_hints_remaining?: number;
  free_hints_expires_at?: string | null;
  bac_filiere?: "C" | "D" | null;
  /** Crédits Débloque-moi (1 crédit = 1 correction ou 1 photo). */
  dm_credits?: number;
  /** Mot de passe temporaire donné par l'admin : à remplacer avant de continuer. */
  must_change_password?: boolean;
};

type LoginPayload = { email: string; password: string };

type AuthResponse = {
  access_token: string;
  token_type: string;
  user: SessionUser;
};

type MeResponse = {
  authenticated: boolean;
  user?: SessionUser;
  auth_disabled?: boolean;
};

export function useSession() {
  const [user, setUser] = useState<SessionUser | null>(null);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    const token = await loadToken();
    if (!token) {
      setUser(null);
      setLoading(false);
      return;
    }
    try {
      const me = await authApi.get<MeResponse>("/api/auth/me");
      setUser(me.authenticated && me.user ? me.user : null);
    } catch (e) {
      if (e instanceof ApiError && e.status === 401) {
        await clearToken();
      }
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  // Si n'importe quelle API renvoie 401 (token expiré côté serveur), api.ts
  // efface déjà le token et nous notifie ici pour invalider l'état user.
  // Les écrans qui dépendent de `user` (gates, redirects) basculent alors
  // automatiquement vers /login.
  useEffect(() => {
    const off = onUnauthenticated(() => {
      setUser(null);
    });
    return off;
  }, []);

  const login = useCallback(async ({ email, password }: LoginPayload): Promise<SessionUser> => {
    const r = await authApi.post<AuthResponse>("/api/auth/login", {
      email,
      password,
    });
    await saveToken(r.access_token);
    setUser(r.user);
    return r.user;
  }, []);

  const changePassword = useCallback(
    async (body: { current_password: string; new_password: string }) => {
      await authApi.post("/api/auth/change-password", body);
      setUser((u) => (u ? { ...u, must_change_password: false } : u));
    },
    [],
  );

  const logout = useCallback(async () => {
    await clearToken();
    setUser(null);
  }, []);

  return { user, loading, login, changePassword, logout, refresh };
}
