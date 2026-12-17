import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, readdir, readFile, rm } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import katex from "katex";

// Banque modifiable depuis l'admin : contrôles avant enregistrement et
// stockage en fichiers JSON (avec recopie des chapitres de départ).
type Banque = import("./bac-blanc").ChapitreBanque;
type Qcm = import("./bac-blanc").Qcm;
const V = await import(new URL("./bac-blanc-validation.ts", import.meta.url).href);
const S = await import(new URL("./bac-blanc-store.ts", import.meta.url).href);
const { KATEX_MACROS } = await import(new URL("./latex-sanitize.ts", import.meta.url).href);
const { ARITHMETIQUE }: { ARITHMETIQUE: Banque } = await import(
  new URL("../data/bac-blanc/arithmetique.ts", import.meta.url).href
);
const { COMPLEXES }: { COMPLEXES: Banque } = await import(
  new URL("../data/bac-blanc/complexes.ts", import.meta.url).href
);

const formule = (tex: string, bloc: boolean) => {
  try {
    katex.renderToString(tex, { displayMode: bloc, throwOnError: true, strict: false, macros: { ...KATEX_MACROS } });
    return null;
  } catch (e) {
    return (e as Error).message;
  }
};

const ch = { erreurs: [{ id: "CALCUL", nom: "Erreur de calcul", conseil: "Refaire le calcul." }] };
const bonQcm = (): Qcm => ({
  id: "suites-1-abc",
  niveau: 1,
  enonce: "Combien vaut $1 + 1$ ?",
  choix: [
    { texte: "$2$", juste: true },
    { texte: "$3$", erreur: "CALCUL" },
    { texte: "$4$", erreur: "CALCUL" },
    { texte: "$5$", erreur: "CALCUL" },
  ],
  explication: "On ajoute : $1 + 1 = 2$.",
  relu: false,
});

test("les chapitres de départ passent tous les contrôles de l'admin", async () => {
  const { chargerChapitresDeDepart } = await import(new URL("./bac-blanc-depart.test-util.ts", import.meta.url).href);
  for (const c of (await chargerChapitresDeDepart()) as Banque[]) assert.deepEqual(V.problemesChapitre(c, formule), [], c.id);
});

test("un QCM correct passe, un QCM mal rempli est refusé avec des messages clairs", () => {
  assert.deepEqual(V.problemesQcm(bonQcm(), ch, formule), []);
  const q = bonQcm();
  q.choix[1] = { texte: "$2$", juste: true };
  q.choix[2] = { texte: "$\\frac{1}{$", erreur: "INCONNUE" };
  const pbs: string[] = V.problemesQcm(q, ch, formule);
  assert.ok(pbs.includes("Il faut une seule bonne réponse."));
  assert.ok(pbs.includes("Deux réponses proposées sont identiques."));
  assert.ok(pbs.some((p) => p.startsWith("Réponse 3 : choisir l'erreur")));
  assert.ok(pbs.some((p) => p.includes("ne s'affiche pas")));
});

test("exercice : barème et corrigé obligatoires", () => {
  const e = { id: "suites-ex-1", titre: "T", difficulte: 1, enonce: "Calculer $u_1$.", corrige: "", bareme: [{ question: "1", critere: "", points: 0 }], relu: false };
  const pbs: string[] = V.problemesExercice(e, formule);
  assert.ok(pbs.includes("Le corrigé est vide."));
  assert.ok(pbs.includes("Barème ligne 1 : critère vide."));
  assert.ok(pbs.includes("Barème ligne 1 : les points doivent être positifs."));
});

test("identifiants : nom → id sûr, sans doublon", () => {
  assert.equal(V.versId("Suites numériques"), "suites-numeriques");
  assert.equal(V.versId("Intégrales & primitives", true), "INTEGRALES-PRIMITIVES");
  assert.equal(V.idLibre("suites", ["suites", "suites-2"]), "suites-3");
  assert.equal(V.ID_VALIDE.test("../etc"), false);
  assert.equal(V.seriesDe(["D", "C"]), "C et D");
});

test("manquesPourJouer : 3 questions par niveau, relues si demandé", () => {
  assert.deepEqual(V.manquesPourJouer(COMPLEXES), []);
  assert.equal(V.manquesPourJouer(COMPLEXES, true).length, 5);
});

test("stockage : chapitres de départ tant que rien n'est enregistré, puis recopie et modifications", async () => {
  const dossier = await mkdtemp(path.join(os.tmpdir(), "bac-blanc-"));
  try {
    const depart = [ARITHMETIQUE, COMPLEXES];
    const vide = await S.lireBanque(depart, path.join(dossier, "absent"));
    assert.equal(vide.source, "depart");
    assert.deepEqual(vide.chapitres.map((c: { id: string }) => c.id), ["arithmetique", "complexes"]);
    assert.ok(vide.chapitres.every((c: { publie: boolean }) => c.publie));

    const nouveau = { ...structuredClone(COMPLEXES), id: "suites", nom: "Suites", qcm: [], exercices: [], publie: false, ordre: 3 };
    await S.enregistrerChapitre(nouveau, depart, dossier);
    const apres = await S.lireBanque(depart, dossier);
    assert.equal(apres.source, "fichiers");
    assert.deepEqual(apres.chapitres.map((c: { id: string }) => c.id), ["arithmetique", "complexes", "suites"]);
    assert.equal(apres.chapitres.find((c: { id: string }) => c.id === "complexes").qcm.length, COMPLEXES.qcm.length);

    // Une modification d'un chapitre de départ est gardée, il n'est pas recopié par-dessus.
    const modifie = { ...apres.chapitres[1], nom: "Complexes (modifié)" };
    await S.enregistrerChapitre(modifie, depart, dossier);
    assert.equal((await S.lireBanque(depart, dossier)).chapitres[1].nom, "Complexes (modifié)");

    // Supprimer met le fichier à la corbeille, et les chapitres de départ ne reviennent pas.
    await S.supprimerChapitre("arithmetique", depart, dossier);
    const fin = await S.lireBanque(depart, dossier);
    assert.deepEqual(fin.chapitres.map((c: { id: string }) => c.id), ["complexes", "suites"]);
    assert.equal((await readdir(path.join(dossier, "corbeille"))).length, 1);
    assert.ok(JSON.parse(await readFile(path.join(dossier, "suites.json"), "utf8")).publie === false);

    await assert.rejects(S.enregistrerChapitre({ ...nouveau, id: "../x" }, depart, dossier));

    // Un chapitre de départ livré avec une mise à jour de l'app apparaît, publié, à la fin ;
    // pas un chapitre de départ supprimé depuis l'admin.
    const pc = { ...structuredClone(COMPLEXES), id: "cinetique", nom: "Cinétique chimique", matiere: "pc" as const };
    const maj = await S.lireBanque([...depart, pc], dossier);
    assert.deepEqual(maj.chapitres.map((c: { id: string }) => c.id), ["complexes", "suites", "cinetique"]);
    assert.equal(maj.chapitres[2].publie, true);
    assert.equal(maj.chapitres[2].matiere, "pc");
  } finally {
    await rm(dossier, { recursive: true, force: true });
  }
});

test("progression sur le compte : lecture vide, écriture, refus d'un compte invalide", async () => {
  const P = await import(new URL("./bac-blanc-progres.ts", import.meta.url).href);
  const dossier = await mkdtemp(path.join(os.tmpdir(), "bac-blanc-progres-"));
  try {
    assert.deepEqual(await P.lireProgres(42, dossier), { etats: {}, chapitre: null });
    const etats = { complexes: { chapitre: "complexes", niveau: 2, reussitesDeSuite: 0, niveau5Valide: false, seances: [], rappels: [], ecrits: [], passages: [] } };
    await P.ecrireProgres(42, { etats, chapitre: "complexes" }, dossier);
    assert.deepEqual(await P.lireProgres(42, dossier), { etats, chapitre: "complexes" });
    assert.deepEqual((await readdir(dossier)).sort(), ["42.json"]);
    await assert.rejects(P.ecrireProgres(0, { etats: {}, chapitre: null }, dossier));
  } finally {
    await rm(dossier, { recursive: true, force: true });
  }
});
