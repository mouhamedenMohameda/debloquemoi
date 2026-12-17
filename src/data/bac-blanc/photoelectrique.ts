/**
 * Banque « bac blanc quotidien » : Effet photoélectrique et niveaux
 * d'énergie de l'atome (physique-chimie, bac C et D).
 *
 * Banque DE DÉPART (voir complexes.ts). Niveau 4 : annales de bac D ;
 * niveau 5 : annales de bac C. Réponses recalculées par
 * scripts/qcm_checks/photoelectrique.py.
 */
import type { ChapitreBanque, ExerciceEcrit, Niveau, Qcm } from "../../lib/bac-blanc";

const r = String.raw;

function q(id: string, niveau: Niveau, enonce: string, juste: string, faux: [string, string][], explication: string, source?: string): Qcm {
  return {
    id,
    niveau,
    enonce,
    choix: [{ texte: juste, juste: true }, ...faux.map(([texte, erreur]) => ({ texte, erreur }))],
    explication,
    ...(source ? { source } : {}),
    relu: false,
  };
}

const K = r`On donne $h = 6{,}62 \times 10^{-34}\ \text{J·s}$, $c = 3 \times 10^8\ \text{m/s}$, $e = 1{,}6 \times 10^{-19}\ \text{C}$, $m_e = 9{,}1 \times 10^{-31}\ \text{kg}$.`;
const CS = r`Une cellule au césium est éclairée par une radiation de $410\ \text{nm}$ ; le courant s'annule pour $U_{AC} = -1{,}15\ \text{V}$. ${K}`;
const H = r`Les niveaux de l'atome d'hydrogène valent $E_n = -\dfrac{13{,}6}{n^2}\ \text{eV}$. ${K}`;

const exercices: ExerciceEcrit[] = [
  {
    id: "pho-ecrit-01",
    titre: "Deux radiations, deux métaux",
    source: "bac-d-2023-sc-pc-ex4",
    difficulte: 1,
    enonce: r`On éclaire séparément la cathode d'une cellule avec deux radiations, $\lambda_1 = 0{,}49\ \mu\text{m}$ et $\lambda_2 = 0{,}4\ \mu\text{m}$. La cathode peut être en potassium ($W_{01} = 2{,}26\ \text{eV}$) ou en strontium ($W_{02} = 2{,}06\ \text{eV}$). ${K}

**1.** Calculer en joule l'énergie des photons de chaque radiation et le travail d'extraction de chaque métal.

**2.** Vrai ou faux, en justifiant :

**2.1.** Les deux radiations extraient des électrons du potassium.

**2.2.** Avec le strontium, le potentiel d'arrêt est plus grand en valeur absolue avec $\lambda_1$ qu'avec $\lambda_2$.

**3.** Calculer la vitesse d'émission des électrons du strontium éclairé par $\lambda_1$.

**4.** Quelle tension $U_{AC}$ faut-il appliquer pour qu'ils arrivent à l'anode à $1500\ \text{km/s}$ ?`,
    corrige: r`**1.** $W_1 = \dfrac{hc}{\lambda_1} \approx 4{,}05 \times 10^{-19}\ \text{J}$ ; $W_2 \approx 4{,}97 \times 10^{-19}\ \text{J}$. $W_{01} \approx 3{,}62 \times 10^{-19}\ \text{J}$ ; $W_{02} \approx 3{,}30 \times 10^{-19}\ \text{J}$.

**2.1.** Vrai : $W_1$ et $W_2$ dépassent $W_{01}$.

**2.2.** Faux : $e|U_0| = W - W_{02}$ est plus grand avec $\lambda_2$, dont les photons ont plus d'énergie.

**3.** $\dfrac12mV_C^2 = W_1 - W_{02}$, d'où $V_C = \sqrt{\dfrac{2 \times 0{,}75 \times 10^{-19}}{9{,}1 \times 10^{-31}}} \approx 4{,}1 \times 10^5\ \text{m/s}$.

**4.** Théorème de l'énergie cinétique : $\dfrac12mV_A^2 - \dfrac12mV_C^2 = eU_{AC}$, d'où $U_{AC} = \dfrac{m}{2e}(V_A^2 - V_C^2) \approx 5{,}9\ \text{V}$.`,
    bareme: [
      { question: "1", critere: "Quatre énergies en joule", points: 1.5 },
      { question: "2", critere: "Comparaisons justifiées", points: 1 },
      { question: "3", critere: "Relation d'Einstein, VC ≈ 4,1 × 10⁵ m/s", points: 0.75 },
      { question: "4", critere: "Théorème de l'énergie cinétique, U ≈ 5,9 V", points: 0.75 },
    ],
    relu: false,
  },
  {
    id: "pho-ecrit-02",
    titre: "Identifier le métal d'une cathode",
    source: "bac-d-2026-sc-pc-ex5",
    difficulte: 2,
    enonce: r`La cathode d'une cellule est en césium ($W_0 = 1{,}9\ \text{eV}$), en sodium ($2{,}4\ \text{eV}$) ou en zinc ($3{,}3\ \text{eV}$). On l'éclaire avec une radiation de $0{,}48\ \mu\text{m}$ et un courant passe. ${K}

**1.** Calculer en eV l'énergie $W$ d'un photon. Le métal peut-il être du zinc ?

**2.** Les électrons sortent avec une vitesse maximale de $5 \times 10^5\ \text{m/s}$. Exprimer $W_0$ en fonction de $W$, $V_C$ et $m$, le calculer et identifier le métal.

**3.** Comment appelle-t-on l'intensité $I_S$ qui ne change plus au-delà d'une certaine tension ? La calculer si le rendement quantique vaut $\rho = 10^{-2}$ et la puissance reçue $P = 10^{-3}\ \text{W}$.`,
    corrige: r`**1.** $W = \dfrac{hc}{\lambda} \approx 4{,}14 \times 10^{-19}\ \text{J} \approx 2{,}59\ \text{eV}$, inférieure à $3{,}3\ \text{eV}$ : le zinc n'émettrait pas, ce n'est pas du zinc.

**2.** $W = W_0 + \dfrac12mV_C^2$, donc $W_0 = W - \dfrac12mV_C^2$ ; $\dfrac12mV_C^2 \approx 1{,}14 \times 10^{-19}\ \text{J} \approx 0{,}71\ \text{eV}$ et $W_0 \approx 1{,}9\ \text{eV}$ : césium.

**3.** Courant de saturation. Photons reçus par seconde : $\dfrac PW \approx 2{,}4 \times 10^{15}$ ; électrons émis : $\rho\dfrac PW \approx 2{,}4 \times 10^{13}$ ; $I_S \approx 2{,}4 \times 10^{13} \times 1{,}6 \times 10^{-19} \approx 3{,}9\ \mu\text{A}$.`,
    bareme: [
      { question: "1", critere: "W ≈ 2,59 eV, comparaison avec le zinc", points: 1.25 },
      { question: "2", critere: "Relation d'Einstein, W0 ≈ 1,9 eV, césium", points: 1.5 },
      { question: "3", critere: "Saturation, nombre d'électrons par seconde, IS ≈ 3,9 µA", points: 1.25 },
    ],
    relu: false,
  },
  {
    id: "pho-ecrit-03",
    titre: "Cellule au césium et atome d'hydrogène",
    source: "bac-c-2022-sc-pc-ex5",
    difficulte: 3,
    enonce: r`**1.** ${CS} Au palier de saturation, $I = 1{,}2\ \mu\text{A}$.

**1.1.** Définir le potentiel d'arrêt et donner sa valeur.

**1.2.** Calculer la vitesse d'émission des électrons.

**1.3.** Calculer l'énergie d'extraction $W_0$ du césium et sa fréquence seuil.

**1.4.** Avec $U_{AC} = 10\ \text{V}$, à quelle vitesse les électrons arrivent-ils sur l'anode ?

**2.** Les niveaux de l'atome d'hydrogène valent $E_n = -\dfrac{13{,}6}{n^2}\ \text{eV}$.

**2.1.** Calculer $E_1$ à $E_4$ et nommer les états.

**2.2.** Calculer l'énergie d'un photon qui fait passer l'atome de $n = 1$ à $n = 3$, puis sa longueur d'onde.`,
    corrige: r`**1.1.** C'est la tension $U_{AC}$ (négative) qui annule le courant : même les électrons les plus rapides n'atteignent plus l'anode. $U_0 = -1{,}15\ \text{V}$.

**1.2.** $0 - \dfrac12mV_C^2 = eU_0$, d'où $V_C = \sqrt{\dfrac{2 \times 1{,}6 \times 10^{-19} \times 1{,}15}{9{,}1 \times 10^{-31}}} \approx 6{,}4 \times 10^5\ \text{m/s}$.

**1.3.** $W_0 = \dfrac{hc}{\lambda} - e|U_0| \approx 4{,}84 \times 10^{-19} - 1{,}84 \times 10^{-19} = 3{,}0 \times 10^{-19}\ \text{J}$ ; $\nu_0 = \dfrac{W_0}{h} \approx 4{,}5 \times 10^{14}\ \text{Hz}$.

**1.4.** $\dfrac12mV_A^2 - \dfrac12mV_C^2 = eU_{AC}$, d'où $V_A = \sqrt{\dfrac{2eU_{AC}}{m} + V_C^2} \approx 2{,}0 \times 10^6\ \text{m/s}$.

**2.1.** $E_1 = -13{,}6\ \text{eV}$ (fondamental), $E_2 = -3{,}4\ \text{eV}$, $E_3 \approx -1{,}51\ \text{eV}$, $E_4 = -0{,}85\ \text{eV}$ (excités), $E_\infty = 0$ (ionisé).

**2.2.** $E_3 - E_1 \approx 12{,}09\ \text{eV}$ et $\lambda = \dfrac{hc}{E} \approx 1{,}03 \times 10^{-7}\ \text{m}$ (ultraviolet).`,
    bareme: [
      { question: "1.1", critere: "Définition, U0 = −1,15 V", points: 0.75 },
      { question: "1.2", critere: "VC ≈ 6,4 × 10⁵ m/s", points: 0.5 },
      { question: "1.3", critere: "W0 ≈ 3,0 × 10⁻¹⁹ J, ν0 ≈ 4,5 × 10¹⁴ Hz", points: 1 },
      { question: "1.4", critere: "VA ≈ 2,0 × 10⁶ m/s", points: 0.5 },
      { question: "2.1", critere: "Quatre niveaux et noms des états", points: 1.25 },
      { question: "2.2", critere: "12,09 eV et λ ≈ 103 nm", points: 1 },
    ],
    relu: false,
  },
];

export const PHOTOELECTRIQUE: ChapitreBanque = {
  id: "photoelectrique",
  nom: "Effet photoélectrique et niveaux d'énergie",
  matiere: "pc",
  series: "C et D",
  filieres: ["C", "D"],
  niveaux: {
    1: { titre: "Cours", description: "Énergie d'un photon, relation d'Einstein, seuil, niveaux de l'hydrogène." },
    2: { titre: "Méthode", description: "Potentiel d'arrêt, énergie d'extraction, courant de saturation." },
    3: { titre: "Exemple corrigé", description: "Trouver l'étape fausse dans une correction." },
    4: { titre: "Type bac D", description: "Exercices de cellules photoélectriques et d'atome des annales de bac D." },
    5: { titre: "Type bac C", description: "Exercices de cellules photoélectriques et d'atome des annales de bac C." },
  },
  erreurs: [
    { id: "P-PHOTON", nom: "Énergie du photon fausse", conseil: r`$W = h\nu = \dfrac{hc}{\lambda}$, avec $\lambda$ en mètres.` },
    { id: "P-EV", nom: "Conversion eV ↔ J oubliée", conseil: r`$1\ \text{eV} = 1{,}6 \times 10^{-19}\ \text{J}$ : convertir avant de mélanger des énergies.` },
    { id: "P-EINSTEIN", nom: "Relation d'Einstein mal écrite", conseil: r`$\dfrac{hc}{\lambda} = W_0 + E_{c,max}$ : l'énergie du photon sert d'abord à extraire l'électron.` },
    { id: "P-SEUIL", nom: "Seuil mal utilisé", conseil: r`$\nu_0 = \dfrac{W_0}{h}$ et $\lambda_0 = \dfrac{hc}{W_0}$ : émission seulement si $\lambda < \lambda_0$.` },
    { id: "P-ARRET", nom: "Potentiel d'arrêt mal exploité", conseil: r`$E_{c,max} = \dfrac12mV_C^2 = e|U_0|$.` },
    { id: "P-SATURATION", nom: "Courant de saturation faux", conseil: r`$I_S = n_e e$ avec $n_e = \rho\dfrac{P}{W}$ électrons par seconde.` },
    { id: "P-NIVEAUX", nom: "Niveaux d'énergie mal utilisés", conseil: r`$E_n = -\dfrac{13{,}6}{n^2}\ \text{eV}$ ; un photon absorbé ou émis vaut l'ÉCART $E_p - E_n$ entre deux niveaux.` },
    { id: "P-TEC", nom: "Théorème de l'énergie cinétique mal appliqué", conseil: r`Entre cathode et anode : $\dfrac12mV_A^2 - \dfrac12mV_C^2 = eU_{AC}$ ; on ajoute des énergies, pas des vitesses.` },
    { id: "P-UNITE", nom: "Erreur d'unité", conseil: "Mettre nm et µm en mètres, km/s en m/s." },
    { id: "P-CALCUL", nom: "Erreur de calcul", conseil: "Refaire le calcul en vérifiant les puissances de 10 et le facteur 2." },
  ],
  qcm: [
    // ─── Niveau 1 : cours ────────────────────────────────────────────────
    q("pho-1-01", 1, r`Quelle est l'énergie d'un photon de longueur d'onde $0{,}48\ \mu\text{m}$ ? ${K}`, r`$\approx 2{,}59\ \text{eV}$`, [[r`$\approx 4{,}14 \times 10^{-19}\ \text{eV}$`, "P-EV"], [r`$\approx 0{,}39\ \text{eV}$`, "P-PHOTON"], [r`$\approx 2{,}59 \times 10^{-6}\ \text{eV}$`, "P-UNITE"]],
      r`$W = \dfrac{hc}{\lambda} = \dfrac{6{,}62 \times 10^{-34} \times 3 \times 10^8}{0{,}48 \times 10^{-6}} \approx 4{,}14 \times 10^{-19}\ \text{J}$, soit $\approx 2{,}59\ \text{eV}$.`, "bac-d-2026-sc-pc-ex5"),
    q("pho-1-02", 1, r`Qu'appelle-t-on effet photoélectrique ?`, r`L'émission d'électrons par un métal éclairé par une radiation de fréquence supérieure à son seuil`, [[r`L'émission de lumière par un métal parcouru par un courant`, "P-PHOTON"], [r`L'émission d'électrons par un métal éclairé, quelle que soit la radiation`, "P-SEUIL"], [r`L'absorption de photons par un métal, sans émission`, "P-SEUIL"]],
      r`Un photon extrait un électron seulement si son énergie $h\nu$ dépasse le travail d'extraction $W_0 = h\nu_0$ du métal.`, "bac-c-2024-sc-pc-ex6"),
    q("pho-1-03", 1, r`Quelle relation d'Einstein relie l'énergie d'un photon, le travail d'extraction et l'énergie cinétique maximale des électrons émis ?`, r`$h\nu = W_0 + E_{c,max}$`, [[r`$h\nu = W_0 - E_{c,max}$`, "P-EINSTEIN"], [r`$h\nu = E_{c,max}$`, "P-EINSTEIN"], [r`$W_0 = h\nu + E_{c,max}$`, "P-EINSTEIN"]],
      r`L'énergie du photon sert à extraire l'électron ($W_0$) ; le reste devient énergie cinétique.`),
    q("pho-1-04", 1, r`${H} Que vaut l'énergie du niveau $n = 3$ ?`, r`$\approx -1{,}51\ \text{eV}$`, [[r`$\approx -4{,}53\ \text{eV}$`, "P-NIVEAUX"], [r`$-40{,}8\ \text{eV}$`, "P-NIVEAUX"], [r`$\approx +1{,}51\ \text{eV}$`, "P-NIVEAUX"]],
      r`$E_3 = -\dfrac{13{,}6}{3^2} = -\dfrac{13{,}6}{9} \approx -1{,}51\ \text{eV}$ : $n$ au carré, et l'énergie reste négative.`, "bac-c-2022-sc-pc-ex5"),
    q("pho-1-05", 1, r`Le césium a un travail d'extraction de $1{,}9\ \text{eV}$. Que vaut sa longueur d'onde seuil ? ${K}`, r`$\approx 0{,}65\ \mu\text{m}$`, [[r`$\approx 1{,}0 \times 10^{-25}\ \text{m}$`, "P-EV"], [r`$\approx 4{,}6 \times 10^{14}\ \text{m}$`, "P-SEUIL"], [r`$\approx 1{,}5 \times 10^{6}\ \text{m}$`, "P-SEUIL"]],
      r`$\lambda_0 = \dfrac{hc}{W_0} = \dfrac{6{,}62 \times 10^{-34} \times 3 \times 10^8}{1{,}9 \times 1{,}6 \times 10^{-19}} \approx 6{,}5 \times 10^{-7}\ \text{m}$. $4{,}6 \times 10^{14}$ est la fréquence seuil, en Hz.`, "bac-d-2026-sc-pc-ex5"),

    // ─── Niveau 2 : méthode ─────────────────────────────────────────────
    q("pho-2-01", 2, `${CS} Que vaut la vitesse d'émission des électrons les plus rapides ?`, r`$\approx 6{,}4 \times 10^{5}\ \text{m/s}$`, [[r`$\approx 4{,}5 \times 10^{5}\ \text{m/s}$`, "P-ARRET"], [r`$\approx 4{,}0 \times 10^{11}\ \text{m/s}$`, "P-CALCUL"], [r`$\approx 1{,}6 \times 10^{15}\ \text{m/s}$`, "P-EV"]],
      r`$\dfrac12m_eV_C^2 = e|U_0|$, d'où $V_C = \sqrt{\dfrac{2 \times 1{,}6 \times 10^{-19} \times 1{,}15}{9{,}1 \times 10^{-31}}} \approx 6{,}4 \times 10^5\ \text{m/s}$.`, "bac-c-2022-sc-pc-ex5"),
    q("pho-2-02", 2, `${CS} Que vaut le travail d'extraction du césium ?`, r`$\approx 3{,}0 \times 10^{-19}\ \text{J}$`, [[r`$\approx 6{,}7 \times 10^{-19}\ \text{J}$`, "P-EINSTEIN"], [r`$\approx 4{,}8 \times 10^{-19}\ \text{J}$`, "P-EINSTEIN"], [r`$\approx 1{,}8 \times 10^{-19}\ \text{J}$`, "P-ARRET"]],
      r`$W_0 = \dfrac{hc}{\lambda} - e|U_0| \approx 4{,}84 \times 10^{-19} - 1{,}84 \times 10^{-19} = 3{,}0 \times 10^{-19}\ \text{J}$.`, "bac-c-2022-sc-pc-ex5"),
    q("pho-2-03", 2, r`Une cathode en potassium ($W_0 = 2{,}26\ \text{eV}$) est éclairée par $\lambda_1 = 0{,}49\ \mu\text{m}$ ou par $\lambda_2 = 0{,}4\ \mu\text{m}$. Laquelle extrait des électrons ? ${K}`, r`Les deux`, [[r`Seulement $\lambda_2$`, "P-SEUIL"], [r`Seulement $\lambda_1$`, "P-SEUIL"], [r`Aucune`, "P-EV"]],
      r`$\dfrac{hc}{\lambda_1} \approx 2{,}53\ \text{eV}$ et $\dfrac{hc}{\lambda_2} \approx 3{,}10\ \text{eV}$ dépassent toutes deux $2{,}26\ \text{eV}$.`, "bac-d-2023-sc-pc-ex4"),
    q("pho-2-04", 2, r`La courbe $U_0 = f\left(\dfrac1\lambda\right)$ est une droite décroissante qui coupe l'axe des ordonnées à $2{,}3\ \text{V}$ et l'axe des abscisses à $1{,}85 \times 10^6\ \text{m}^{-1}$. Que vaut la longueur d'onde seuil ?`, r`$\approx 0{,}54\ \mu\text{m}$`, [[r`$1{,}85\ \mu\text{m}$`, "P-SEUIL"], [r`$2{,}3\ \mu\text{m}$`, "P-SEUIL"], [r`$\approx 0{,}54\ \text{mm}$`, "P-UNITE"]],
      r`Au seuil, $U_0 = 0$ : $\dfrac{1}{\lambda_0} = 1{,}85 \times 10^6\ \text{m}^{-1}$, d'où $\lambda_0 \approx 5{,}4 \times 10^{-7}\ \text{m}$.`, "bac-c-2024-sc-pc-ex6"),
    q("pho-2-05", 2, r`Une cathode reçoit $10^{-3}\ \text{W}$ de photons de $4{,}14 \times 10^{-19}\ \text{J}$ chacun ; le rendement quantique vaut $10^{-2}$ ($e = 1{,}6 \times 10^{-19}\ \text{C}$). Que vaut le courant de saturation ?`, r`$\approx 3{,}9\ \mu\text{A}$`, [[r`$\approx 3{,}9 \times 10^{-4}\ \text{A}$`, "P-SATURATION"], [r`$\approx 3{,}9 \times 10^{-8}\ \text{A}$`, "P-CALCUL"], [r`$\approx 2{,}4 \times 10^{13}\ \text{A}$`, "P-SATURATION"]],
      r`Photons par seconde : $\dfrac{10^{-3}}{4{,}14 \times 10^{-19}} \approx 2{,}4 \times 10^{15}$ ; électrons : $\approx 2{,}4 \times 10^{13}$ ; $I_S = n_ee \approx 3{,}9 \times 10^{-6}\ \text{A}$.`, "bac-d-2026-sc-pc-ex5"),

    // ─── Niveau 3 : exemple corrigé ─────────────────────────────────────
    q("pho-3-01", 3, r`Une cathode en strontium ($W_0 = 2{,}06\ \text{eV}$) est éclairée par $0{,}49\ \mu\text{m}$ ou par $0{,}4\ \mu\text{m}$. Un élève affirme que $|U_0|$ est plus grand avec $0{,}49\ \mu\text{m}$. Que faut-il corriger ? ${K}`, r`$|U_0|$ est plus grand avec $0{,}4\ \mu\text{m}$ : environ $1{,}04\ \text{V}$ contre $0{,}47\ \text{V}$`, [[r`Rien : $|U_0|$ croît avec $\lambda$`, "P-PHOTON"], [r`$|U_0|$ est le même : il ne dépend que du métal`, "P-ARRET"], [r`Aucune des deux radiations n'extrait d'électrons`, "P-SEUIL"]],
      r`$e|U_0| = \dfrac{hc}{\lambda} - W_0$ : plus $\lambda$ est petite, plus le photon a d'énergie et plus $|U_0|$ est grand.`, "bac-d-2023-sc-pc-ex4"),
    q("pho-3-02", 3, `${H} Pour le photon qui fait passer l'atome de $n = 1$ à $n = 3$, un élève prend $E = |E_3| = 1{,}51\\ \\text{eV}$. Quelle est la bonne longueur d'onde ?`, r`$\approx 103\ \text{nm}$`, [[r`$\approx 822\ \text{nm}$`, "P-NIVEAUX"], [r`$\approx 91\ \text{nm}$`, "P-NIVEAUX"], [r`$\approx 1{,}6 \times 10^{-26}\ \text{m}$`, "P-EV"]],
      r`Le photon apporte l'écart $E_3 - E_1 \approx 12{,}09\ \text{eV}$ ; $\lambda = \dfrac{hc}{E} \approx 1{,}03 \times 10^{-7}\ \text{m}$.`, "bac-c-2022-sc-pc-ex5"),
    q("pho-3-03", 3, `${CS} Les électrons sortent à $V_C \\approx 6{,}36 \\times 10^5\\ \\text{m/s}$. Pour leur vitesse d'arrivée sur l'anode sous $U_{AC} = 10\\ \\text{V}$, un élève écrit $V_A = \\sqrt{\\dfrac{2eU_{AC}}{m_e}}$. Quelle est la bonne valeur ?`, r`$\approx 1{,}98 \times 10^{6}\ \text{m/s}$`, [[r`$\approx 1{,}88 \times 10^{6}\ \text{m/s}$`, "P-TEC"], [r`$\approx 2{,}51 \times 10^{6}\ \text{m/s}$`, "P-TEC"], [r`$\approx 1{,}76 \times 10^{6}\ \text{m/s}$`, "P-TEC"]],
      r`$\dfrac12m_eV_A^2 - \dfrac12m_eV_C^2 = eU_{AC}$, d'où $V_A = \sqrt{\dfrac{2eU_{AC}}{m_e} + V_C^2} \approx 1{,}98 \times 10^6\ \text{m/s}$. On ajoute les carrés, pas les vitesses.`, "bac-c-2022-sc-pc-ex5"),
    q("pho-3-04", 3, r`Une radiation de $2{,}59\ \text{eV}$ arrache des électrons d'énergie cinétique maximale $0{,}71\ \text{eV}$. Un élève écrit $W_0 = W + E_c = 3{,}3\ \text{eV}$ et conclut : zinc. Quel est le métal (césium $1{,}9\ \text{eV}$, sodium $2{,}4\ \text{eV}$, zinc $3{,}3\ \text{eV}$) ?`, r`Le césium : $W_0 \approx 1{,}9\ \text{eV}$`, [[r`Le zinc : $W_0 \approx 3{,}3\ \text{eV}$`, "P-EINSTEIN"], [r`Le sodium : $W_0 \approx 2{,}4\ \text{eV}$`, "P-CALCUL"], [r`Aucun : $W_0 = 0{,}71\ \text{eV}$`, "P-EINSTEIN"]],
      r`$W = W_0 + E_c$, donc $W_0 = 2{,}59 - 0{,}71 \approx 1{,}9\ \text{eV}$. Le zinc est d'ailleurs exclu : $2{,}59\ \text{eV} < 3{,}3\ \text{eV}$.`, "bac-d-2026-sc-pc-ex5"),
    q("pho-3-05", 3, r`La droite $U_0 = f\left(\dfrac1\lambda\right)$ a pour pente $a \approx -1{,}243 \times 10^{-6}\ \text{V·m}$, et $a = -\dfrac{hc}{e}$. Un élève écrit $h = \dfrac{|a|c}{e}$. Quelle est la bonne valeur de $h$ ($c = 3 \times 10^8\ \text{m/s}$, $e = 1{,}6 \times 10^{-19}\ \text{C}$) ?`, r`$\approx 6{,}63 \times 10^{-34}\ \text{J·s}$`, [[r`$\approx 2{,}3 \times 10^{21}\ \text{J·s}$`, "P-CALCUL"], [r`$\approx 6{,}0 \times 10^{-17}\ \text{J·s}$`, "P-CALCUL"], [r`$\approx 1{,}2 \times 10^{-6}\ \text{J·s}$`, "P-CALCUL"]],
      r`$|a| = \dfrac{hc}{e}$, donc $h = \dfrac{|a|e}{c} = \dfrac{1{,}243 \times 10^{-6} \times 1{,}6 \times 10^{-19}}{3 \times 10^8} \approx 6{,}63 \times 10^{-34}\ \text{J·s}$.`, "bac-c-2024-sc-pc-ex6"),

    // ─── Niveau 4 : type bac D ──────────────────────────────────────────
    q("pho-4-01", 4, r`Que vaut, en joule, l'énergie d'un photon de $0{,}49\ \mu\text{m}$ ? ${K}`, r`$\approx 4{,}05 \times 10^{-19}\ \text{J}$`, [[r`$\approx 4{,}97 \times 10^{-19}\ \text{J}$`, "P-CALCUL"], [r`$\approx 4{,}05 \times 10^{-25}\ \text{J}$`, "P-UNITE"], [r`$\approx 2{,}53\ \text{J}$`, "P-EV"]],
      r`$W = \dfrac{hc}{\lambda} = \dfrac{6{,}62 \times 10^{-34} \times 3 \times 10^8}{0{,}49 \times 10^{-6}} \approx 4{,}05 \times 10^{-19}\ \text{J}$, soit $2{,}53\ \text{eV}$.`, "bac-d-2023-sc-pc-ex4"),
    q("pho-4-02", 4, r`Une cathode en strontium ($W_0 = 2{,}06\ \text{eV}$) est éclairée par des photons de $4{,}05 \times 10^{-19}\ \text{J}$. Que vaut la vitesse d'émission des électrons ? ${K}`, r`$\approx 4{,}1 \times 10^{5}\ \text{m/s}$`, [[r`$\approx 2{,}9 \times 10^{5}\ \text{m/s}$`, "P-CALCUL"], [r`$\approx 9{,}4 \times 10^{5}\ \text{m/s}$`, "P-EINSTEIN"], [r`$\approx 3{,}1 \times 10^{5}\ \text{m/s}$`, "P-CALCUL"]],
      r`$\dfrac12mV_C^2 = W - W_0 \approx 4{,}05 \times 10^{-19} - 3{,}30 \times 10^{-19} = 0{,}75 \times 10^{-19}\ \text{J}$, d'où $V_C \approx 4{,}1 \times 10^5\ \text{m/s}$.`, "bac-d-2023-sc-pc-ex4"),
    q("pho-4-03", 4, r`Des électrons quittent la cathode à $4{,}08 \times 10^5\ \text{m/s}$. Quelle tension $U_{AC}$ les fait arriver sur l'anode à $1500\ \text{km/s}$ ? ${K}`, r`$\approx 5{,}9\ \text{V}$`, [[r`$\approx 6{,}4\ \text{V}$`, "P-TEC"], [r`$\approx 6{,}9\ \text{V}$`, "P-TEC"], [r`$\approx 6{,}4 \times 10^{-6}\ \text{V}$`, "P-UNITE"]],
      r`$eU_{AC} = \dfrac12m(V_A^2 - V_C^2)$, d'où $U_{AC} = \dfrac{9{,}1 \times 10^{-31}}{3{,}2 \times 10^{-19}}\left[(1{,}5 \times 10^6)^2 - (4{,}08 \times 10^5)^2\right] \approx 5{,}9\ \text{V}$.`, "bac-d-2023-sc-pc-ex4"),
    q("pho-4-04", 4, `${H} Quelle énergie doit avoir un photon pour faire passer l'atome du niveau $n = 1$ au niveau $n = 2$ ?`, r`$10{,}2\ \text{eV}$`, [[r`$3{,}4\ \text{eV}$`, "P-NIVEAUX"], [r`$17\ \text{eV}$`, "P-NIVEAUX"], [r`$6{,}8\ \text{eV}$`, "P-NIVEAUX"]],
      r`$E_2 - E_1 = -3{,}4 - (-13{,}6) = 10{,}2\ \text{eV}$.`, "bac-d-2022-sc-pc-ex4"),
    q("pho-4-05", 4, r`Le césium a un travail d'extraction $W_0 \approx 3{,}0 \times 10^{-19}\ \text{J}$ ($h = 6{,}62 \times 10^{-34}\ \text{J·s}$). Que vaut sa fréquence seuil ?`, r`$\approx 4{,}5 \times 10^{14}\ \text{Hz}$`, [[r`$\approx 2{,}2 \times 10^{-15}\ \text{Hz}$`, "P-SEUIL"], [r`$\approx 7{,}3 \times 10^{14}\ \text{Hz}$`, "P-EINSTEIN"], [r`$\approx 2{,}8 \times 10^{33}\ \text{Hz}$`, "P-EV"]],
      r`$\nu_0 = \dfrac{W_0}{h} = \dfrac{3{,}0 \times 10^{-19}}{6{,}62 \times 10^{-34}} \approx 4{,}5 \times 10^{14}\ \text{Hz}$. $7{,}3 \times 10^{14}\ \text{Hz}$ est la fréquence de la radiation de $410\ \text{nm}$, pas le seuil.`, "bac-d-2022-sc-pc-ex4"),

    // ─── Niveau 5 : type bac C ──────────────────────────────────────────
    q("pho-5-01", 5, `${CS} Que vaut l'énergie cinétique maximale des électrons émis ?`, r`$\approx 1{,}84 \times 10^{-19}\ \text{J}$`, [[r`$1{,}15\ \text{J}$`, "P-EV"], [r`$\approx 7{,}2 \times 10^{18}\ \text{J}$`, "P-ARRET"], [r`$\approx 1{,}84 \times 10^{-19}\ \text{eV}$`, "P-EV"]],
      r`$E_{c,max} = e|U_0| = 1{,}6 \times 10^{-19} \times 1{,}15 \approx 1{,}84 \times 10^{-19}\ \text{J}$, soit $1{,}15\ \text{eV}$.`, "bac-c-2022-sc-pc-ex5"),
    q("pho-5-02", 5, r`Une cathode reçoit une puissance de $1{,}04 \times 10^{-3}\ \text{W}$ d'une radiation de $0{,}6\ \mu\text{m}$, avec un rendement quantique de $10^{-2}$ ($h = 6{,}63 \times 10^{-34}\ \text{J·s}$, $c = 3 \times 10^8\ \text{m/s}$, $e = 1{,}6 \times 10^{-19}\ \text{C}$). Que vaut le courant de saturation ?`, r`$\approx 5{,}0 \times 10^{-6}\ \text{A}$`, [[r`$\approx 5{,}0 \times 10^{-4}\ \text{A}$`, "P-SATURATION"], [r`$\approx 3{,}1 \times 10^{13}\ \text{A}$`, "P-SATURATION"], [r`$\approx 5{,}0 \times 10^{-8}\ \text{A}$`, "P-CALCUL"]],
      r`$\rho = \dfrac{I_Shc}{eP\lambda}$, d'où $I_S = \dfrac{\rho eP\lambda}{hc} = \dfrac{10^{-2} \times 1{,}6 \times 10^{-19} \times 1{,}04 \times 10^{-3} \times 0{,}6 \times 10^{-6}}{6{,}63 \times 10^{-34} \times 3 \times 10^8} \approx 5{,}0 \times 10^{-6}\ \text{A}$.`, "bac-c-2024-sc-pc-ex6"),
    q("pho-5-03", 5, r`La droite $U_0 = -\dfrac{hc}{e}\cdot\dfrac1\lambda + \dfrac{hc}{e\lambda_0}$ coupe l'axe des ordonnées à $2{,}3\ \text{V}$ et l'axe des abscisses à $1{,}85 \times 10^6\ \text{m}^{-1}$. Que vaut le travail d'extraction du métal ?`, r`$2{,}3\ \text{eV}$`, [[r`$1{,}85\ \text{eV}$`, "P-SEUIL"], [r`$2{,}3\ \text{J}$`, "P-EV"], [r`$\approx 1{,}24\ \text{eV}$`, "P-SEUIL"]],
      r`L'ordonnée à l'origine vaut $\dfrac{hc}{e\lambda_0} = \dfrac{W_0}{e} = 2{,}3\ \text{V}$, donc $W_0 = 2{,}3\ \text{eV}$ (soit $\approx 3{,}7 \times 10^{-19}\ \text{J}$).`, "bac-c-2024-sc-pc-ex6"),
    q("pho-5-04", 5, `${H} Quelle énergie minimale faut-il fournir pour ioniser un atome qui se trouve dans l'état $n = 2$ ?`, r`$3{,}4\ \text{eV}$`, [[r`$10{,}2\ \text{eV}$`, "P-NIVEAUX"], [r`$13{,}6\ \text{eV}$`, "P-NIVEAUX"], [r`$6{,}8\ \text{eV}$`, "P-NIVEAUX"]],
      r`L'état ionisé est à $E_\infty = 0$ : il faut $0 - E_2 = 3{,}4\ \text{eV}$.`, "bac-c-2022-sc-pc-ex5"),
    q("pho-5-05", 5, `${H} Quelle est la longueur d'onde du photon émis quand l'atome passe du niveau $n = 4$ au niveau $n = 2$ ?`, r`$\approx 487\ \text{nm}$`, [[r`$\approx 1461\ \text{nm}$`, "P-NIVEAUX"], [r`$\approx 365\ \text{nm}$`, "P-NIVEAUX"], [r`$\approx 97\ \text{nm}$`, "P-NIVEAUX"]],
      r`$E_4 - E_2 = -0{,}85 + 3{,}4 = 2{,}55\ \text{eV}$ et $\lambda = \dfrac{hc}{E} = \dfrac{6{,}62 \times 10^{-34} \times 3 \times 10^8}{2{,}55 \times 1{,}6 \times 10^{-19}} \approx 4{,}87 \times 10^{-7}\ \text{m}$.`, "bac-c-2022-sc-pc-ex5"),
  ],
  exercices,
};
