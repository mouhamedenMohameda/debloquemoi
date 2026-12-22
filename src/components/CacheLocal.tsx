"use client";

/**
 * Installe le cache local des annales (public/sw.js) sur l'appareil de l'élève,
 * une fois la page affichée. Sans service worker (vieux navigateur, http), le
 * site marche comme avant.
 */
import { useEffect } from "react";

export function CacheLocal() {
  useEffect(() => {
    if (process.env.NODE_ENV !== "production" || !("serviceWorker" in navigator)) return;
    const installer = () => {
      navigator.serviceWorker.register("/sw.js", { updateViaCache: "none" }).catch(() => undefined);
    };
    if (document.readyState === "complete") {
      installer();
      return;
    }
    window.addEventListener("load", installer, { once: true });
    return () => window.removeEventListener("load", installer);
  }, []);
  return null;
}
