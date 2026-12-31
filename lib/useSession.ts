import { createContext, createElement, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import { authApi, onUnauthenticated } from "./api";
import { disableAlerts } from "./alerts";
import { champsSessionAppli, clearToken, loadToken, loadUser, saveDeviceId, saveToken, saveUser } from "./auth";
import { refreshSession } from "./sessionRefresh";
import { noterVerification, oublierAbonnement } from "./videoAbo";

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
  /** Crédits BacUp (1 crédit = 1 correction ou 1 photo). */
  dm_credits?: number;
  /** Mot de passe temporaire donné par l'admin : à remplacer avant de continuer. */
  must_change_password?: boolean;
  /** Abonnement vidéos : date de fin (ISO), null = pas d'abonnement. */
  video_sub_until?: string | null;
  video_sub_active?: boolean;
};

type LoginPayload = { email: string; password: string };

type AuthResponse = {
  access_token: string;
  token_type: string;
  user: SessionUser;
  /** Identifiant de ce téléphone (session BacUp) : gardé pour les prochaines connexions. */
  device_id?: string;
};

type MeResponse = {
  authenticated: boolean;
  user?: SessionUser;
  auth_disabled?: boolean;
};

function useSessionState() {
  const [user, setUser] = useState<SessionUser | null>(null);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    try {
      await refreshSession<SessionUser>({
        loadToken,
        clearToken,
        loadUser,
        fetchUser: async () => {
          const me = await authApi.get<MeResponse>("/api/auth/me");
          // Réponse du serveur : l'abonnement vidéos est vérifié (verrou hors ligne, lib/videoAcces.ts).
          if (me.authenticated && me.user) void noterVerification(me.user.video_sub_until ?? null);
          return me.authenticated && me.user ? me.user : null;
        },
        show: (next, keep) => {
          setUser((u) => (keep ? (u ?? next) : next));
          // Le profil gardé suffit pour entrer, sans attendre la réponse du serveur.
          if (next) setLoading(false);
        },
      });
    } finally {
      setLoading(false);
    }
  }, []);

  // Dernier profil connu, pour la prochaine ouverture (même sans réseau).
  useEffect(() => {
    if (user) void saveUser(JSON.stringify(user)).catch(() => undefined);
  }, [user]);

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
      // Session finie (expirée, ou ouverte sur un autre appareil) : les vidéos payantes quittent le téléphone.
      void oublierAbonnement();
    });
    return off;
  }, []);

  const login = useCallback(async ({ email, password }: LoginPayload): Promise<SessionUser> => {
    const r = await authApi.post<AuthResponse>("/api/auth/login", {
      email,
      password,
      // Session BacUp du téléphone : une seule à la fois, et l'abonné reste lié à son téléphone.
      ...(await champsSessionAppli()),
    });
    await saveDeviceId(r.device_id);
    await saveToken(r.access_token);
    setUser(r.user);
    void noterVerification(r.user.video_sub_until ?? null);
    return r.user;
  }, []);

  /** Session reçue après l'inscription par WhatsApp. */
  const enter = useCallback(
    async (token: string) => {
      await saveToken(token);
      await refresh();
    },
    [refresh],
  );

  const changePassword = useCallback(
    async (body: { current_password: string; new_password: string }) => {
      await authApi.post("/api/auth/change-password", body);
      setUser((u) => (u ? { ...u, must_change_password: false } : u));
    },
    [],
  );

  const logout = useCallback(async () => {
    // Un téléphone déconnecté ne reçoit plus les alertes de l'admin (3 s au plus, même sans réseau).
    await Promise.race([disableAlerts().catch(() => undefined), new Promise((r) => setTimeout(r, 3_000))]);
    await clearToken();
    await oublierAbonnement().catch(() => undefined);
    setUser(null);
  }, []);

  /** Met à jour le solde affiché sans attendre /me (réponses des API IA). */
  const setCredits = useCallback((credits: number) => {
    setUser((u) => (u ? { ...u, dm_credits: credits } : u));
  }, []);

  return { user, loading, login, enter, changePassword, logout, refresh, setCredits };
}

type SessionValue = ReturnType<typeof useSessionState>;
const SessionContext = createContext<SessionValue | null>(null);

/** Une seule session pour toute l'app : l'en-tête et les écrans partagent le solde. */
export function SessionProvider({ children }: { children: ReactNode }) {
  const value = useSessionState();
  return createElement(SessionContext.Provider, { value }, children);
}

export function useSession(): SessionValue {
  const ctx = useContext(SessionContext);
  if (!ctx) throw new Error("useSession must be used within a SessionProvider");
  return ctx;
}
