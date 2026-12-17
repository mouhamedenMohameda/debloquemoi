/**
 * Physique ou chimie d'après l'exercice (onglet mal choisi par l'élève).
 * Lancer : node --test src/lib/pc-matiere.test.ts   (Node ≥ 22.18)
 */
import { test } from "node:test";
import assert from "node:assert/strict";

type Mod = typeof import("./pc-matiere");
const { pcSubjectFromText, pcSubjectFor, CHAPITRE_CHIMIE }: Mod = await import(new URL("./pc-matiere.ts", import.meta.url).href);

const CINETIQUE = `On étudie l'action d'une solution aqueuse de peroxodisulfate de potassium sur une solution d'iodure de potassium.
1. Écrire l'équation-bilan de la réaction étudiée. Les couples sont S2O8/SO4 et I2/I-.
2. On mélange V = 400 mL de la solution, de concentration molaire C = 1,5.10^-2 mol/L, avec V' = 500 mL. Déterminer C' pour que la réaction ait lieu dans les proportions stœchiométriques.
3.2.2. Déterminer la vitesse de la réaction à t = 15 min.`;

const ESTER = `L'acide butyrique CH3-CH2-CH2-COOH réagit avec le méthanol. 1.1 Donner le nom systématique de l'acide.
1.2 Écrire l'équation de l'estérification. 2.1 Écrire l'équation du dosage par la soude. 3.1 Calculer le pH ; pKa = 4,9.`;

const RAILS = `Deux rails parallèles reliés à un générateur. Une tige de masse m glisse ; champ magnétique B = 0,8 T.
1.1 Déterminer la nature du mouvement et l'intensité du courant. 1.2 Un ressort de raideur K = 40 N/m.
3. La tige impose à une corde une onde de célérité C = 10 m/s ; déterminer la longueur d'onde.`;

const RL = `Une bobine d'inductance L et de résistance r, un résistor R et un générateur de f.é.m E = 2,4 V. Trouver l'équation différentielle de l'intensité du courant. Impédance du dipôle RLC.`;

const QCM_MIXTE = `QCM : 1. vitesse de formation d'un produit. 2. impédance d'un circuit RC. 3. pH d'un acide faiblement ionisé. 4. effet photoélectrique. 5. interférences en lumière blanche.`;

test("un exercice de chimie est reconnu comme chimie", () => {
  assert.equal(pcSubjectFromText(CINETIQUE), "chimie");
  assert.equal(pcSubjectFromText(ESTER), "chimie");
});

test("un exercice de physique est reconnu comme physique", () => {
  assert.equal(pcSubjectFromText(RAILS), "physique");
  assert.equal(pcSubjectFromText(RL), "physique");
});

test("un QCM mêlant les deux, ou un texte trop court, ne décide rien", () => {
  assert.equal(pcSubjectFromText(QCM_MIXTE), null);
  assert.equal(pcSubjectFromText("Calculer x."), null);
});

test("la frontière de mot marche avec les lettres accentuées", () => {
  assert.equal(pcSubjectFromText("Le point d'équivalence du dosage, et l'équation-bilan."), "chimie");
});

test("onglet Physique + exercice de chimie → chimie", () => {
  assert.equal(pcSubjectFor("physique", CINETIQUE), "chimie");
  assert.equal(pcSubjectFor("chimie", RAILS), "physique");
  assert.equal(pcSubjectFor("physique", QCM_MIXTE), "physique");
});

test("un exercice reconnu dans les annales décide par son chapitre", () => {
  assert.equal(pcSubjectFor("physique", RAILS, { matiere_id: "pc", chapitre: "Cinétique chimique" }), "chimie");
  assert.equal(pcSubjectFor("chimie", ESTER, { matiere_id: "pc", chapitre: "Champ magnétique" }), "physique");
  assert.ok(CHAPITRE_CHIMIE.test("Équilibres chimiques et pH des solutions aqueuses"));
});

test("les maths ne sont jamais touchées", () => {
  assert.equal(pcSubjectFor("math", CINETIQUE), "math");
});
