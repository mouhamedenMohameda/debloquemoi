/**
 * Clés du registre « déjà payé » : un élève qui renvoie un exercice qu'il a
 * déjà payé n'est pas débité une deuxième fois.
 *
 * Une clé = élève + exercice + niveau + portée. L'exercice est désigné de
 * plusieurs façons (id d'annale, id « même exercice », texte normalisé) pour
 * qu'une autre photo du même énoncé le retrouve. La portée est « all » pour
 * l'exercice entier, sinon la question ciblée.
 */
import { createHash } from "node:crypto";

/** Même normalisation que le cache des indices. */
export function normalizeForPaid(s: string | undefined | null): string {
  return (s ?? "").normalize("NFKC").toLowerCase().replace(/\s+/g, " ").trim();
}

/** Façons de désigner l'exercice, de la plus sûre à la plus fragile. */
export function exerciseIdentities(input: {
  annaleId?: string | null;
  canonIds?: (string | null | undefined)[];
  exercise: string;
}): string[] {
  const ids: string[] = [];
  if (input.annaleId) ids.push(`id:${input.annaleId}`);
  for (const c of input.canonIds ?? []) if (c) ids.push(`same:${c}`);
  const txt = normalizeForPaid(input.exercise);
  if (txt) ids.push(`txt:${createHash("sha256").update(txt).digest("hex")}`);
  return [...new Set(ids)];
}

/** Portée d'une demande : l'exercice entier, ou la question ciblée. */
export function paidScope(focus: string | undefined | null): string {
  const f = normalizeForPaid(focus);
  return f ? `q:${f}` : "all";
}

/** Clé de cache (64 caractères hexadécimaux, format du cache des indices). */
export function paidKey(userId: number, identity: string, level: number, scope: string): string {
  return createHash("sha256").update(`paid:v1:${userId}:${identity}:${level}:${scope}`).digest("hex");
}

/** Crédits notés dans une entrée du registre (« paid:3 »), 0 si illisible. */
export function paidAmount(content: string | undefined | null): number {
  const m = /^paid:(\d{1,3})$/.exec(content ?? "");
  return m ? Number(m[1]) : 0;
}
