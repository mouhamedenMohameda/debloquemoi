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

// ─── Matière automatique ───────────────────────────────────────────────────
const { subjectFromText, autoSubjectFor }: Mod = await import(new URL("./pc-matiere.ts", import.meta.url).href);

const FONCTION = `Soit f la fonction définie sur ]0 ; +∞[ par f(x) = x - 1 + ln(x)/x. 1. Calculer \\lim_{x \\to 0} f(x) et interpréter. 2. Dresser le tableau de variations de f. 3. Montrer que la droite y = x - 1 est une asymptote à la courbe représentative de f.`;
const SUITE = `On considère la suite (u_n) définie par u_0 = 1 et u_{n+1} = 2u_n + 3. 1. Montrer par récurrence que u_n > 0. 2. On pose v_n = u_n + 3 ; montrer que (v_n) est une suite géométrique.`;
const COMPLEXES = `Dans le plan complexe, on considère les points A, B d'affixes z_A = 1 + i et z_B = 2. Écrire z_A sous forme trigonométrique. Déterminer la similitude directe qui transforme A en B.`;

test("sans matière choisie : maths, physique ou chimie d'après le texte", () => {
  assert.equal(subjectFromText(FONCTION), "math");
  assert.equal(subjectFromText(SUITE), "math");
  assert.equal(subjectFromText(COMPLEXES), "math");
  assert.equal(subjectFromText(CINETIQUE), "chimie");
  assert.equal(subjectFromText(ESTER), "chimie");
  assert.equal(subjectFromText(RAILS), "physique");
  assert.equal(subjectFromText(RL), "physique");
  assert.equal(subjectFromText("Calculer x."), null);
});

test("sans matière choisie : l'exercice reconnu décide, sinon les maths par défaut", () => {
  assert.equal(autoSubjectFor(CINETIQUE, { matiere_id: "math", chapitre: "Suites" }), "math");
  assert.equal(autoSubjectFor(FONCTION, { matiere_id: "pc", chapitre: "Cinétique chimique" }), "chimie");
  assert.equal(autoSubjectFor(FONCTION, { matiere_id: "pc", chapitre: "Ondes mécaniques" }), "physique");
  assert.equal(autoSubjectFor(RAILS), "physique");
  assert.equal(autoSubjectFor("Calculer x."), "math");
});

// ─── SVT (textes du bac D 2019, session normale) ───────────────────────────
const GENETIQUE = `L'arbre généalogique ci-contre est celui d'une famille dont certains membres sont atteints d'une maladie héréditaire. 1-Discutez le mode de transmission de cette maladie : Hypothèse 1 : L'allèle de la maladie est dominant, porté par X. 3-b-Donnez les génotypes des individus 1, 2 et 6.`;
const NEURO = `On porte sur une fibre des stimulations d'intensités croissantes. On excite au point E et on place des électrodes réceptrices en A et B. Intensité (mA) : 1 2 3 4 5 8 ; ddp (mV) : 5 10 15 100 100 100. 4-Déduisez deux propriétés de la fibre nerveuse. 5-Représentez le tracé obtenu en B suite à une stimulation d'intensité 6mA, sachant que la vitesse de l'influx nerveux est de 60 m/s.`;
const IMMUNO = `La piqûre par une guêpe entraine une augmentation de l'histamine dans le sang, à l'origine d'un choc anaphylactique. 4-Cette réaction anaphylactique est-elle une réponse au premier ou au second contact ? 5-Donnez le nom de ce type d'antigène.`;
const REPRO = `Les figures 1, 2 et 3 illustrent des étapes d'un phénomène qui se déroule dans les voies génitales d'une femelle de mammifères. 4-Des ovules de souris sont fécondés in vitro. a-Décrivez l'état de l'utérus de la femelle porteuse au moment de l'implantation.`;

test("SVT reconnue d'après le texte, sans prendre la physique ni les maths", () => {
  assert.equal(subjectFromText(GENETIQUE), "svt");
  assert.equal(subjectFromText(NEURO), "svt");
  assert.equal(subjectFromText(IMMUNO), "svt");
  assert.equal(subjectFromText(REPRO), "svt");
  for (const t of [FONCTION, SUITE, COMPLEXES, CINETIQUE, ESTER, RAILS, RL]) assert.notEqual(subjectFromText(t), "svt");
  assert.equal(autoSubjectFor("Calculer x.", { matiere_id: "svt" }), "svt");
  assert.equal(autoSubjectFor(GENETIQUE), "svt");
});
