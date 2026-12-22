/**
 * Panne de l'IA expliquée à l'élève. Le message d'origine reste dans les
 * journaux : il est en anglais et contient des détails de notre compte.
 *
 * Testé par `node --test src/lib/ai-error.test.ts`.
 */
export function aiError(e: unknown, ar: boolean): { error: string; code: "ai_busy" | "ai_error"; status: 503 | 502 } {
  const status = (e as { status?: unknown } | null)?.status;
  if (status === 429 || status === 498 || status === 503) {
    return {
      code: "ai_busy",
      status: 503,
      error: ar
        ? "عدد كبير من التلاميذ يستعملون BacUp الآن. لم يُخصم أي رصيد. أعد المحاولة بعد دقيقة."
        : "Beaucoup d'élèves utilisent BacUp en ce moment. Aucun crédit n'a été pris. Réessaie dans une minute.",
    };
  }
  return {
    code: "ai_error",
    status: 502,
    error: ar
      ? "تعذّر الحصول على الجواب. لم يُخصم أي رصيد. أعد المحاولة."
      : "La réponse n'a pas pu être préparée. Aucun crédit n'a été pris. Réessaie.",
  };
}
