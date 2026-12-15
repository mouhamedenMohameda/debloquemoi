import { Linking } from "react-native";

import { colors } from "@/lib/theme";

type WebBrowserModule = typeof import("expo-web-browser");

let webBrowser: WebBrowserModule | null | undefined;

/**
 * expo-web-browser est un module natif : une version de l'appli construite
 * avant son ajout ne l'a pas. On le charge à la demande pour qu'une mise à jour
 * OTA reçue par une ancienne version n'empêche pas l'appli de démarrer.
 */
function loadWebBrowser(): WebBrowserModule | null {
  if (webBrowser === undefined) {
    try {
      // eslint-disable-next-line @typescript-eslint/no-require-imports
      webBrowser = require("expo-web-browser") as WebBrowserModule;
    } catch {
      webBrowser = null;
    }
  }
  return webBrowser;
}

/**
 * Ouvre une ressource de la Bibliothèque dans le navigateur intégré du système
 * (Safari View Controller sur iPhone, Chrome Custom Tabs sur Android) :
 * l'élève reste dans BacUp et l'adresse de la source reste visible.
 * Sans le module natif, on passe par le navigateur du téléphone.
 */
export async function openResource(url: string): Promise<void> {
  const wb = loadWebBrowser();
  if (wb) {
    try {
      await wb.openBrowserAsync(url, {
        toolbarColor: colors.background,
        controlsColor: colors.brand,
        enableBarCollapsing: true,
        showTitle: true,
      });
      return;
    } catch {
      // Module présent mais natif absent, ou aucun navigateur compatible : on retombe sur Linking.
    }
  }
  await Linking.openURL(url);
}
