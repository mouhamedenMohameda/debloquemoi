/**
 * Numéro WhatsApp : même règle que le serveur (auth-api, phone_norm.py) ; copie de src/lib/phone.ts du site.
 *
 * Forme canonique, celle enregistrée en base : « +222 » et les 8 chiffres
 * mauritaniens (ex. +22241234567). Saisies acceptées : 41234567, +222 41 23 45 67,
 * 0022241234567, 222-41-23-45-67, (+222) 41234567, +222 0 41234567, chiffres
 * arabes (٤١٢٣٤٥٦٧), espaces, tirets, points, marques invisibles.
 *
 * Côté client on s'en sert pour vérifier et afficher le numéro. La connexion
 * envoie la saisie telle quelle : le serveur retrouve aussi les comptes
 * enregistrés sous une ancienne forme.
 */

const MR_CODE = "222";
const MR_LOCAL_LEN = 8;

/** Chiffres de la saisie en ASCII (٠-٩ et ۰-۹ convertis). */
export function phoneDigits(s: string): string {
  let out = "";
  for (const ch of s) {
    const c = ch.codePointAt(0)!;
    if (c >= 0x30 && c <= 0x39) out += ch;
    else if (c >= 0x660 && c <= 0x669) out += String(c - 0x660);
    else if (c >= 0x6f0 && c <= 0x6f9) out += String(c - 0x6f0);
    else if (c >= 0xff10 && c <= 0xff19) out += String(c - 0xff10);
  }
  return out;
}

function hasPlus(s: string): boolean {
  for (const ch of s) {
    if (ch === "+" || ch === "＋") return true;
    if (phoneDigits(ch)) return false;
  }
  return false;
}

/** Forme canonique (+222XXXXXXXX pour la Mauritanie) ou null si la saisie n'est pas un numéro valide. */
export function normalizeWhatsapp(raw: string): string | null {
  const s = (raw ?? "").trim();
  if (!s) return null;
  let digits = phoneDigits(s);
  if (!digits) return null;

  let international = hasPlus(s);
  if (!international && digits.startsWith("00")) {
    digits = digits.slice(2);
    international = true;
  }

  if (international) {
    if (digits.startsWith(MR_CODE)) {
      let local = digits.slice(MR_CODE.length);
      if (local.length === MR_LOCAL_LEN + 1 && local.startsWith("0")) local = local.slice(1);
      if (local.length === MR_LOCAL_LEN) return `+${MR_CODE}${local}`;
    }
  } else {
    if (digits.length === MR_LOCAL_LEN && !digits.startsWith("0")) return `+${MR_CODE}${digits}`;
    if (digits.length === MR_LOCAL_LEN + 1 && digits.startsWith("0")) return `+${MR_CODE}${digits.slice(1)}`;
    if (digits.length === MR_CODE.length + MR_LOCAL_LEN && digits.startsWith(MR_CODE)) return `+${digits}`;
    if (digits.length >= 8 && digits.length <= 12 && !digits.startsWith(MR_CODE)) {
      digits = MR_CODE + digits.replace(/^0+/, "");
    }
  }

  if (digits.length < 10 || digits.length > 15) return null;
  return `+${digits}`;
}

/** « +22241234567 » → « +222 41 23 45 67 » (les autres numéros restent tels quels). */
export function formatWhatsapp(canonical: string): string {
  const m = /^\+222(\d{2})(\d{2})(\d{2})(\d{2})$/.exec(canonical);
  return m ? `+222 ${m[1]} ${m[2]} ${m[3]} ${m[4]}` : canonical;
}
