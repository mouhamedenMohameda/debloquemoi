// bun run lib/sessionRefresh.test.ts
import { refreshSession } from "./sessionRefresh";

const show = (v: unknown) => JSON.stringify(v);
const assert = {
  deepEqual(a: unknown, b: unknown, msg = ""): void {
    if (show(a) !== show(b)) throw new Error(`${msg} attendu ${show(b)}, obtenu ${show(a)}`);
  },
  equal(a: unknown, b: unknown, msg = ""): void {
    if (a !== b) throw new Error(`${msg} attendu ${show(b)}, obtenu ${show(a)}`);
  },
};

type User = { email: string; dm_credits?: number };

function phone(init: { token?: string | null; saved?: string | null; shown?: User | null }) {
  const s = { token: init.token ?? null, saved: init.saved ?? null, user: init.shown ?? null, history: [] as (string | null)[] };
  const run = (fetchUser: () => Promise<User | null>) =>
    refreshSession<User>({
      loadToken: async () => s.token,
      clearToken: async () => {
        s.token = null;
        s.saved = null;
      },
      loadUser: async () => s.saved,
      fetchUser,
      show: (next, keep) => {
        s.user = keep ? (s.user ?? next) : next;
        s.history.push(s.user?.email ?? null);
      },
    });
  return { s, run };
}
const fail = (status: number) => async () => {
  throw Object.assign(new Error("x"), { status });
};
const A = { email: "a", dm_credits: 3 };

{
  const { s, run } = phone({});
  let calls = 0;
  await run(async () => (calls++, A));
  assert.equal(s.user, null, "pas de jeton : connexion");
  assert.equal(calls, 0);
}
for (const status of [0, 429, 500, 503]) {
  const { s, run } = phone({ token: "t", saved: JSON.stringify(A) });
  await run(fail(status));
  assert.deepEqual(s.user, A, `ouverture avec erreur ${status} : l'élève entre`);
  assert.equal(s.token, "t");
}
{
  const { s, run } = phone({ token: "t", saved: JSON.stringify(A) });
  await run(async () => ({ email: "a", dm_credits: 9 }));
  assert.deepEqual(s.history, ["a", "a"], "profil gardé d'abord, puis celui du serveur");
  assert.equal(s.user?.dm_credits, 9);
}
{
  const { s, run } = phone({ token: "t", saved: JSON.stringify(A), shown: { email: "a", dm_credits: 1 } });
  await run(fail(0));
  assert.equal(s.user?.dm_credits, 1, "le solde affiché n'est pas remplacé par l'ancien");
}
{
  const { s, run } = phone({ token: "t", shown: A });
  await run(fail(0));
  assert.deepEqual(s.user, A, "coupure en cours d'utilisation : pas de déconnexion");
}
{
  const { s, run } = phone({ token: "t", saved: JSON.stringify(A) });
  await run(fail(401));
  assert.equal(s.user, null, "session finie : connexion");
  assert.equal(s.token, null);
  assert.equal(s.saved, null);
}
for (const saved of [null, "{abîmé", "3"]) {
  const { s, run } = phone({ token: "t", saved });
  await run(fail(0));
  assert.equal(s.user, null, "rien de gardé : connexion, comme avant");
  assert.equal(s.token, "t");
}
{
  const { s, run } = phone({ token: "t", saved: JSON.stringify(A) });
  await run(async () => {
    s.token = null;
    s.user = null;
    return A;
  });
  assert.equal(s.user, null, "déconnexion pendant l'appel : elle tient");
}
{
  const { s, run } = phone({ token: "t", saved: JSON.stringify(A) });
  await run(async () => {
    s.token = "t2";
    s.user = { email: "b" };
    return fail(401)();
  });
  assert.equal(s.user?.email, "b", "reconnexion pendant l'appel : le nouveau compte reste");
  assert.equal(s.token, "t2");
}
console.log("sessionRefresh : ok");
