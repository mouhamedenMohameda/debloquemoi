// Tests de l'affichage des vidéos : frise des étapes, sauts de ±10 s,
// plein écran couché, série d'un chapitre (où reprendre, la suivante).
//
//   bun run lib/videoUi.test.ts     (ou: npm test)
import {
  aReprendre,
  avance,
  avanceSerie,
  cadreCouche,
  chrono,
  dureeCourte,
  ecoule,
  etatDe,
  frise,
  lireRotation,
  lireSuivi,
  margesCouche,
  nombreVues,
  numero,
  placeDansSerie,
  positionA,
  remplissage,
  sauter,
  serie,
  toucherSegment,
  visibles,
  type Suivi,
} from "./videoUi";

let ok = 0;
const ko: string[] = [];
const same = (n: string, a: unknown, b: unknown) => (JSON.stringify(a) === JSON.stringify(b) ? ok++ : ko.push(`${n} : attendu ${JSON.stringify(b)}, obtenu ${JSON.stringify(a)}`));

// Frise : 3 étapes de 10, 30 et 60 s.
const D = [10, 30, 60];
same("frise", frise(D), [
  { debut: 0, part: 0.1 },
  { debut: 0.1, part: 0.3 },
  { debut: 0.4, part: 0.6 },
]);
same("frise sans durée", frise([0, 0]).map((s) => s.part), [0.5, 0.5]);
same("écoulé", ecoule(D, 1, 5), 15);
same("écoulé borné à l'étape", ecoule(D, 1, 99), 40);
same("avance", avance(D, 2, 30), 0.7);
same("avance vide", avance([], 0, 0), 0);
same("position début", positionA(D, 0), { etape: 0, t: 0 });
same("position milieu", positionA(D, 25), { etape: 1, t: 15 });
same("position frontière", positionA(D, 10), { etape: 1, t: 0 });
same("position au-delà : fin de la dernière", positionA(D, 500), { etape: 2, t: 59.75 });
same("position négative", positionA(D, -4), { etape: 0, t: 0 });
same("+10 s dans l'étape", sauter(D, 1, 5, 10), { etape: 1, t: 15 });
same("+10 s passe à l'étape suivante", sauter(D, 0, 5, 10), { etape: 1, t: 5 });
same("-10 s revient à l'étape d'avant", sauter(D, 2, 3, -10), { etape: 1, t: 23 });
same("-10 s au début reste au début", sauter(D, 0, 4, -10), { etape: 0, t: 0 });
same("toucher la moitié du segment", toucherSegment(D, 2, 50, 100), { etape: 2, t: 30 });
same("toucher au bout : juste avant la fin", toucherSegment(D, 0, 120, 100), { etape: 0, t: 9.75 });
same("remplissage", [0, 1, 2].map((k) => remplissage(D, k, 1, 15)), [1, 0.5, 0]);
same("chrono", [chrono(5), chrono(65), chrono(3725)], ["0:05", "1:05", "1:02:05"]);
same("durée courte", [dureeCourte(42), dureeCourte(372), dureeCourte(3840), dureeCourte(372, true)], ["42 s", "6 min", "1 h 04", "6 د"]);
same("numéro", [numero(3), numero(12)], ["03", "12"]);

// Plein écran couché sur un iPhone 390 × 844.
same("rotation lue", [lireRotation("-90"), lireRotation(null), lireRotation("90")], [-90, 90, 90]);
same("cadre couché", cadreCouche(390, 844, 90), { position: "absolute", width: 844, height: 390, left: -227, top: 227, transform: [{ rotate: "90deg" }] });
const insets = { top: 59, bottom: 34, left: 0, right: 0 };
same("marges 90 : encoche à gauche", margesCouche(insets, 90), { gauche: 59, droite: 34, haut: 12, bas: 12 });
same("marges -90 : encoche à droite", margesCouche(insets, -90), { gauche: 34, droite: 59, haut: 12, bas: 12 });

// Suivi et série.
same("suivi lu", lireSuivi({ etape: 2, t: 4, avance: 1.4, vue: true }), { etape: 2, t: 4, avance: 1, vue: true });
same("ancien suivi (sans avance)", lireSuivi({ etape: 4, t: 12.5 }), { etape: 4, t: 12.5 });
same("suivi douteux", lireSuivi({ etape: "2" }), null);
same("états", [etatDe(null), etatDe({ etape: 0, t: 1 }), etatDe({ etape: 0, t: 20 }), etatDe({ etape: 2, t: 0 }), etatDe({ etape: 0, t: 0, vue: true })], [
  "nouvelle",
  "nouvelle",
  "commencee",
  "commencee",
  "vue",
]);

const V = (id: string, ordre: number, chapitre: "complexes" | "suites" = "complexes") => ({ id, chapitre, ordre, titre: id, duree: 60 });
const liste = [V("c", 3), V("a", 1), V("s", 1, "suites"), V("b", 2), V("d", 4)];
same("série dans l'ordre", serie(liste, "complexes").map((v) => v.id), ["a", "b", "c", "d"]);
const s = serie(liste, "complexes");
const suivis: Record<string, Suivi> = {};
same("rien de vu : la première", aReprendre(s, suivis)?.video.id, "a");
suivis.a = { etape: 0, t: 0, avance: 1, vue: true };
same("a vue : la suivante", [aReprendre(s, suivis)?.video.id, aReprendre(s, suivis)?.etat], ["b", "nouvelle"]);
suivis.c = { etape: 1, t: 30, avance: 0.4 };
same("c commencée : on la reprend", [aReprendre(s, suivis)?.video.id, aReprendre(s, suivis)?.etat], ["c", "commencee"]);
suivis.c = { etape: 0, t: 0, avance: 1, vue: true };
same("après c vue : d, pas b", aReprendre(s, suivis)?.video.id, "d");
suivis.b = suivis.d = { etape: 0, t: 0, avance: 1, vue: true };
same("tout vu : on revoit la première", [aReprendre(s, suivis)?.video.id, aReprendre(s, suivis)?.etat], ["a", "vue"]);
same("vues", nombreVues(s, suivis), 4);
same("série vide", aReprendre([], {}), null);
same("avance de série : tout vu", avanceSerie(s, suivis), 1);
same("avance de série : une vidéo à 10 % sur 4 de même durée", avanceSerie(s, { a: { etape: 0, t: 40, avance: 0.1 } }), 0.025);
same("avance de série : rien", avanceSerie(s, {}), 0);
same("place et suivante", placeDansSerie(liste, "b"), { rang: 2, total: 4, suivante: V("c", 3) });
same("dernière : pas de suivante", placeDansSerie(liste, "d")?.suivante, null);
same("inconnue", placeDansSerie(liste, "z"), null);

const long = Array.from({ length: 12 }, (_, k) => ({ id: `v${k}` }));
same("série courte : tout", visibles(long.slice(0, 6), 5, false).length, 6);
same("série longue : 5", visibles(long, 5, false).map((v) => v.id), ["v0", "v1", "v2", "v3", "v4"]);
same("la vidéo à reprendre reste visible", visibles(long, 5, false, "v9").map((v) => v.id), ["v0", "v1", "v2", "v3", "v9"]);
same("tout sur demande", visibles(long, 5, true).length, 12);

if (ko.length) {
  console.error(`videoUi : ${ko.length} échec(s)\n${ko.join("\n")}`);
  process.exit(1);
}
console.log(`videoUi : ${ok} tests OK`);
