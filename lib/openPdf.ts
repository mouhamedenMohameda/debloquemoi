import { router } from "expo-router";

import { isViewablePdfUrl } from "@/lib/pdfViewer";
import { openResource } from "@/lib/openResource";
import { noterExercice } from "@/lib/invite";

/**
 * Ouvre un PDF de la Bibliothèque dans le lecteur de l'appli (app/pdf.tsx),
 * avec son titre et le nom de sa source. `version` et `bytes` (annales BacUp)
 * servent à la copie gardée sur le téléphone (lib/pdfCache.ts). Une adresse qui n'est pas en https
 * part dans le navigateur intégré.
 */
export function openPdf(doc: { url: string; title: string; source: string; version?: string; bytes?: number }): void {
  // Sans compte : un sujet, un corrigé ou un cours ouvert compte comme un exercice (invitation au compte au 3e).
  void noterExercice();
  if (!isViewablePdfUrl(doc.url)) {
    void openResource(doc.url);
    return;
  }
  router.push({ pathname: "/pdf", params: { url: doc.url, title: doc.title, source: doc.source, version: doc.version ?? "", bytes: String(doc.bytes ?? "") } });
}
