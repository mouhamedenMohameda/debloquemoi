import { Platform } from "react-native";
import * as SecureStore from "expo-secure-store";

const TOKEN_KEY = "debloquemoi_session";
/** Dernier profil connu (coffre du téléphone, comme le jeton) : ouvrir l'appli sans réseau. */
const USER_KEY = "debloquemoi_user";

// SecureStore est natif-only. Sur le web (dev / fallback), on utilise
// localStorage. Sur device (iOS/Android), Keychain / EncryptedSharedPreferences.
const isWeb = Platform.OS === "web";

async function setItem(key: string, value: string): Promise<void> {
  if (isWeb) {
    globalThis.localStorage?.setItem(key, value);
    return;
  }
  await SecureStore.setItemAsync(key, value);
}

async function getItem(key: string): Promise<string | null> {
  if (isWeb) return globalThis.localStorage?.getItem(key) ?? null;
  return SecureStore.getItemAsync(key);
}

async function removeItem(key: string): Promise<void> {
  if (isWeb) {
    globalThis.localStorage?.removeItem(key);
    return;
  }
  await SecureStore.deleteItemAsync(key);
}

export async function saveToken(token: string): Promise<void> {
  await setItem(TOKEN_KEY, token);
}

export async function loadToken(): Promise<string | null> {
  return getItem(TOKEN_KEY);
}

/** Fin de session (déconnexion ou 401) : le profil gardé part avec le jeton. */
export async function clearToken(): Promise<void> {
  await removeItem(TOKEN_KEY);
  await removeItem(USER_KEY);
}

export async function saveUser(json: string): Promise<void> {
  await setItem(USER_KEY, json);
}

export async function loadUser(): Promise<string | null> {
  return getItem(USER_KEY);
}


/**
 * Identifiant de ce téléphone, donné par auth-api à la première connexion BacUp
 * (sessions.py). Il reste après une déconnexion : un abonné est lié à son
 * téléphone, et se reconnecter dessus ne doit pas demander l'admin.
 */
const DEVICE_KEY = "bacup_device_id";

export async function loadDeviceId(): Promise<string | null> {
  return getItem(DEVICE_KEY).catch(() => null);
}

export async function saveDeviceId(id: string | null | undefined): Promise<void> {
  if (id && /^[\w-]{16,64}$/.test(id)) await setItem(DEVICE_KEY, id).catch(() => undefined);
}

/** Les champs qui ouvrent une session BacUp « téléphone » chez auth-api. */
export async function champsSessionAppli(): Promise<{ app: "bacup"; client: "app"; device_id?: string }> {
  const device_id = await loadDeviceId();
  return { app: "bacup", client: "app", ...(device_id ? { device_id } : {}) };
}
