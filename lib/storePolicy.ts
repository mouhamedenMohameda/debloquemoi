import { Platform } from "react-native";

/**
 * Achat de crédits dans l'app.
 *
 * Sur iPhone, l'App Store impose son propre système de paiement pour les
 * crédits (règle 3.1.1). L'app iOS ne vend donc rien : elle montre seulement
 * le solde, sans bouton, prix, moyen de paiement ni renvoi vers un achat.
 * Android et le web gardent la recharge.
 */
export const CAN_BUY_CREDITS = Platform.OS !== "ios";

/** Message neutre quand le solde est à zéro sur une plateforme sans achat. */
export function noCreditsMessage(ar: boolean): string {
  return ar ? "لم يبق لديك رصيد." : "Tu n'as plus de crédits.";
}
