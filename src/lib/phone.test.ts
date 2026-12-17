// node --test src/lib/phone.test.ts  (Node >= 22.18)
// Mêmes cas que test_phone_norm.py (auth-api) : le site et le serveur doivent donner la même forme.
import { test } from "node:test";
import assert from "node:assert/strict";

type Mod = typeof import("./phone");
const m: Mod = await import(new URL("./phone.ts", import.meta.url).href);

const CANON = "+22241234567";

test("toutes les formes d'un numéro mauritanien donnent +222XXXXXXXX", () => {
  for (const raw of [
    "41234567",
    "41 23 45 67",
    "41-23-45-67",
    "41.23.45.67",
    "+22241234567",
    "+222 41 23 45 67",
    "+222-41-23-45-67",
    "+ 222 41234567",
    "(+222) 41234567",
    "+222 0 41234567",
    "22241234567",
    "222 41 23 45 67",
    "0022241234567",
    "00 222 41 23 45 67",
    "041234567",
    "٤١٢٣٤٥٦٧",
    "+٢٢٢ ٤١ ٢٣ ٤٥ ٦٧",
    "۰۰۲۲۲۴۱۲۳۴۵۶۷",
    "＋222 41234567",
    "\u202a+222 41 23 45 67\u202c",
    "  41234567  ",
  ]) {
    assert.equal(m.normalizeWhatsapp(raw), CANON, raw);
  }
});

test("numéro local qui commence par 222", () => {
  assert.equal(m.normalizeWhatsapp("22234567"), "+22222234567");
  assert.equal(m.normalizeWhatsapp("+222 22234567"), "+22222234567");
  assert.equal(m.normalizeWhatsapp("22222234567"), "+22222234567");
  assert.equal(m.normalizeWhatsapp("0022222234567"), "+22222234567");
});

test("numéros étrangers", () => {
  assert.equal(m.normalizeWhatsapp("+33 6 56 69 69 74"), "+33656696974");
  assert.equal(m.normalizeWhatsapp("0033656696974"), "+33656696974");
  assert.equal(m.normalizeWhatsapp("+221 77 123 45 67"), "+221771234567");
});

test("saisies invalides", () => {
  for (const raw of ["", "   ", "abc", "+222", "123", "+222 4123", "+1234567890123456"]) {
    assert.equal(m.normalizeWhatsapp(raw), null, raw);
  }
});

test("affichage", () => {
  assert.equal(m.formatWhatsapp("+22241234567"), "+222 41 23 45 67");
  assert.equal(m.formatWhatsapp("+33656696974"), "+33656696974");
});
