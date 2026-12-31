/** bun run lib/inviteCore.test.ts */
import { creditsAnnonces, doitInviter, lireCompteur, lireFiliere, texteInvitation } from "./inviteCore";

let echecs = 0;
function ok(cond: unknown, nom: string) {
  if (cond) console.log(`✓ ${nom}`);
  else {
    echecs++;
    console.error(`✗ ${nom}`);
  }
}

ok(!doitInviter(1) && !doitInviter(2), "pas d'invitation avant 3 exercices");
ok(doitInviter(3), "invitation au 3e exercice");
ok(!doitInviter(4) && !doitInviter(9), "pas d'invitation entre deux paliers");
ok(doitInviter(10) && !doitInviter(11), "seconde invitation au 10e, puis plus");

ok(lireCompteur(null) === 0 && lireCompteur("x") === 0 && lireCompteur("-2") === 0, "compteur illisible : 0");
ok(lireCompteur("4") === 4, "compteur relu");

ok(lireFiliere("C") === "C" && lireFiliere("D") === "D" && lireFiliere("c") === null && lireFiliere(null) === null, "série gardée");

ok(creditsAnnonces({ enabled: true, credits: 3 }) === 3, "crédits annoncés");
ok(creditsAnnonces({ enabled: false, credits: 3 }) === null, "inscription fermée : rien d'annoncé");
ok(creditsAnnonces({ enabled: true }) === null, "serveur ancien : rien d'annoncé");
ok(creditsAnnonces({ enabled: true, credits: 0 }) === null && creditsAnnonces(null) === null, "zéro ou réponse vide : rien");

const p = texteInvitation("progression", 3, false);
ok(p.texte === "Crée ton compte pour garder ta progression et recevoir 3 questions IA gratuites.", "texte après 3 exercices");
ok(texteInvitation("progression", null, false).texte === "Crée ton compte pour garder ta progression.", "sans crédits : pas de promesse");
ok(/3 questions offertes/.test(texteInvitation("ia", 3, false).texte), "IA : crédits annoncés");
ok(!/questions/.test(texteInvitation("ia", null, false).texte), "IA sans crédits : pas de chiffre");
ok(texteInvitation("progression", 3, true).texte.includes("3"), "arabe : crédits annoncés");

if (echecs) process.exit(1);
