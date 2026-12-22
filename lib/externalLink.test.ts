// Tests de `externalLink.ts`.
//
//   bun run lib/externalLink.test.ts     (ou: npm test)

import { estLienExterne, idRappel } from "./externalLink";
import { RAPPELS, rappelParId } from "./rappels";

const BASE = "https://bac.radar-mr.com";
let passed = 0;
const failures: string[] = [];

function check(name: string, got: boolean, want: boolean): void {
  if (got === want) passed++;
  else failures.push(`${name} : attendu ${want}, obtenu ${got}`);
}

check("page de la correction", estLienExterne(BASE, BASE), false);
check("page avec / final", estLienExterne(`${BASE}/`, BASE), false);
check("ancre dans la page", estLienExterne(`${BASE}/#x`, BASE), false);
check("about:blank", estLienExterne("about:blank", BASE), false);
check("data:", estLienExterne("data:text/html,x", BASE), false);
check("rappel", estLienExterne(`${BASE}/rappels/N33`, BASE), true);
check("autre site", estLienExterne("https://maurimath.net/x.pdf", BASE), true);

function same(name: string, got: unknown, want: unknown): void {
  if (got === want) passed++;
  else failures.push(`${name} : attendu ${String(want)}, obtenu ${String(got)}`);
}

same("rappel du site", idRappel(`${BASE}/rappels/N33`, BASE), "N33");
same("rappel relatif", idRappel("/rappels/n06", BASE), "N06");
same("rappel avec / final", idRappel(`${BASE}/rappels/N06/`, BASE), "N06");
same("liste des rappels", idRappel(`${BASE}/rappels`, BASE), null);
same("rappel d'un autre site", idRappel("https://exemple.com/rappels/N33", BASE), null);
same("autre page du site", idRappel(`${BASE}/cours/N33`, BASE), null);
same("adresse invalide", idRappel("::", "pas une adresse"), null);
same("rappel avec ancre", idRappel(`${BASE}/rappels/N33#x`, BASE), "N33");
same("site imité", idRappel("https://bac.radar-mr.com.exemple.com/rappels/N33", BASE), null);
same("lien //autre site", idRappel("//exemple.com/rappels/N33", BASE), null);
same("30 fiches dans l'appli", RAPPELS.length, 30);
same("fiche N06 trouvée", rappelParId("n06")?.titre, "Équation du second degré et discriminant");
same("chaque fiche a son contenu", RAPPELS.every((r) => r.contenu.includes("**À retenir**")), true);

if (failures.length) {
  console.error(failures.join("\n"));
  process.exit(1);
}
console.log(`externalLink : ${passed} tests OK`);
