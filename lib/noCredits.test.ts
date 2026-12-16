import { isNoCreditsError, noCreditsCopy } from "./noCredits";

let ok = 0;
function check(name: string, cond: boolean) {
  if (!cond) {
    console.error(`ÉCHEC : ${name}`);
    process.exit(1);
  }
  ok++;
}

check("code no_credits reconnu", isNoCreditsError({ status: 402, body: { code: "no_credits", error: "Plus de crédits. Recharge pour continuer." } }));
check("autre code ignoré", !isNoCreditsError({ status: 500, body: { code: "server" } }));
check("erreur sans corps ignorée", !isNoCreditsError(new Error("réseau")));
check("null ignoré", !isNoCreditsError(null));

// Aucun texte ne parle d'acheter, de payer ou de recharger (App Store 3.1.1).
const interdit = /recharg|achet|pay|prix|ouguiya|MRU|اشحن|شحن|شراء|ادفع|سعر/i;
for (const ar of [false, true]) {
  const c = noCreditsCopy(ar);
  for (const [k, v] of Object.entries(c)) check(`${ar ? "ar" : "fr"}.${k} rempli`, v.trim().length > 0);
  check(`${ar ? "ar" : "fr"} sans achat ni recharge`, !interdit.test(Object.values(c).join(" ")));
}

console.log(`noCredits : ${ok} tests OK`);
