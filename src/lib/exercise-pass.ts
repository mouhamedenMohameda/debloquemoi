/**
 * Prix fixe d'un exercice entier.
 *
 * « Corriger toutes les questions » envoie une demande par question. Le
 * premier débit prend le prix de l'exercice (exercise-price.ts) d'un coup et rend un
 * « passe » signé (élève + énoncé + expiration). Les demandes suivantes du même
 * exercice présentent ce passe et ne sont plus débitées.
 *
 * Aucun stockage : le passe est signé (HMAC) avec un secret du serveur, donc
 * l'élève ne peut ni le fabriquer ni le reprendre pour un autre énoncé.
 */
import { createHash, createHmac, timingSafeEqual } from "node:crypto";

/** Durée de validité d'un passe : l'élève peut reprendre l'exercice dans la journée. */
export const EXERCISE_PASS_TTL_MS = 24 * 3600 * 1000;

function secret(): string {
  return process.env.EXERCISE_PASS_SECRET || process.env.AUTH_API_S2S_KEY || "";
}

/** Faux si le serveur n'a aucun secret : on garde alors le prix à la question. */
export function exercisePassAvailable(): boolean {
  return secret() !== "";
}

/** Empreinte d'un énoncé : espaces et casse ignorés. */
export function exerciseFingerprint(exercise: string): string {
  // Même normalisation que `exercisePassKey` (exercise-price.ts).
  const norm = (exercise ?? "").normalize("NFKC").toLowerCase().replace(/\s+/g, " ").trim();
  return createHash("sha256").update(norm).digest("base64url").slice(0, 22);
}

function sign(payload: string, key: string): string {
  return createHmac("sha256", key).update(payload).digest("base64url");
}

/**
 * Passe pour cet élève et cet énoncé, avec les crédits déjà payés pour
 * l'exercice entier (`paid`) ; `null` si le serveur n'a pas de secret.
 */
export function makeExercisePass(userId: number, exercise: string, paid: number, now = Date.now()): string | null {
  const key = secret();
  if (!key) return null;
  const payload = `${userId}.${exerciseFingerprint(exercise)}.${now + EXERCISE_PASS_TTL_MS}.${Math.max(0, Math.floor(paid))}`;
  return `${payload}.${sign(payload, key)}`;
}

/**
 * Crédits déjà payés pour l'exercice entier selon le passe, ou 0 si le passe
 * n'a pas été émis par ce serveur, pour cet élève et cet énoncé, ou a expiré.
 * Un ancien passe (sans montant) valait le prix complet : 3.
 */
export function checkExercisePass(
  pass: string | undefined | null,
  userId: number,
  exercise: string,
  now = Date.now(),
): number {
  const key = secret();
  if (!key || typeof pass !== "string" || pass.length > 200) return 0;
  const parts = pass.split(".");
  if (parts.length !== 4 && parts.length !== 5) return 0;
  const mac = parts[parts.length - 1];
  const payload = parts.slice(0, -1).join(".");
  const [uid, fp, exp, paid] = parts;
  const want = Buffer.from(sign(payload, key));
  const got = Buffer.from(mac);
  if (want.length !== got.length || !timingSafeEqual(want, got)) return 0;
  if (uid !== String(userId)) return 0;
  if (fp !== exerciseFingerprint(exercise)) return 0;
  const e = Number(exp);
  if (!(Number.isFinite(e) && e > now)) return 0;
  if (parts.length === 4) return 3;
  const n = Number(paid);
  return Number.isInteger(n) && n > 0 ? n : 0;
}
