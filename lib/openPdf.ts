import { router } from "expo-router";

import { isViewablePdfUrl } from "@/lib/pdfViewer";
import { openResource } from "@/lib/openResource";

/**
 * Ouvre un PDF de la Bibliothèque dans le lecteur de l'appli (app/pdf.tsx),
 * avec son titre et le nom de sa source. Une adresse qui n'est pas en https
 * part dans le navigateur intégré.
 */
export function openPdf(doc: { url: string; title: string; source: string }): void {
  if (!isViewablePdfUrl(doc.url)) {
    void openResource(doc.url);
    return;
  }
  router.push({ pathname: "/pdf", params: { url: doc.url, title: doc.title, source: doc.source } });
}
