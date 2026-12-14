/**
 * Tests de la vérification des sessions (faille « cookie forgé »).
 *
 * Lancer : node --test src/lib/session-token.test.ts   (Node ≥ 22.18)
 */

import { test, beforeEach } from "node:test";
import assert from "node:assert/strict";
import { SignJWT, UnsecuredJWT } from "jose";

type Mod = typeof import("./session-token");
const mod: Mod = await import(new URL("./session-token.ts", import.meta.url).href);
const { verifySessionToken, __clearSessionCacheForTests } = mod;

const SECRET = "secret-de-test-assez-long-0123456789";
const enc = (s: string) => new TextEncoder().encode(s);
const inDays = (d: number) => Math.floor(Date.now() / 1000) + d * 86400;

async function token(opts: { sub?: string; secret?: string; exp?: number; alg?: string } = {}) {
  return new SignJWT({ email: "eleve@example.com" })
    .setProtectedHeader({ alg: opts.alg ?? "HS256" })
    .setSubject(opts.sub ?? "42")
    .setIssuedAt()
    .setExpirationTime(opts.exp ?? inDays(14))
    .sign(enc(opts.secret ?? SECRET));
}

function forged(sub = "7") {
  // Ce qu'un élève peut fabriquer sans connaître le secret.
  return new UnsecuredJWT({ email: "victime@example.com" })
    .setSubject(sub)
    .setExpirationTime(inDays(14))
    .encode();
}

/** Faux auth-api : n'accepte que les tokens signés avec SECRET. */
function fakeAuthApi(mode: "strict" | "auth_disabled" = "strict") {
  const calls: string[] = [];
  const impl = (async (_url: string | URL | Request, init?: RequestInit) => {
    const auth = new Headers(init?.headers).get("authorization") ?? "";
    const tok = auth.replace(/^Bearer\s+/i, "");
    calls.push(tok);
    if (mode === "auth_disabled") {
      return new Response(JSON.stringify({ authenticated: false, auth_disabled: true }), { status: 200 });
    }
    const { jwtVerify } = await import("jose");
    try {
      await jwtVerify(tok, enc(SECRET), { algorithms: ["HS256"] });
      return new Response(JSON.stringify({ authenticated: true, user: {} }), { status: 200 });
    } catch {
      return new Response(JSON.stringify({ detail: "Non authentifié." }), { status: 401 });
    }
  }) as typeof fetch;
  return { impl, calls };
}

beforeEach(() => {
  __clearSessionCacheForTests();
  delete process.env.AUTH_JWT_SECRET;
});

// ─── Avec AUTH_JWT_SECRET (vérification locale) ─────────────────────────────

test("secret local : un token signé par auth-api est accepté", async () => {
  process.env.AUTH_JWT_SECRET = SECRET;
  const s = await verifySessionToken(await token());
  assert.equal(s?.user_id, 42);
  assert.equal(s?.email, "eleve@example.com");
});

test("secret local : un token non signé (alg none) est refusé", async () => {
  process.env.AUTH_JWT_SECRET = SECRET;
  assert.equal(await verifySessionToken(forged()), null);
});

test("secret local : un token signé avec un autre secret est refusé", async () => {
  process.env.AUTH_JWT_SECRET = SECRET;
  assert.equal(await verifySessionToken(await token({ secret: "un-autre-secret-0123456789" })), null);
});

test("secret local : un token expiré est refusé", async () => {
  process.env.AUTH_JWT_SECRET = SECRET;
  assert.equal(await verifySessionToken(await token({ exp: inDays(-1) })), null);
});

test("secret local : un autre algorithme (HS512) est refusé", async () => {
  process.env.AUTH_JWT_SECRET = SECRET;
  assert.equal(await verifySessionToken(await token({ alg: "HS512" })), null);
});

test("secret local : un sub non numérique est refusé", async () => {
  process.env.AUTH_JWT_SECRET = SECRET;
  assert.equal(await verifySessionToken(await token({ sub: "abc" })), null);
  assert.equal(await verifySessionToken(await token({ sub: "0" })), null);
});

test("secret local : n'appelle jamais auth-api", async () => {
  process.env.AUTH_JWT_SECRET = SECRET;
  const api = fakeAuthApi();
  await verifySessionToken(await token(), { fetchImpl: api.impl });
  await verifySessionToken(forged(), { fetchImpl: api.impl });
  assert.equal(api.calls.length, 0);
});

test("token vide ou illisible : null, sans lever", async () => {
  process.env.AUTH_JWT_SECRET = SECRET;
  assert.equal(await verifySessionToken(""), null);
  assert.equal(await verifySessionToken(null), null);
  assert.equal(await verifySessionToken("pas.un.jwt"), null);
});

// ─── Sans secret : validation par auth-api ──────────────────────────────────

test("auth-api : un token valide est accepté puis mis en cache", async () => {
  const api = fakeAuthApi();
  const tok = await token();
  assert.equal((await verifySessionToken(tok, { fetchImpl: api.impl }))?.user_id, 42);
  assert.equal((await verifySessionToken(tok, { fetchImpl: api.impl }))?.user_id, 42);
  assert.equal(api.calls.length, 1);
});

test("auth-api : un cookie forgé est refusé (et pas mis en cache)", async () => {
  const api = fakeAuthApi();
  const tok = forged();
  assert.equal(await verifySessionToken(tok, { fetchImpl: api.impl }), null);
  assert.equal(await verifySessionToken(tok, { fetchImpl: api.impl }), null);
  assert.equal(api.calls.length, 2);
});

test("auth-api : 200 {authenticated:false} (AUTH_REQUIRED=false) n'est PAS une preuve", async () => {
  const api = fakeAuthApi("auth_disabled");
  assert.equal(await verifySessionToken(forged(), { fetchImpl: api.impl }), null);
});

test("auth-api : token expiré refusé sans appel réseau", async () => {
  const api = fakeAuthApi();
  assert.equal(await verifySessionToken(await token({ exp: inDays(-1) }), { fetchImpl: api.impl }), null);
  assert.equal(api.calls.length, 0);
});

test("auth-api injoignable : refus (on ne laisse pas passer)", async () => {
  const down = (async () => {
    throw new Error("ECONNREFUSED");
  }) as typeof fetch;
  assert.equal(await verifySessionToken(await token(), { fetchImpl: down }), null);
});
