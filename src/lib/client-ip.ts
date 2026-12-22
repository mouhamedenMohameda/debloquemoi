/**
 * Adresse de l'élève, telle que vue par le proxy (nginx) devant le site.
 *
 * Le proxy ajoute l'adresse à la fin de X-Forwarded-For : seule la dernière est
 * sûre, l'élève peut écrire ce qu'il veut avant.
 *
 * Testé par `node --test src/lib/client-ip.test.ts`.
 */
export function clientIp(forwardedFor: string | null): string | null {
  const last = forwardedFor?.split(",").pop()?.trim();
  return last || null;
}
