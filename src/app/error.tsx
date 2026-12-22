"use client";

import { useEffect } from "react";

import { useLocaleOptional } from "@/components/LanguageProvider";

/** Page qui n'a pas pu s'afficher (coupure, mise à jour du site…). */
export default function ErrorPage({
  error,
  unstable_retry,
}: {
  error: Error & { digest?: string };
  unstable_retry: () => void;
}) {
  const ar = useLocaleOptional() === "ar";
  useEffect(() => console.error(error), [error]);
  return (
    <main className="mx-auto max-w-md px-6 py-20 text-center">
      <h1 className="text-xl font-bold">{ar ? "تعذّر عرض الصفحة" : "La page n'a pas pu s'afficher"}</h1>
      <p className="mt-2 text-muted">
        {ar
          ? "تحقّق من الاتصال بالإنترنت ثم أعد المحاولة. تمارينك محفوظة."
          : "Vérifie ta connexion, puis réessaie. Tes exercices sont gardés."}
      </p>
      <button type="button" onClick={() => unstable_retry()} className="btn-brand mt-6 w-full">
        {ar ? "أعد المحاولة" : "Réessayer"}
      </button>
    </main>
  );
}
