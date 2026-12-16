/**
 * Élève sans crédit : un seul message clair, partout dans l'appli.
 *
 * Aucun prix, moyen de paiement ni invitation à recharger hors de l'appli
 * (App Store, règle 3.1.1) : on propose le Parrainage et un contact WhatsApp neutre.
 */

/** Vrai si l'erreur de l'API est « plus de crédits » (code no_credits, statut 402). */
export function isNoCreditsError(e: unknown): boolean {
  if (!e || typeof e !== "object") return false;
  const body = (e as { body?: unknown }).body;
  return !!body && typeof body === "object" && (body as { code?: unknown }).code === "no_credits";
}

export type NoCreditsCopy = { title: string; body: string; referral: string; contact: string };

export function noCreditsCopy(ar: boolean): NoCreditsCopy {
  return ar
    ? {
        title: "لم يبق لديك رصيد.",
        body: "ادعُ صديقاً برمزك لتربحا رصيداً معاً، أو راسلنا على واتساب.",
        referral: "الإحالة",
        contact: "راسلنا",
      }
    : {
        title: "Tu n'as plus de crédits.",
        body: "Invite un ami avec ton code pour gagner des crédits tous les deux, ou écris-nous sur WhatsApp.",
        referral: "Parrainage",
        contact: "Nous écrire",
      };
}
