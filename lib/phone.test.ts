// bun run lib/phone.test.ts — mêmes cas que src/lib/phone.test.ts (site) et test_phone_norm.py (auth-api).
import { formatWhatsapp, normalizeWhatsapp } from "./phone";

let ok = 0;
function check(name: string, cond: boolean) {
  if (!cond) {
    console.error(`ÉCHEC : ${name}`);
    process.exit(1);
  }
  ok++;
}

const CANON = "+22241234567";
for (const raw of [
  "41234567", "41 23 45 67", "41-23-45-67", "41.23.45.67", "+22241234567", "+222 41 23 45 67",
  "+222-41-23-45-67", "+ 222 41234567", "(+222) 41234567", "+222 0 41234567", "22241234567",
  "222 41 23 45 67", "0022241234567", "00 222 41 23 45 67", "041234567", "٤١٢٣٤٥٦٧",
  "+٢٢٢ ٤١ ٢٣ ٤٥ ٦٧", "۰۰۲۲۲۴۱۲۳۴۵۶۷", "＋222 41234567", "\u202a+222 41 23 45 67\u202c", "  41234567  ",
]) {
  check(`« ${raw} » → ${CANON}`, normalizeWhatsapp(raw) === CANON);
}
check("local en 222", normalizeWhatsapp("22234567") === "+22222234567");
check("+222 puis local en 222", normalizeWhatsapp("+222 22234567") === "+22222234567");
check("00222 puis local en 222", normalizeWhatsapp("0022222234567") === "+22222234567");
check("étranger", normalizeWhatsapp("+33 6 56 69 69 74") === "+33656696974");
check("étranger en 00", normalizeWhatsapp("0033656696974") === "+33656696974");
for (const raw of ["", "   ", "abc", "+222", "123", "+222 4123", "+1234567890123456"]) {
  check(`« ${raw} » invalide`, normalizeWhatsapp(raw) === null);
}
check("affichage", formatWhatsapp("+22241234567") === "+222 41 23 45 67");

console.log(`phone : ${ok} OK`);
