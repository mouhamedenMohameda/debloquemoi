// Tests de `bacBlanc.ts` (copie de src/lib/bac-blanc.ts du site) : la date du
// jour sous Hermes et la fusion de la progression entre le site et l'appli.
//
//   bun run lib/bacBlanc.test.ts     (ou: npm test)

import {
  etatInitial,
  fusionnerEtats,
  jourDe,
  nettoyerEtats,
  NIVEAUX,
  parMatiere,
  poidsEtat,
  repondre,
  seanceDuJour,
  type ChapitreBanque,
} from "./bacBlanc";

let passed = 0;
const failures: string[] = [];

function test(name: string, fn: () => void): void {
  try {
    fn();
    passed++;
    console.log("  ✓ " + name);
  } catch (e) {
    failures.push(name + " — " + (e as Error).message);
    console.log("  ✗ " + name + "\n      " + (e as Error).message);
  }
}
function eq(a: unknown, b: unknown): void {
  const x = JSON.stringify(a);
  const y = JSON.stringify(b);
  if (x !== y) throw new Error(`attendu ${y}, obtenu ${x}`);
}

function banque(): ChapitreBanque {
  const qcm: ChapitreBanque["qcm"] = [];
  for (const niveau of NIVEAUX) {
    for (let i = 1; i <= 4; i++) {
      qcm.push({
        id: `n${niveau}-${i}`,
        niveau,
        type: "cours",
        enonce: `Question ${niveau}.${i}`,
        choix: [{ texte: "bon", juste: true }, { texte: "faux", erreur: "e1" }, { texte: "autre" }],
        explication: "Parce que.",
      } as unknown as ChapitreBanque["qcm"][number]);
    }
  }
  return {
    id: "test",
    nom: "Test",
    series: "C/D",
    filieres: ["C", "D"],
    niveaux: Object.fromEntries(NIVEAUX.map((n) => [n, { titre: `Niveau ${n}` }])) as ChapitreBanque["niveaux"],
    erreurs: [{ id: "e1", nom: "Erreur", conseil: "Relis." }],
    qcm,
    exercices: [],
  } as unknown as ChapitreBanque;
}

test("parMatiere : maths puis physique-chimie, chapitres sans matière rangés en maths", () => {
  const chs: { id: string; matiere?: string }[] = [{ id: "cinetique", matiere: "pc" }, { id: "complexes" }, { id: "suites", matiere: "maths" }];
  eq(
    parMatiere(chs).map((g) => [g.nom, g.chapitres.map((c) => c.id)]),
    [["Maths", ["complexes", "suites"]], ["Physique-chimie", ["cinetique"]]],
  );
  eq(parMatiere<{ id: string; matiere?: string }>([{ id: "complexes" }]).length, 1);
});

test("jourDe : date de Nouakchott au format AAAA-MM-JJ", () => {
  eq(jourDe(new Date("2026-12-15T23:30:00Z")), "2026-12-15");
  eq(jourDe(new Date("2026-01-02T00:10:00Z")), "2026-01-02");
});

test("fusion : le travail de l'appli et celui du site se gardent", () => {
  const ch = banque();
  const jour = "2026-12-15";
  let local = seanceDuJour(etatInitial("test"), ch, jour).etat;
  const q = local.seances[0].qcmIds[0];
  local = repondre(local, ch, jour, q, "bon").etat;
  const serveur = { autre: etatInitial("autre") };
  const fusion = fusionnerEtats(serveur, { test: local });
  eq(Object.keys(fusion).sort(), ["autre", "test"]);
  eq(fusion.test.seances[0].reponses.length, 1);
  // Un état vide de l'appareil n'écrase pas le travail du compte.
  eq(fusionnerEtats(fusion, { test: etatInitial("test") }).test.seances[0].reponses.length, 1);
  if (poidsEtat(local) <= 0) throw new Error("poids nul");
});

test("nettoyerEtats : rejette ce qui n'est pas une progression", () => {
  eq(nettoyerEtats(null), {});
  eq(Object.keys(nettoyerEtats({ test: etatInitial("test"), faux: { niveau: 9 } })), ["test"]);
});

console.log(`\n${passed} passés, ${failures.length} échoués`);
if (failures.length) {
  console.error(failures.join("\n"));
  throw new Error("tests en échec");
}
