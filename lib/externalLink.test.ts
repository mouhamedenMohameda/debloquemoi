// Tests de `externalLink.ts`.
//
//   bun run lib/externalLink.test.ts     (ou: npm test)

import { estLienExterne } from "./externalLink";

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

if (failures.length) {
  console.error(failures.join("\n"));
  process.exit(1);
}
console.log(`externalLink : ${passed} tests OK`);
