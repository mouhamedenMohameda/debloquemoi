/** bun run lib/videoAcces.test.ts */
import { acces, aEffacer, ABO_VIDE, apresVerification, lireEtatAbo, rappelFin, vu, VERIF_MAX_MS } from "./videoAcces";

let echecs = 0;
function ok(cond: unknown, nom: string) {
  if (cond) console.log(`✓ ${nom}`);
  else {
    echecs++;
    console.error(`✗ ${nom}`);
  }
}

const J = 24 * 3600 * 1000;
const t0 = Date.parse("2027-01-10T12:00:00Z");
const fin = new Date(t0 + 20 * J).toISOString();

ok(acces(true, ABO_VIDE, t0) === "ok", "vidéo d'essai : toujours ouverte");
ok(acces(false, ABO_VIDE, t0) === "abonnement", "payante sans abonnement : fermée");

const e = apresVerification(ABO_VIDE, fin, t0);
ok(acces(false, e, t0 + J) === "ok", "abonné vérifié hier : ouverte");
ok(acces(false, e, t0 + VERIF_MAX_MS + J) === "verifier", "pas vérifié depuis 8 jours : vérification demandée");
ok(acces(false, apresVerification(e, fin, t0 + 15 * J), t0 + 16 * J) === "ok", "revérifié : rouverte sans téléchargement");
ok(acces(false, e, t0 + 21 * J) === "abonnement", "après la fin : fermée");

const vuTard = vu(e, t0 + 3 * J);
ok(acces(false, vuTard, t0 + J) === "verifier", "heure reculée de 2 jours : vérification demandée");
ok(acces(false, vuTard, t0 + 3 * J - 30 * 60 * 1000) === "ok", "heure reculée de 30 min (fuseau) : tolérée");

ok(!aEffacer(e, t0 + 30 * J), "10 jours après la fin : gardées");
ok(aEffacer(e, t0 + 36 * J), "16 jours après la fin : effacées");
ok(aEffacer(apresVerification(ABO_VIDE, null, t0), t0), "jamais abonné (serveur l'a dit) : payantes effacées");
ok(!aEffacer(ABO_VIDE, t0), "rien vérifié encore : rien effacé");

ok(rappelFin(e, t0) === null, "20 jours avant la fin : pas de rappel");
ok(rappelFin(e, t0 + 14 * J) === Date.parse(fin), "6 jours avant la fin : rappel");

ok(lireEtatAbo("{pas du json").jusqua === null && lireEtatAbo(JSON.stringify(e)).jusqua === Date.parse(fin), "lecture de l'état gardé");

if (echecs) process.exit(1);
