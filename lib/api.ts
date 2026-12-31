import { API_URL, AUTH_API_URL } from "./config";
import { clearToken, loadToken } from "./auth";
import AsyncStorage from "@react-native-async-storage/async-storage";
import Constants from "expo-constants";
import { Platform } from "react-native";

/**
 * Version de l'appli installée (1.0.4…) et système, envoyés au serveur : il ne
 * donne les vidéos payantes qu'à une appli qui bloque les captures d'écran.
 */
const APP_VERSION = (Constants.expoConfig?.version as string | undefined) ?? "";

/** Langue choisie dans l'app (même clé que lib/i18n.tsx) : envoyée au serveur
 *  pour que les bandeaux des indices (✅ / ⚠️) soient dans la bonne langue. */
async function loadLocale(): Promise<string | null> {
  try {
    return await AsyncStorage.getItem("debloquemoi_locale");
  } catch {
    return null;
  }
}

export class ApiError extends Error {
  status: number;
  body: unknown;
  constructor(status: number, message: string, body: unknown) {
    super(message);
    this.status = status;
    this.body = body;
  }
}

type Method = "GET" | "POST" | "PUT" | "DELETE" | "PATCH";

/**
 * Callbacks externes (déclenchés par n'importe quel 401 sur les APIs).
 * Permet à useSession d'invalider le user et au router de rediriger vers /login.
 */
type AuthListener = () => void;
const authListeners: Set<AuthListener> = new Set();

export function onUnauthenticated(cb: AuthListener): () => void {
  authListeners.add(cb);
  return () => authListeners.delete(cb);
}

/**
 * Pourquoi la dernière session s'est fermée (message du serveur sur un 401),
 * pour l'écran de connexion : « Ton compte a été ouvert sur un autre appareil. »
 */
let motifFin: string | null = null;

/** Une déconnexion forcée attend-elle d'être expliquée (sans l'oublier) ? */
export function motifEnAttente(): boolean {
  return motifFin !== null;
}

/** Lit (et oublie) le motif de la dernière déconnexion forcée. */
export function prendreMotifDeconnexion(): string | null {
  const m = motifFin;
  motifFin = null;
  return m;
}

function notifyUnauthenticated() {
  for (const cb of authListeners) {
    try {
      cb();
    } catch {
      // ignore listener errors
    }
  }
}

/** Au-delà, une lecture (annales, historique, solde…) est abandonnée. */
export const GET_TIMEOUT_MS = 30_000;

async function request<T>(
  base: string,
  method: Method,
  path: string,
  body?: unknown,
  extraHeaders?: Record<string, string>,
  /** Rempli avec la réponse : 304 (inchangé) et ETag, pour les caches locaux. */
  meta?: { status?: number; etag?: string | null },
): Promise<T> {
  const token = await loadToken();
  const headers: Record<string, string> = {
    Accept: "application/json",
    ...extraHeaders,
  };
  if (body !== undefined && !(body instanceof FormData)) {
    headers["Content-Type"] = "application/json";
  }
  if (token) headers.Authorization = `Bearer ${token}`;
  const locale = await loadLocale();
  if (locale) headers["X-Locale"] = locale;
  if (APP_VERSION) headers["X-BacUp-Version"] = APP_VERSION;
  headers["X-BacUp-Platform"] = Platform.OS;

  const url = `${base}${path}`;
  // Lectures (GET) : coupées au-delà de GET_TIMEOUT_MS, pour qu'un réseau
  // bloqué affiche une erreur au lieu d'un écran qui tourne sans fin. Pas
  // d'envoi coupé (correction par l'IA, photo, recharge) : couper une demande
  // déjà partie laisserait un doute sur ce que le serveur a fait.
  const ctrl = method === "GET" ? new AbortController() : null;
  const timer = ctrl ? setTimeout(() => ctrl.abort(), GET_TIMEOUT_MS) : null;
  let res: Response;
  try {
    res = await fetch(url, {
      method,
      headers,
      signal: ctrl?.signal,
      body:
        body === undefined
          ? undefined
          : body instanceof FormData
            ? body
            : JSON.stringify(body),
    });
  } catch (e) {
    if (timer) clearTimeout(timer);
    if (ctrl?.signal.aborted) {
      console.warn(`[api] timeout ${method} ${url}`);
      throw new ApiError(0, "Le serveur met trop de temps à répondre. Réessaie.", null);
    }
    // Échec réseau (offline, DNS, CORS, certif). Remonte un ApiError lisible
    // plutôt qu'un TypeError opaque ("Network request failed").
    const msg = e instanceof Error ? e.message : "Erreur réseau.";
    console.warn(`[api] fetch failed ${method} ${url}:`, msg);
    throw new ApiError(0, `Erreur réseau : ${msg}`, null);
  }

  if (meta) {
    meta.status = res.status;
    meta.etag = res.headers.get("etag");
    if (res.status === 304) {
      if (timer) clearTimeout(timer);
      return undefined as T;
    }
  }

  let text: string;
  try {
    text = await res.text();
  } catch (e) {
    if (ctrl?.signal.aborted) throw new ApiError(0, "Le serveur met trop de temps à répondre. Réessaie.", null);
    throw new ApiError(0, `Erreur réseau : ${e instanceof Error ? e.message : "réponse coupée."}`, null);
  } finally {
    if (timer) clearTimeout(timer);
  }
  const parsed: unknown = text ? safeJson(text) : null;

  if (!res.ok) {
    const msg = pickError(parsed) ?? `HTTP ${res.status}`;
    // 401 → on purge le token côté device et on prévient l'app pour rediriger.
    // Évite les boucles d'erreurs quand le JWT expire en plein milieu d'une session.
    if (res.status === 401 && token) {
      motifFin = msg;
      await clearToken();
      notifyUnauthenticated();
    }
    if (res.status >= 500) {
      console.warn(`[api] ${method} ${url} → ${res.status}: ${msg}`);
    }
    throw new ApiError(res.status, msg, parsed);
  }
  return parsed as T;
}

function safeJson(s: string): unknown {
  try {
    return JSON.parse(s);
  } catch {
    return s;
  }
}

function pickError(b: unknown): string | undefined {
  // Logique alignée sur jsonOrThrow côté web (Bac/app/src/lib/auth-api.ts) :
  // - Next.js renvoie { error: "..." }
  // - FastAPI renvoie { detail: "..." } pour les HTTPException,
  //   { detail: [{loc, msg, type}, ...] } pour les erreurs de validation Pydantic 422.
  if (!b || typeof b !== "object") return undefined;
  const obj = b as Record<string, unknown>;
  if (typeof obj.error === "string") return obj.error;
  if (typeof obj.message === "string") return obj.message;
  const detail = obj.detail;
  if (typeof detail === "string") return detail;
  if (Array.isArray(detail) && detail.length > 0) {
    // Pydantic 422 : on concatène les messages des champs invalides pour
    // que l'utilisateur voie quel champ a échoué (mieux que "HTTP 422").
    const msgs = detail
      .map((d) => {
        if (!d || typeof d !== "object") return null;
        const e = d as Record<string, unknown>;
        const loc = Array.isArray(e.loc) ? e.loc.slice(-1)[0] : undefined;
        const m = typeof e.msg === "string" ? e.msg : null;
        if (!m) return null;
        return loc ? `${String(loc)}: ${m}` : m;
      })
      .filter((s): s is string => !!s);
    if (msgs.length > 0) return msgs.join(" · ");
  }
  return undefined;
}

/** `data` absent : la version `etag` déjà sur le téléphone est la bonne (rien n'a été téléchargé). */
async function getIfChanged<T>(base: string, path: string, etag: string | null): Promise<{ data?: T; etag: string | null }> {
  const meta: { status?: number; etag?: string | null } = {};
  const data = await request<T>(base, "GET", path, undefined, etag ? { "If-None-Match": etag } : {}, meta);
  return meta.status === 304 ? { etag } : { data, etag: meta.etag ?? null };
}

/** Client pour auth-api (FastAPI) : auth, credits, referrals, topup. */
export const authApi = {
  get: <T>(path: string) => request<T>(AUTH_API_URL, "GET", path),
  getIfChanged: <T>(path: string, etag: string | null) => getIfChanged<T>(AUTH_API_URL, path, etag),
  post: <T>(path: string, body?: unknown) =>
    request<T>(AUTH_API_URL, "POST", path, body),
  postForm: <T>(path: string, form: FormData) =>
    request<T>(AUTH_API_URL, "POST", path, form),
  put: <T>(path: string, body?: unknown) =>
    request<T>(AUTH_API_URL, "PUT", path, body),
  delete: <T>(path: string) => request<T>(AUTH_API_URL, "DELETE", path),
};

/** Client pour Bac/app (Next.js) : features AI hint/ocr/exercises. */
export const api = {
  get: <T>(path: string) => request<T>(API_URL, "GET", path),
  getIfChanged: <T>(path: string, etag: string | null) => getIfChanged<T>(API_URL, path, etag),
  post: <T>(path: string, body?: unknown) =>
    request<T>(API_URL, "POST", path, body),
  put: <T>(path: string, body?: unknown) =>
    request<T>(API_URL, "PUT", path, body),
};
