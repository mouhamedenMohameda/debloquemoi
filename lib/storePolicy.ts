import { Platform } from "react-native";

import { useSession } from "./useSession";

/**
 * Achat de crédits dans l'app.
 *
 * Sur iPhone, l'App Store impose son propre système de paiement pour les
 * crédits (règle 3.1.1). L'app iOS ne vend donc rien : elle montre seulement
 * le solde, sans bouton, prix, moyen de paiement ni renvoi vers un achat.
 * Android et le web gardent la recharge.
 */
const PLATFORM_ALLOWS_PURCHASE = Platform.OS !== "ios";

/**
 * L'écran Recharger et tous ses boutons ne sont montrés qu'à un compte admin
 * (et jamais sur iPhone). Un élève voit son solde, sans moyen de recharger
 * dans l'appli : il demande des crédits par WhatsApp.
 */
export function canBuyCredits(user: { is_admin?: boolean } | null | undefined): boolean {
  return PLATFORM_ALLOWS_PURCHASE && !!user?.is_admin;
}

export function useCanBuyCredits(): boolean {
  const { user } = useSession();
  return canBuyCredits(user);
}

/** Message neutre quand le solde est à zéro sur une plateforme sans achat. */
export function noCreditsMessage(ar: boolean): string {
  return ar ? "لم يبق لديك رصيد." : "Tu n'as plus de crédits.";
}
