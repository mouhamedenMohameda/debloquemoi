#!/usr/bin/env node
/**
 * Crée le compte de démonstration pour l'équipe de revue d'Apple (ou de Google).
 *
 * Il se connecte avec TON compte admin, crée un élève avec des crédits, puis
 * remplace son mot de passe temporaire pour que l'écran « changer le mot de
 * passe » n'apparaisse pas aux testeurs.
 *
 * Usage (Node 18 ou plus) :
 *   ADMIN_LOGIN='ton-email-admin' ADMIN_PASSWORD='…' \
 *   DEMO_PHONE='4XXXXXXX' DEMO_PASSWORD='un-mot-de-passe-solide' \
 *   node scripts/create-review-account.mjs
 *
 * Options : DEMO_CREDITS (défaut 50), DEMO_SERIE (C ou D, défaut C),
 *           AUTH_API_URL (défaut https://api.radar-mr.com).
 * Le numéro doit être un numéro qui n'a pas encore de compte.
 */
const base = (process.env.AUTH_API_URL || "https://api.radar-mr.com").replace(/\/$/, "");
const need = ["ADMIN_LOGIN", "ADMIN_PASSWORD", "DEMO_PHONE", "DEMO_PASSWORD"];
const missing = need.filter((k) => !process.env[k]);
if (missing.length) {
  console.error(`Variables manquantes : ${missing.join(", ")}`);
  process.exit(1);
}
if (process.env.DEMO_PASSWORD.length < 8) {
  console.error("DEMO_PASSWORD doit faire au moins 8 caractères.");
  process.exit(1);
}

async function call(method, path, body, token) {
  const res = await fetch(`${base}${path}`, {
    method,
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  const text = await res.text();
  let data;
  try {
    data = text ? JSON.parse(text) : {};
  } catch {
    data = { detail: text };
  }
  if (!res.ok) {
    const detail = typeof data.detail === "string" ? data.detail : JSON.stringify(data.detail ?? data);
    throw new Error(`${method} ${path} → ${res.status} : ${detail}`);
  }
  return data;
}

const admin = await call("POST", "/api/auth/login", {
  email: process.env.ADMIN_LOGIN,
  password: process.env.ADMIN_PASSWORD,
});

const created = await call(
  "POST",
  "/api/admin/users",
  {
    whatsapp: process.env.DEMO_PHONE,
    bac_filiere: process.env.DEMO_SERIE || "C",
    credits: Number(process.env.DEMO_CREDITS || 50),
  },
  admin.access_token,
);

const demo = await call("POST", "/api/auth/login", { email: created.login, password: created.temp_password });
await call(
  "POST",
  "/api/auth/change-password",
  { current_password: created.temp_password, new_password: process.env.DEMO_PASSWORD },
  demo.access_token,
);

console.log("Compte de démonstration prêt :");
console.log(`  Numéro   : ${created.login}`);
console.log("  Mot de passe : celui de DEMO_PASSWORD");
console.log(`  Crédits  : ${created.dm_credits}`);
console.log("À coller dans App Store Connect › Informations pour la vérification de l'app.");
