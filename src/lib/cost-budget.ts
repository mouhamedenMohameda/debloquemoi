/**
 * Budget de coût IA par requête facturée 1 crédit.
 *
 * Objectif : au moins 200 % de profit même dans le pire cas, c.-à-d.
 *   coût fournisseur ≤ prix d'un crédit / 3.
 * Le prix retenu est le plus bas des packs (le crédit le moins cher vendu),
 * à garder aligné avec `DM_CREDIT_PACKS` côté auth-api :
 *   10 crédits = 10 MRU, 30 = 27 MRU, 100 = 80 MRU  →  0,80 MRU  →  budget ≈ 0,267 MRU.
 *
 * Le budget est respecté en bornant `max_completion_tokens` de chaque appel
 * d'après ce qu'il reste à dépenser, et en sautant les appels de complément
 * (relances, réparation LaTeX) quand le reste ne suffit plus.
 */
import "server-only";

import { modelPrice, USD_TO_MRU } from "./pricing";

/** Profit minimal garanti : 2 = 200 % (prix = 3 × coût). */
const WORST_CASE_PROFIT = 2;

export const MIN_CREDIT_PRICE_MRU = (() => {
  const v = Number(process.env.DM_MIN_CREDIT_PRICE_MRU);
  return Number.isFinite(v) && v > 0 ? v : 0.8;
})();

export const COST_BUDGET_MRU = MIN_CREDIT_PRICE_MRU / (1 + WORST_CASE_PROFIT);

/** Estimation prudente (haute) du nombre de tokens d'un texte : 1 token ≈ 3 caractères. */
export function estimateTokens(text: string): number {
  return Math.ceil(text.length / 3);
}

/** Coût fournisseur réel (sans marge), en MRU. */
export function providerCostMRU(model: string, promptTokens: number, completionTokens: number): number {
  const p = modelPrice(model);
  return ((promptTokens * p.inputPerMillion + completionTokens * p.outputPerMillion) / 1_000_000) * USD_TO_MRU;
}

/** Suivi de la dépense d'une requête. */
export class CostBudget {
  spentMRU = 0;
  constructor(public readonly limitMRU: number = COST_BUDGET_MRU) {}

  get remainingMRU(): number {
    return Math.max(0, this.limitMRU - this.spentMRU);
  }

  add(model: string, promptTokens: number, completionTokens: number): void {
    this.spentMRU += providerCostMRU(model, promptTokens, completionTokens);
  }

  /**
   * Nombre maximal de tokens de sortie pour un appel dont l'entrée est estimée
   * à `inputTokens`, sans dépasser le reste du budget. 0 si l'appel n'est pas finançable.
   */
  maxOutputTokens(model: string, inputTokens: number, cap: number): number {
    const p = modelPrice(model);
    const inputCost = ((inputTokens * p.inputPerMillion) / 1_000_000) * USD_TO_MRU;
    const left = this.remainingMRU - inputCost;
    if (left <= 0) return 0;
    const perOutputToken = (p.outputPerMillion / 1_000_000) * USD_TO_MRU;
    return Math.max(0, Math.min(cap, Math.floor(left / perOutputToken)));
  }
}
