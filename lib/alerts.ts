import AsyncStorage from "@react-native-async-storage/async-storage";
import Constants from "expo-constants";
import * as Notifications from "expo-notifications";
import { Platform } from "react-native";

import { authApi } from "./api";

/**
 * Alertes de l'admin sur ce téléphone : site, comptes ou IA en panne, puis retour.
 * Envoyées par auth-api (surveillance.py). Aucun élève n'est inscrit ni sollicité :
 * la permission n'est demandée que par le bouton de l'espace admin.
 */
const KEY = "debloquemoi_admin_push";
/** Même nom que dans auth-api (push.py), sinon Android n'affiche rien. */
const CHANNEL = "alertes";

export class AlertsError extends Error {}

if (Platform.OS !== "web") {
  // Alerte visible même quand l'appli est ouverte.
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowBanner: true,
      shouldShowList: true,
      shouldPlaySound: true,
      shouldSetBadge: false,
    }),
  });
}

export async function alertsEnabled(): Promise<boolean> {
  return (await AsyncStorage.getItem(KEY)) !== null;
}

export async function enableAlerts(): Promise<void> {
  const projectId = Constants.expoConfig?.extra?.eas?.projectId ?? Constants.easConfig?.projectId;
  if (Platform.OS === "web" || !projectId) {
    throw new AlertsError("Les alertes ne marchent que dans l'appli installée depuis une version publiée.");
  }
  if (Platform.OS === "android") {
    // À créer avant la demande de permission (Android 13 et plus).
    await Notifications.setNotificationChannelAsync(CHANNEL, {
      name: "Alertes admin",
      importance: Notifications.AndroidImportance.HIGH,
    });
  }
  const { granted } = await Notifications.requestPermissionsAsync();
  if (!granted) {
    throw new AlertsError("Notifications refusées. Autorise-les pour BacUp dans les réglages du téléphone.");
  }
  let token: string;
  try {
    token = (await Notifications.getExpoPushTokenAsync({ projectId })).data;
  } catch (e) {
    console.warn("[alerts]", e);
    throw new AlertsError("Ce téléphone n'a pas pu être inscrit. Vérifie la connexion et réessaie.");
  }
  await authApi.post("/api/admin/push-token", { token });
  await AsyncStorage.setItem(KEY, token);
}

export async function disableAlerts(): Promise<void> {
  const token = await AsyncStorage.getItem(KEY);
  if (!token) return;
  await authApi.post("/api/admin/push-token/remove", { token });
  await AsyncStorage.removeItem(KEY);
}
