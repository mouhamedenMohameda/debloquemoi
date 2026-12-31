/** bun run lib/filigrane.test.ts */
import { avecFiligrane, PLACES } from "./filigrane";

let echecs = 0;
function ok(cond: unknown, nom: string) {
  if (cond) console.log(`✓ ${nom}`);
  else {
    echecs++;
    console.error(`✗ ${nom}`);
  }
}

ok(avecFiligrane("/annales"), "annales : filigrane");
ok(avecFiligrane("/pdf"), "PDF : filigrane");
ok(avecFiligrane("/home"), "accueil (réponses de l'IA) : filigrane");
ok(avecFiligrane("/entrainement"), "entraînement : filigrane");
ok(!avecFiligrane("/library"), "onglet Cours : captures bloquées, pas de filigrane");
ok(!avecFiligrane("/video/v0123456789ab"), "vidéo : captures bloquées, pas de filigrane");
ok(!avecFiligrane("/login") && !avecFiligrane("/register"), "avant la connexion : pas de filigrane");
ok(!avecFiligrane("/") && !avecFiligrane(null), "écran de démarrage : pas de filigrane");
ok(PLACES.every((p) => p.x >= 0 && p.x <= 0.7 && p.y >= 0 && p.y <= 0.9), "places dans l'écran");

if (echecs) process.exit(1);
