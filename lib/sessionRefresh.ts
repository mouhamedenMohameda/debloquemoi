/**
 * Relit la session (sans React ni réseau, testé par lib/sessionRefresh.test.ts).
 *
 * Avant, la moindre coupure de réseau renvoyait l'élève à l'écran de connexion,
 * donc les annales et PDF gardés sur le téléphone étaient inaccessibles sans
 * internet. Maintenant le dernier profil connu s'affiche tout de suite et reste
 * affiché tant que le serveur ne dit pas que la session est finie (401).
 */
export type SessionDeps<U> = {
  loadToken(): Promise<string | null>;
  /** Efface le jeton et le profil gardé. */
  clearToken(): Promise<void>;
  loadUser(): Promise<string | null>;
  /** Le profil selon le serveur ; null = pas connecté. Rejette avec `status` en cas d'erreur. */
  fetchUser(): Promise<U | null>;
  /** `keep` : garder l'utilisateur déjà affiché s'il y en a un. */
  show(user: U | null, keep?: boolean): void;
};

function parse<U>(json: string | null): U | null {
  try {
    const v: unknown = json ? JSON.parse(json) : null;
    return v && typeof v === "object" ? (v as U) : null;
  } catch {
    return null;
  }
}

export async function refreshSession<U>(deps: SessionDeps<U>): Promise<void> {
  const token = await deps.loadToken();
  if (!token) {
    deps.show(null);
    return;
  }
  const saved = parse<U>(await deps.loadUser().catch(() => null));
  if (saved) deps.show(saved, true);

  let user: U | null;
  try {
    user = await deps.fetchUser();
  } catch (e) {
    if ((e as { status?: unknown } | null)?.status === 401) {
      // api.ts a déjà effacé le jeton refusé ; un nouveau jeton (reconnexion entre-temps) reste.
      if ((await deps.loadToken()) === token) await deps.clearToken();
      if (!(await deps.loadToken())) deps.show(null);
      return;
    }
    // Pas de réseau ou serveur en panne : on garde ce qui est affiché.
    if (!saved) deps.show(null, true);
    return;
  }
  // Déconnexion ou changement de compte pendant l'appel : cette réponse ne compte plus.
  if ((await deps.loadToken()) !== token) return;
  deps.show(user);
}
