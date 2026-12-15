import { test } from "node:test";
import assert from "node:assert/strict";

type Mod = typeof import("./bac-blanc");
const b: Mod = await import(new URL("./bac-blanc.ts", import.meta.url).href);
type Banque = import("./bac-blanc").ChapitreBanque;

// Petite banque de test : 4 QCM par niveau, le choix "bon" est juste.
function banque(): Banque {
  const qcm: Banque["qcm"] = [];
  for (const niveau of b.NIVEAUX) {
    for (let i = 1; i <= 4; i++) {
      qcm.push({
        id: `q${niveau}-${i}`,
        niveau,
        enonce: `Question ${niveau}-${i}`,
        choix: [
          { texte: "bon", juste: true },
          { texte: "faux1", erreur: "E1" },
          { texte: "faux2", erreur: "E2" },
          { texte: "faux3", erreur: "E1" },
        ],
        explication: "",
        relu: i <= 3,
      });
    }
  }
  const exercices: Banque["exercices"] = [1, 2, 3, 4, 5].map((i) => ({
    id: `ex${i}`,
    titre: `Exercice ${i}`,
    difficulte: (((i - 1) % 3) + 1) as 1 | 2 | 3,
    enonce: "",
    corrige: "",
    bareme: [
      { question: "1", critere: "a", points: 1 },
      { question: "2", critere: "b", points: 1 },
    ],
    relu: false,
  }));
  const niveaux = Object.fromEntries(b.NIVEAUX.map((n) => [n, { titre: `T${n}`, description: "" }])) as Banque["niveaux"];
  return {
    id: "test",
    nom: "Chapitre test",
    series: "C",
    niveaux,
    erreurs: [
      { id: "E1", nom: "Erreur un", conseil: "Conseil un." },
      { id: "E2", nom: "Erreur deux", conseil: "Conseil deux." },
    ],
    qcm,
    exercices,
  };
}

/** Joue la séance du jour : `justes` bonnes réponses sur les 3 QCM du niveau, rappels réussis. */
function jouer(etat: ReturnType<Mod["etatInitial"]>, ch: Banque, jour: string, justes: number) {
  let e = b.seanceDuJour(etat, ch, jour).etat;
  const s = e.seances.find((x) => x.jour === jour)!;
  let passage: ReturnType<Mod["repondre"]>["passage"];
  for (const id of s.rappelIds) e = b.repondre(e, ch, jour, id, "bon").etat;
  s.qcmIds.forEach((id, i) => {
    const r = b.repondre(e, ch, jour, id, i < justes ? "bon" : "faux1");
    e = r.etat;
    passage = r.passage ?? passage;
  });
  return { etat: e, seance: e.seances.find((x) => x.jour === jour)!, passage };
}

test("bêta coupée par défaut", () => {
  assert.equal(b.betaMode({}), "off");
  assert.equal(b.hasBetaAccess({ userId: 1, isAdmin: true }, {}), false);
});

test("mode admin : admins et comptes listés seulement", () => {
  const e = { BAC_BLANC_BETA: "admin", BAC_BLANC_USERS: "7, 12 ,x" };
  assert.equal(b.hasBetaAccess({ userId: 1, isAdmin: true }, e), true);
  assert.equal(b.hasBetaAccess({ userId: 12, isAdmin: false }, e), true);
  assert.equal(b.hasBetaAccess({ userId: 3, isAdmin: false }, e), false);
  assert.equal(b.hasBetaAccess({ userId: 3, isAdmin: false }, { BAC_BLANC_BETA: "on" }), true);
});

test("mode ouvert à tous : seuls les QCM relus sont montrés", () => {
  const ch = banque();
  assert.equal(b.banqueVisible(ch, false).qcm.length, 20);
  const v = b.banqueVisible(ch, true);
  assert.equal(v.qcm.length, 15);
  assert.ok(v.qcm.every((q) => q.relu));
  assert.equal(v.exercices.length, 0);
});

test("jours : ajout, écart et fuseau de Nouakchott", () => {
  assert.equal(b.ajouterJours("2026-12-30", 2), "2027-01-01");
  assert.equal(b.ecartJours("2026-12-15", "2026-12-22"), 7);
  assert.equal(b.jourDe(new Date("2026-12-15T23:30:00Z")), "2026-12-15");
});

test("tirage : 3 QCM du niveau, stable dans la journée", () => {
  const ch = banque();
  const { etat, seance } = b.seanceDuJour(b.etatInitial("test"), ch, "2026-12-15");
  assert.equal(seance.qcmIds.length, 3);
  assert.ok(seance.qcmIds.every((id) => id.startsWith("q1-")));
  assert.equal(new Set(seance.qcmIds).size, 3);
  const encore = b.seanceDuJour(etat, ch, "2026-12-15");
  assert.deepEqual(encore.seance.qcmIds, seance.qcmIds);
  assert.equal(encore.etat.seances.length, 1);
});

test("tirage : évite les questions de la séance précédente au même niveau", () => {
  const ch = banque();
  let e = jouer(b.etatInitial("test"), ch, "2026-12-15", 1).etat;
  const hier = e.seances[0].qcmIds;
  e = b.seanceDuJour(e, ch, "2026-12-16").etat;
  const aujourdhui = e.seances[1].qcmIds;
  const restant = ch.qcm.filter((q) => q.niveau === 1 && !hier.includes(q.id)).map((q) => q.id);
  assert.ok(restant.every((id) => aujourdhui.includes(id)), "la question pas encore vue doit sortir");
});

test("passage : 2 bonnes sur 3 deux séances de suite", () => {
  const ch = banque();
  let r = jouer(b.etatInitial("test"), ch, "2026-12-15", 2);
  assert.equal(r.etat.niveau, 1);
  assert.equal(r.etat.reussitesDeSuite, 1);
  assert.equal(r.passage, undefined);
  r = jouer(r.etat, ch, "2026-12-16", 3);
  assert.equal(r.passage, 2);
  assert.equal(r.etat.niveau, 2);
  assert.equal(r.etat.reussitesDeSuite, 0);
  assert.deepEqual(r.etat.passages, [{ niveau: 2, jour: "2026-12-16" }]);
});

test("passage : une séance ratée remet le compteur à zéro", () => {
  const ch = banque();
  let r = jouer(b.etatInitial("test"), ch, "2026-12-15", 2);
  r = jouer(r.etat, ch, "2026-12-16", 1);
  assert.equal(r.etat.reussitesDeSuite, 0);
  r = jouer(r.etat, ch, "2026-12-17", 2);
  assert.equal(r.etat.niveau, 1);
});

test("passage : un jour sauté ne remet pas le compteur à zéro", () => {
  const ch = banque();
  let r = jouer(b.etatInitial("test"), ch, "2026-12-15", 3);
  r = jouer(r.etat, ch, "2026-12-18", 3);
  assert.equal(r.etat.niveau, 2);
});

test("niveau 5 validé : chapitre maîtrisé, on reste en entretien", () => {
  const ch = banque();
  let e = b.etatInitial("test");
  let jour = "2026-12-01";
  let dernier: ReturnType<typeof jouer>["passage"];
  for (let i = 0; i < 10; i++) {
    const r = jouer(e, ch, jour, 3);
    e = r.etat;
    dernier = r.passage ?? dernier;
    jour = b.ajouterJours(jour, 1);
  }
  assert.equal(e.niveau, 5);
  assert.equal(e.niveau5Valide, true);
  assert.equal(dernier, "valide");
  assert.equal(b.scoreMaitrise(e), 100);
});

test("rappels : une question ratée revient à J+2 puis à J+7", () => {
  const ch = banque();
  let e = b.seanceDuJour(b.etatInitial("test"), ch, "2026-12-15").etat;
  const ratee = e.seances[0].qcmIds[0];
  const r = b.repondre(e, ch, "2026-12-15", ratee, "faux2");
  assert.equal(r.reponse.juste, false);
  assert.equal(r.reponse.erreur, "E2");
  e = r.etat;
  assert.deepEqual(
    e.rappels.filter((x) => x.qcmId === ratee).map((x) => x.du),
    ["2026-12-17", "2026-12-22"],
  );
  // J+1 : pas encore dû.
  e = b.seanceDuJour(e, ch, "2026-12-16").etat;
  assert.ok(!e.seances[1].rappelIds.includes(ratee));
  // J+2 : la question revient en rappel (sauf si elle est retirée au tirage du jour).
  e = b.seanceDuJour(e, ch, "2026-12-17").etat;
  const s = e.seances[2];
  assert.ok(s.rappelIds.includes(ratee) || s.qcmIds.includes(ratee));
  if (s.rappelIds.includes(ratee)) {
    e = b.repondre(e, ch, "2026-12-17", ratee, "bon").etat;
    assert.deepEqual(
      e.rappels.filter((x) => x.qcmId === ratee).map((x) => x.du),
      ["2026-12-22"],
    );
  }
});

test("rappels : ne comptent pas pour le passage de niveau", () => {
  const ch = banque();
  let e = b.seanceDuJour(b.etatInitial("test"), ch, "2026-12-15").etat;
  for (const id of e.seances[0].qcmIds) e = b.repondre(e, ch, "2026-12-15", id, "faux1").etat;
  e = b.seanceDuJour(e, ch, "2026-12-17").etat;
  const s = e.seances[1];
  for (const id of s.rappelIds) e = b.repondre(e, ch, "2026-12-17", id, "bon").etat;
  assert.equal(e.seances[1].terminee, false);
  for (const id of s.qcmIds) e = b.repondre(e, ch, "2026-12-17", id, "bon").etat;
  assert.equal(e.seances[1].terminee, true);
  assert.equal(e.reussitesDeSuite, 1);
});

test("exercices sur papier : 3 tous les 2 jours, jamais faits d'abord", () => {
  const ch = banque();
  let e = b.etatInitial("test");
  assert.equal(b.ecritsDus(e, "2026-12-15"), true);
  let r = b.serieEcriteDuJour(e, ch, "2026-12-15");
  assert.equal(r.serie?.exerciceIds.length, 3);
  e = r.etat;
  assert.equal(b.ecritsDus(e, "2026-12-15"), false);
  assert.equal(b.ecritsDus(e, "2026-12-16"), false);
  assert.equal(b.serieEcriteDuJour(e, ch, "2026-12-16").serie, null);
  assert.equal(b.ecritsDus(e, "2026-12-17"), true);
  r = b.serieEcriteDuJour(e, ch, "2026-12-17");
  const premiers = e.ecrits[0].exerciceIds;
  const nouveaux = r.serie!.exerciceIds.filter((id) => !premiers.includes(id));
  assert.equal(nouveaux.length, 2, "les 2 exercices jamais faits passent d'abord");
});

test("note sur 20 de l'autocorrection, arrondie au demi-point", () => {
  const ch = banque();
  let e = b.serieEcriteDuJour(b.etatInitial("test"), ch, "2026-12-15").etat;
  const [a, c, d] = e.ecrits[0].exerciceIds;
  const points = { [a]: [1, 1], [c]: [1, 0], [d]: [0.5, 9] };
  assert.equal(b.noteSur20(ch, e.ecrits[0], points), 15); // 4,5 / 6 → 15
  e = b.enregistrerAutocorrection(e, ch, "2026-12-15", points);
  assert.equal(e.ecrits[0].note, 15);
  assert.equal(b.totalBareme(ch.exercices[0]), 2);
});

test("score de maîtrise : 70 % QCM, 30 % papier", () => {
  const ch = banque();
  let r = jouer(b.etatInitial("test"), ch, "2026-12-15", 3);
  r = jouer(r.etat, ch, "2026-12-16", 3); // niveau 2, rien encore au niveau 2
  assert.equal(b.scoreMaitrise(r.etat), 20);
  let e = b.serieEcriteDuJour(r.etat, ch, "2026-12-16").etat;
  const ids = e.ecrits[0].exerciceIds;
  e = b.enregistrerAutocorrection(e, ch, "2026-12-16", Object.fromEntries(ids.map((id) => [id, [1, 1]])));
  assert.equal(b.scoreMaitrise(e), Math.round(0.7 * 20 + 0.3 * 100));
});

test("résumé de la semaine pour un parent", () => {
  const ch = banque();
  let r = jouer(b.etatInitial("test"), ch, "2026-12-15", 1);
  r = jouer(r.etat, ch, "2026-12-16", 2);
  r = jouer(r.etat, ch, "2026-12-17", 3);
  const res = b.resumeSemaine(r.etat, ch, "2026-12-21");
  assert.equal(res.du, "2026-12-15");
  assert.equal(res.joursTravailles, 3);
  assert.equal(res.questions >= 9, true);
  assert.equal(res.niveauDebut, 1);
  assert.equal(res.niveauFin, 2);
  assert.equal(res.erreurs[0]?.erreur.id, "E1");
  const texte = b.texteResumeParent(res, ch, "Aïcha");
  assert.match(texte, /Aïcha s'est entraîné\(e\) 3 jours sur 7/);
  assert.match(texte, /Progression : du niveau 1 \(T1\) au niveau 2 \(T2\)/);
  assert.match(texte, /Erreur un \(\d+ fois\)/);
  const vide = b.texteResumeParent(b.resumeSemaine(b.etatInitial("test"), ch, "2026-12-21"), ch);
  assert.match(vide, /ne s'est pas entraîné/);
});
