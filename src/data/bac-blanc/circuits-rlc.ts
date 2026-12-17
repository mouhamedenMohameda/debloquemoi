/**
 * Banque « bac blanc quotidien » : Dipôles RC, RL et circuit RLC
 * (physique-chimie, bac C).
 *
 * Banque DE DÉPART (voir complexes.ts). Chapitre du seul bac C : les
 * niveaux 4 et 5 viennent des annales de bac C. Réponses recalculées par
 * scripts/qcm_checks/circuits_rlc.py.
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

const RL24 = r`Une bobine $(L, r)$, une résistance $R_1 = 20\ \Omega$ et un générateur idéal $E = 2{,}4\ \text{V}$ sont en série. On ferme le circuit à $t = 0$ : $i$ tend vers $100\ \text{mA}$ et la tangente à l'origine atteint $100\ \text{mA}$ à $t = 2{,}5\ \text{ms}$.`;
const D22 = r`Un conducteur ohmique $R = 40\ \Omega$ et une bobine de résistance $r = 12{,}5\ \Omega$ sont en série sous une tension alternative de valeur efficace $100\ \text{V}$ et de période $T = 9{,}6\ \text{ms}$. La tension totale est en avance de $\dfrac{\pi}{4}$ sur l'intensité.`;
const F25 = r`Circuit série : $R = 100\ \Omega$, bobine $(L, r = 50\ \Omega)$, condensateur $C$, à la fréquence $N_1 = 160\ \text{Hz}$. La construction de Fresnel donne $U_{Rm} = 2\ \text{V}$, $L\omega I_m = 2{,}8\ \text{V}$ et $U_{Cm} = 8\ \text{V}$.`;

const exercices: ExerciceEcrit[] = [
  {
    id: "rlc-ecrit-01",
    titre: "Établissement du courant dans un dipôle RL",
    source: "bac-c-2024-sn-pc-ex6",
    difficulte: 1,
    enonce: r`${RL24}

**1.** Établir l'équation différentielle vérifiée par $i(t)$.

**2.** La solution est de la forme $i(t) = A\left(1 - e^{-t/\tau}\right)$. Exprimer $A$ et $\tau$ en fonction des paramètres du circuit.

**3.** En déduire $r$ et $L$ à partir du graphe.`,
    corrige: r`**1.** $E = R_1i + ri + L\dfrac{di}{dt}$, soit $L\dfrac{di}{dt} + (R_1 + r)i = E$.

**2.** En remplaçant : $A\left[\dfrac L\tau - (R_1 + r)\right]e^{-t/\tau} + (R_1 + r)A = E$ pour tout $t$, donc $A = \dfrac{E}{R_1 + r}$ et $\tau = \dfrac{L}{R_1 + r}$.

**3.** $R_1 + r = \dfrac{E}{A} = \dfrac{2{,}4}{0{,}1} = 24\ \Omega$, d'où $r = 4\ \Omega$. La tangente à l'origine atteint la limite à $t = \tau = 2{,}5\ \text{ms}$, d'où $L = \tau(R_1 + r) = 2{,}5 \times 10^{-3} \times 24 = 0{,}06\ \text{H}$.`,
    bareme: [
      { question: "1", critere: "Additivité des tensions, équation différentielle", points: 1 },
      { question: "2", critere: "A = E/(R1 + r), τ = L/(R1 + r)", points: 1.5 },
      { question: "3", critere: "r = 4 Ω, L = 0,06 H", points: 1.5 },
    ],
    relu: false,
  },
  {
    id: "rlc-ecrit-02",
    titre: "Régimes transitoires : bobine puis condensateur",
    source: "bac-c-2022-sc-pc-ex4",
    difficulte: 2,
    enonce: r`**1.** Un générateur idéal $E = 6\ \text{V}$ alimente un conducteur ohmique $R = 50\ \Omega$ en série avec une bobine $(L, r)$, avec $u = (R + r)i + L\dfrac{di}{dt}$. On ferme à $t = 0$ : $i$ se stabilise à $100\ \text{mA}$ et la tangente à l'origine a pour pente $100\ \text{A/s}$.

**1.1.** $L\dfrac{di}{dt}$ croît-elle ou décroît-elle pendant le régime transitoire ?

**1.2.** Exprimer $\left(\dfrac{di}{dt}\right)_0$ en fonction de $E$ et $L$, puis calculer $L$.

**1.3.** Que vaut $\dfrac{di}{dt}$ en régime permanent ? En déduire $r$.

**2.** On remplace la bobine par un condensateur de capacité $C$ initialement déchargé.

**2.1.** Établir l'équation différentielle vérifiée par $u_C$.

**2.2.** Montrer que $u_C = E\left(1 - e^{-t/RC}\right)$, puis en déduire $i(t)$.`,
    corrige: r`**1.1.** $L\dfrac{di}{dt} = E - (R + r)i$ et $i$ croît : $L\dfrac{di}{dt}$ décroît de $E$ à $0$.

**1.2.** À $t = 0$, $i = 0$ : $\left(\dfrac{di}{dt}\right)_0 = \dfrac EL$, d'où $L = \dfrac{6}{100} = 0{,}06\ \text{H}$.

**1.3.** En régime permanent $\dfrac{di}{dt} = 0$ et $E = (R + r)I$ : $r = \dfrac{6}{0{,}1} - 50 = 10\ \Omega$.

**2.1.** $E = Ri + u_C$ et $i = C\dfrac{du_C}{dt}$ : $RC\dfrac{du_C}{dt} + u_C = E$.

**2.2.** Avec $u_C = Ae^{-t/\tau} + B$ : $\tau = RC$ et $B = E$ ; $u_C(0) = 0$ donne $A = -E$. Puis $i = C\dfrac{du_C}{dt} = \dfrac ERe^{-t/RC}$.`,
    bareme: [
      { question: "1.1", critere: "L di/dt décroît de E à 0", points: 0.5 },
      { question: "1.2", critere: "(di/dt)0 = E/L, L = 0,06 H", points: 1 },
      { question: "1.3", critere: "di/dt = 0, r = 10 Ω", points: 0.75 },
      { question: "2.1", critere: "RC du/dt + u = E", points: 0.75 },
      { question: "2.2", critere: "τ = RC, B = E, A = −E, i = (E/R) e^(−t/RC)", points: 1.5 },
    ],
    relu: false,
  },
  {
    id: "rlc-ecrit-03",
    titre: "Identifier deux dipôles puis viser la résonance",
    source: "bac-c-2022-sn-pc-ex5",
    difficulte: 3,
    enonce: r`Sous $20\ \text{V}$ continus, on mesure $500\ \text{mA}$ dans un dipôle $D_1$ et $1{,}6\ \text{A}$ dans un dipôle $D_2$. Sous $20\ \text{V}$ efficaces alternatifs, on mesure encore $500\ \text{mA}$ dans $D_1$, quelle que soit la fréquence, mais moins de $1{,}6\ \text{A}$ dans $D_2$.

**1.** Préciser la nature de $D_1$ et de $D_2$ et calculer leurs résistances.

**2.** On applique $100\ \text{V}$ efficaces à $D_1$ et $D_2$ en série. L'oscillogramme montre une période de $9{,}6\ \text{ms}$ ; l'intensité est en retard de $\dfrac T8$ sur la tension totale.

**2.1.** Calculer la pulsation et le déphasage de la tension sur l'intensité.

**2.2.** Calculer l'inductance de $D_2$, l'impédance du circuit et l'intensité efficace.

**3.** Quel dipôle faut-il ajouter en série pour obtenir la résonance d'intensité ? Calculer sa grandeur caractéristique.`,
    corrige: r`**1.** $D_1$ laisse passer le continu et l'alternatif de la même façon : conducteur ohmique, $R = \dfrac{20}{0{,}5} = 40\ \Omega$. $D_2$ laisse passer le continu mais freine l'alternatif : bobine, de résistance $r = \dfrac{20}{1{,}6} = 12{,}5\ \Omega$.

**2.1.** $\omega = \dfrac{2\pi}{9{,}6 \times 10^{-3}} \approx 654\ \text{rad/s}$ ; $\varphi = 2\pi \times \dfrac18 = \dfrac\pi4$, la tension étant en avance.

**2.2.** $\tan\varphi = \dfrac{L\omega}{R + r}$, d'où $L = \dfrac{52{,}5}{654} \approx 8{,}0 \times 10^{-2}\ \text{H}$. $Z = \dfrac{R + r}{\cos\varphi} \approx 74{,}2\ \Omega$ et $I = \dfrac{100}{74{,}2} \approx 1{,}35\ \text{A}$.

**3.** Un condensateur, tel que $L\omega = \dfrac{1}{C\omega}$ : $C = \dfrac{1}{L\omega^2} \approx 2{,}9 \times 10^{-5}\ \text{F}$.`,
    bareme: [
      { question: "1", critere: "Conducteur ohmique et bobine justifiés, R = 40 Ω, r = 12,5 Ω", points: 1.25 },
      { question: "2.1", critere: "ω ≈ 654 rad/s, φ = π/4 avec son signe", points: 1 },
      { question: "2.2", critere: "L ≈ 0,080 H, Z ≈ 74 Ω, I ≈ 1,35 A", points: 1.5 },
      { question: "3", critere: "Condensateur, C = 1/(Lω²) ≈ 2,9 × 10⁻⁵ F", points: 0.75 },
    ],
    relu: false,
  },
];

export const CIRCUITS_RLC: ChapitreBanque = {
  id: "circuits-rlc",
  nom: "Dipôles RC, RL et circuit RLC",
  matiere: "pc",
  series: "C",
  filieres: ["C"],
  niveaux: {
    1: { titre: "Cours", description: "Constantes de temps, régime permanent, résonance, énergies." },
    2: { titre: "Méthode", description: "Lire une courbe de charge ou d'établissement du courant, un oscillogramme." },
    3: { titre: "Exemple corrigé", description: "Trouver l'étape fausse dans une correction." },
    4: { titre: "Bac C : début d'exercice", description: "Régimes transitoires et résonance dans les annales." },
    5: { titre: "Bac C : fin d'exercice", description: "Impédance, inductance et capacité en régime sinusoïdal." },
  },
  erreurs: [
    { id: "R-TAU", nom: "Constante de temps fausse", conseil: r`$\tau = RC$ pour un dipôle RC, $\tau = \dfrac{L}{R_{totale}}$ pour un dipôle RL, avec TOUTE la résistance du circuit.` },
    { id: "R-REGIME", nom: "Régime permanent mal décrit", conseil: r`En régime permanent : $\dfrac{di}{dt} = 0$ dans la bobine (qui n'est plus que $r$), $i = 0$ dans la branche du condensateur chargé.` },
    { id: "R-CHARGE", nom: "Charge et courant mal reliés", conseil: r`$q = Cu_C$ et $i = \dfrac{dq}{dt}$ ; sous courant constant, $q = It$.` },
    { id: "R-RESONANCE", nom: "Condition de résonance fausse", conseil: r`À la résonance d'intensité : $LC\omega_0^2 = 1$, avec $\omega_0 = 2\pi N_0$ en rad/s ; alors $Z = R + r$ et $u$ et $i$ sont en phase.` },
    { id: "R-IMPEDANCE", nom: "Impédance fausse", conseil: r`$Z = \sqrt{(R + r)^2 + \left(L\omega - \dfrac{1}{C\omega}\right)^2}$ ; ne pas oublier la résistance $r$ de la bobine.` },
    { id: "R-PHASE", nom: "Déphasage faux", conseil: r`$|\varphi| = 2\pi\dfrac{\Delta t}{T}$ ; $\tan\varphi = \dfrac{L\omega - 1/(C\omega)}{R + r}$ : positif si la tension est en avance sur l'intensité.` },
    { id: "R-EFFICACE", nom: "Efficace et maximale confondues", conseil: r`$U_m = U\sqrt2$ ; un ampèremètre ou un voltmètre indique la valeur efficace.` },
    { id: "R-ENERGIE", nom: "Énergie mal calculée", conseil: r`$E_C = \dfrac12Cu^2$ et $E_L = \dfrac12Li^2$.` },
    { id: "R-UNITE", nom: "Erreur d'unité", conseil: "Convertir µF, mH, mA, ms et kHz en unités SI avant de calculer." },
    { id: "R-CALCUL", nom: "Erreur de calcul", conseil: "Refaire le calcul : pulsation et fréquence ne se confondent pas, et les puissances de 10 se vérifient." },
  ],
  qcm: [
    // ─── Niveau 1 : cours ────────────────────────────────────────────────
    q("rlc-1-01", 1, r`Que vaut la constante de temps d'un dipôle RC avec $R = 50\ \Omega$ et $C = 20\ \mu\text{F}$ ?`, r`$1\ \text{ms}$`, [[r`$1\ \text{s}$`, "R-UNITE"], [r`$1000\ \text{s}$`, "R-TAU"], [r`$2{,}5 \times 10^{6}\ \text{s}$`, "R-TAU"]],
      r`$\tau = RC = 50 \times 20 \times 10^{-6} = 10^{-3}\ \text{s}$.`),
    q("rlc-1-02", 1, r`Un condensateur se charge à travers $R$ sous une tension constante $E$. Quelle équation vérifie $u_C$ ?`, r`$RC\dfrac{du_C}{dt} + u_C = E$`, [[r`$RC\dfrac{du_C}{dt} - u_C = E$`, "R-CHARGE"], [r`$\dfrac{du_C}{dt} + RCu_C = E$`, "R-TAU"], [r`$R\dfrac{du_C}{dt} + Cu_C = E$`, "R-CHARGE"]],
      r`$E = Ri + u_C$ avec $i = C\dfrac{du_C}{dt}$.`, "bac-c-2022-sc-pc-ex4"),
    q("rlc-1-03", 1, r`Une bobine $L = 0{,}06\ \text{H}$, $r = 4\ \Omega$ est en série avec $R = 20\ \Omega$. Que vaut la constante de temps ?`, r`$2{,}5\ \text{ms}$`, [[r`$400\ \text{s}$`, "R-TAU"], [r`$3\ \text{ms}$`, "R-TAU"], [r`$1{,}44\ \text{s}$`, "R-TAU"]],
      r`$\tau = \dfrac{L}{R + r} = \dfrac{0{,}06}{24} = 2{,}5 \times 10^{-3}\ \text{s}$ : la résistance de la bobine compte.`, "bac-c-2024-sn-pc-ex6"),
    q("rlc-1-04", 1, r`Un circuit RLC série a $L = 0{,}1\ \text{H}$ et $C = 10\ \mu\text{F}$. Quelle est sa fréquence de résonance ?`, r`$\approx 159\ \text{Hz}$`, [[r`$1000\ \text{Hz}$`, "R-RESONANCE"], [r`$\approx 6283\ \text{Hz}$`, "R-RESONANCE"], [r`$\approx 5{,}0\ \text{Hz}$`, "R-UNITE"]],
      r`$\omega_0 = \dfrac{1}{\sqrt{LC}} = 1000\ \text{rad/s}$ et $N_0 = \dfrac{\omega_0}{2\pi} \approx 159\ \text{Hz}$ : $1000$ est la pulsation.`),
    q("rlc-1-05", 1, r`Un condensateur de $2{,}5\ \mu\text{F}$ est chargé sous $4\ \text{V}$. Quelle énergie contient-il ?`, r`$2 \times 10^{-5}\ \text{J}$`, [[r`$10^{-5}\ \text{J}$`, "R-ENERGIE"], [r`$5 \times 10^{-6}\ \text{J}$`, "R-ENERGIE"], [r`$20\ \text{J}$`, "R-UNITE"]],
      r`$E = \dfrac12Cu^2 = \dfrac12 \times 2{,}5 \times 10^{-6} \times 16 = 2 \times 10^{-5}\ \text{J}$.`, "bac-c-2025-sn-pc-ex6"),

    // ─── Niveau 2 : méthode ─────────────────────────────────────────────
    q("rlc-2-01", 2, r`On ferme un circuit $E = 6\ \text{V}$, $R$, bobine $(L, r)$. La tangente à l'origine de $i(t)$ a pour pente $100\ \text{A/s}$. Que vaut $L$ ?`, r`$0{,}06\ \text{H}$`, [[r`$\approx 16{,}7\ \text{H}$`, "R-CALCUL"], [r`$600\ \text{H}$`, "R-CALCUL"], [r`$0{,}5\ \text{H}$`, "R-TAU"]],
      r`À $t = 0$, $i = 0$, donc $E = L\left(\dfrac{di}{dt}\right)_0$ : $L = \dfrac{6}{100} = 0{,}06\ \text{H}$.`, "bac-c-2022-sc-pc-ex4"),
    q("rlc-2-02", 2, r`Même circuit avec $R = 50\ \Omega$ : en régime permanent, $i = 100\ \text{mA}$. Que vaut la résistance de la bobine ?`, r`$10\ \Omega$`, [[r`$60\ \Omega$`, "R-REGIME"], [r`$0\ \Omega$`, "R-REGIME"], [r`$110\ \Omega$`, "R-CALCUL"]],
      r`En régime permanent, $\dfrac{di}{dt} = 0$ : $E = (R + r)I$, d'où $r = \dfrac{6}{0{,}1} - 50 = 10\ \Omega$.`, "bac-c-2022-sc-pc-ex4"),
    q("rlc-2-03", 2, r`Un générateur de courant constant $I = 100\ \mu\text{A}$ charge un condensateur initialement déchargé : $u_C$ atteint $4\ \text{V}$ en $100\ \text{ms}$. Que vaut $C$ ?`, r`$2{,}5\ \mu\text{F}$`, [[r`$2{,}5\ \text{mF}$`, "R-UNITE"], [r`$4 \times 10^{5}\ \text{F}$`, "R-CHARGE"], [r`$10^{-5}\ \text{F}$`, "R-CHARGE"]],
      r`$q = It = Cu_C$, d'où $C = \dfrac{It}{u_C} = \dfrac{10^{-4} \times 0{,}1}{4} = 2{,}5 \times 10^{-6}\ \text{F}$.`, "bac-c-2025-sn-pc-ex6"),
    q("rlc-2-04", 2, r`Sous $20\ \text{V}$ continus, une bobine est traversée par $1{,}6\ \text{A}$. Que vaut sa résistance ?`, r`$12{,}5\ \Omega$`, [[r`$0{,}08\ \Omega$`, "R-CALCUL"], [r`$32\ \Omega$`, "R-CALCUL"], [r`$\infty$, une bobine bloque le continu`, "R-REGIME"]],
      r`En continu, $\dfrac{di}{dt} = 0$ et la bobine se comporte comme sa résistance : $r = \dfrac{20}{1{,}6} = 12{,}5\ \Omega$. C'est le condensateur qui bloque le continu.`, "bac-c-2022-sn-pc-ex5"),
    q("rlc-2-05", 2, r`Sur un oscillogramme, une période occupe $8$ divisions et l'intensité est en retard d'une division sur la tension. Que vaut le déphasage ?`, r`$\dfrac\pi4\ \text{rad}$`, [[r`$\dfrac\pi8\ \text{rad}$`, "R-PHASE"], [r`$\dfrac\pi2\ \text{rad}$`, "R-PHASE"], [r`$16\pi\ \text{rad}$`, "R-PHASE"]],
      r`$|\varphi| = 2\pi\dfrac{\Delta t}{T} = 2\pi \times \dfrac18 = \dfrac\pi4$.`, "bac-c-2022-sn-pc-ex5"),

    // ─── Niveau 3 : exemple corrigé ─────────────────────────────────────
    q("rlc-3-01", 3, r`${RL24} On trouve $r = 4\ \Omega$. Un élève écrit $L = \tau R_1$. Quelle est la bonne inductance ?`, r`$0{,}06\ \text{H}$`, [[r`$0{,}05\ \text{H}$`, "R-TAU"], [r`$\approx 1{,}0 \times 10^{-4}\ \text{H}$`, "R-TAU"], [r`$0{,}01\ \text{H}$`, "R-CALCUL"]],
      r`$\tau = \dfrac{L}{R_1 + r}$, donc $L = \tau(R_1 + r) = 2{,}5 \times 10^{-3} \times 24 = 0{,}06\ \text{H}$.`, "bac-c-2024-sn-pc-ex6"),
    q("rlc-3-02", 3, r`À la fermeture d'un circuit $E$, $R$, bobine, un élève écrit : « $L\dfrac{di}{dt}$ croît pendant le régime transitoire ». Que faut-il corriger ?`, r`Elle décroît de $E$ à $0$, car $i$ croît`, [[r`Rien, elle croît de $0$ à $E$`, "R-REGIME"], [r`Elle reste égale à $E$`, "R-REGIME"], [r`Elle est nulle dès $t = 0$`, "R-REGIME"]],
      r`$L\dfrac{di}{dt} = E - (R + r)i$ : elle vaut $E$ à $t = 0$ et $0$ en régime permanent.`, "bac-c-2022-sc-pc-ex4"),
    q("rlc-3-03", 3, r`Dans un RLC série ($R = 100\ \Omega$), la tension du générateur ($0{,}54\ \text{V}$ maximum) et celle de $R$ ($0{,}5\ \text{V}$ maximum) sont en phase. Un élève en déduit $Z = R$ et $r = 0$. Que vaut $r$ ?`, r`$8\ \Omega$`, [[r`$0\ \Omega$`, "R-RESONANCE"], [r`$108\ \Omega$`, "R-RESONANCE"], [r`$\approx 92{,}6\ \Omega$`, "R-CALCUL"]],
      r`À la résonance, $Z = R + r = \dfrac{U_{Am}}{I_m}$ avec $I_m = \dfrac{U_{Bm}}{R}$ : $r = R\left(\dfrac{0{,}54}{0{,}5} - 1\right) = 8\ \Omega$.`, "bac-c-2023-sc-pc-ex6"),
    q("rlc-3-04", 3, r`Même circuit, à la résonance : $\omega = 1250\pi\ \text{rad/s}$ et $C = 1{,}1\ \mu\text{F}$. Un élève écrit $L = \dfrac{1}{C\omega}$. Quelle est la bonne inductance ?`, r`$\approx 5{,}9 \times 10^{-2}\ \text{H}$`, [[r`$\approx 231\ \text{H}$`, "R-RESONANCE"], [r`$\approx 0{,}58\ \text{H}$`, "R-CALCUL"], [r`$\approx 2{,}3\ \text{H}$`, "R-RESONANCE"]],
      r`$L\omega = \dfrac{1}{C\omega}$, donc $L = \dfrac{1}{C\omega^2} = \dfrac{1}{1{,}1 \times 10^{-6} \times (1250\pi)^2} \approx 5{,}9 \times 10^{-2}\ \text{H}$.`, "bac-c-2023-sc-pc-ex6"),
    q("rlc-3-05", 3, r`${D22} Un élève écrit $Z = R + r$. Quelle est la bonne impédance ?`, r`$\approx 74{,}2\ \Omega$`, [[r`$52{,}5\ \Omega$`, "R-IMPEDANCE"], [r`$\approx 37{,}1\ \Omega$`, "R-IMPEDANCE"], [r`$105\ \Omega$`, "R-CALCUL"]],
      r`$\cos\varphi = \dfrac{R + r}{Z}$, donc $Z = \dfrac{52{,}5}{\cos(\pi/4)} \approx 74{,}2\ \Omega$. $Z = R + r$ seulement à la résonance.`, "bac-c-2022-sn-pc-ex5"),

    // ─── Niveau 4 : bac C, début d'exercice ─────────────────────────────
    q("rlc-4-01", 4, `${RL24} Que vaut la résistance de la bobine ?`, r`$4\ \Omega$`, [[r`$24\ \Omega$`, "R-REGIME"], [r`$44\ \Omega$`, "R-CALCUL"], [r`$0{,}24\ \Omega$`, "R-CALCUL"]],
      r`En régime permanent, $E = (R_1 + r)I$ : $R_1 + r = \dfrac{2{,}4}{0{,}1} = 24\ \Omega$, d'où $r = 4\ \Omega$.`, "bac-c-2024-sn-pc-ex6"),
    q("rlc-4-02", 4, r`Un condensateur déchargé se charge à travers $R$ sous $E = 6\ \text{V}$ : $u_C = E\left(1 - e^{-t/RC}\right)$. Que vaut $u_C$ à l'instant $t = RC$ ?`, r`$\approx 3{,}79\ \text{V}$`, [[r`$\approx 2{,}21\ \text{V}$`, "R-TAU"], [r`$6\ \text{V}$`, "R-REGIME"], [r`$3\ \text{V}$`, "R-TAU"]],
      r`$u_C(\tau) = E(1 - e^{-1}) \approx 0{,}63E \approx 3{,}79\ \text{V}$.`, "bac-c-2022-sc-pc-ex4"),
    q("rlc-4-03", 4, r`Même charge avec $R = 50\ \Omega$ et $E = 6\ \text{V}$. Que vaut l'intensité juste après la fermeture ?`, r`$0{,}12\ \text{A}$`, [[r`$0\ \text{A}$`, "R-REGIME"], [r`$300\ \text{A}$`, "R-CALCUL"], [r`$0{,}1\ \text{A}$`, "R-REGIME"]],
      r`$i = \dfrac ERe^{-t/RC}$ vaut $\dfrac{6}{50} = 0{,}12\ \text{A}$ à $t = 0$ : le condensateur déchargé ne s'oppose pas encore au courant.`, "bac-c-2022-sc-pc-ex4"),
    q("rlc-4-04", 4, r`Un générateur de courant constant $I = 100\ \mu\text{A}$ charge un condensateur déchargé. Quelle charge porte l'armature $A$ au bout de $100\ \text{ms}$ ?`, r`$10^{-5}\ \text{C}$`, [[r`$10^{-2}\ \text{C}$`, "R-UNITE"], [r`$10^{-4}\ \text{C}$`, "R-CALCUL"], [r`$10^{-6}\ \text{C}$`, "R-CALCUL"]],
      r`$q_A = It = 10^{-4} \times 0{,}1 = 10^{-5}\ \text{C}$.`, "bac-c-2025-sn-pc-ex6"),
    q("rlc-4-05", 4, r`Un dipôle $R_0$, bobine ($L = 0{,}06\ \text{H}$), condensateur $C_0$ a une impédance minimale à $N_0 = 10\ \text{kHz}$. Que vaut $C_0$ ?`, r`$\approx 4{,}2 \times 10^{-9}\ \text{F}$`, [[r`$\approx 4{,}2 \times 10^{-3}\ \text{F}$`, "R-UNITE"], [r`$\approx 1{,}7 \times 10^{-7}\ \text{F}$`, "R-RESONANCE"], [r`$\approx 2{,}7 \times 10^{-4}\ \text{F}$`, "R-RESONANCE"]],
      r`L'impédance est minimale à la résonance : $4\pi^2N_0^2LC_0 = 1$, d'où $C_0 = \dfrac{1}{4\pi^2 \times 10^8 \times 0{,}06} \approx 4{,}2 \times 10^{-9}\ \text{F}$.`, "bac-c-2024-sn-pc-ex6"),

    // ─── Niveau 5 : bac C, fin d'exercice ───────────────────────────────
    q("rlc-5-01", 5, r`${D22} Que vaut l'inductance de la bobine ?`, r`$\approx 8{,}0 \times 10^{-2}\ \text{H}$`, [[r`$\approx 6{,}1 \times 10^{-2}\ \text{H}$`, "R-IMPEDANCE"], [r`$\approx 0{,}50\ \text{H}$`, "R-CALCUL"], [r`$\approx 3{,}4 \times 10^{4}\ \text{H}$`, "R-CALCUL"]],
      r`$\omega = \dfrac{2\pi}{T} \approx 654\ \text{rad/s}$ et $\tan\varphi = \dfrac{L\omega}{R + r} = 1$, d'où $L = \dfrac{52{,}5}{654} \approx 8{,}0 \times 10^{-2}\ \text{H}$.`, "bac-c-2022-sn-pc-ex5"),
    q("rlc-5-02", 5, r`${D22} Que vaut l'intensité efficace ?`, r`$\approx 1{,}35\ \text{A}$`, [[r`$\approx 1{,}9\ \text{A}$`, "R-IMPEDANCE"], [r`$\approx 0{,}95\ \text{A}$`, "R-EFFICACE"], [r`$2{,}5\ \text{A}$`, "R-IMPEDANCE"]],
      r`$Z = \dfrac{R + r}{\cos\varphi} \approx 74{,}2\ \Omega$ et $I = \dfrac UZ = \dfrac{100}{74{,}2} \approx 1{,}35\ \text{A}$, en valeur efficace comme $U$.`, "bac-c-2022-sn-pc-ex5"),
    q("rlc-5-03", 5, r`${D22} La bobine a $L \approx 8{,}0 \times 10^{-2}\ \text{H}$. Quelle capacité faut-il ajouter en série pour obtenir la résonance ?`, r`$\approx 2{,}9 \times 10^{-5}\ \text{F}$`, [[r`$\approx 1{,}9 \times 10^{-2}\ \text{F}$`, "R-RESONANCE"], [r`$\approx 1{,}1 \times 10^{-3}\ \text{F}$`, "R-RESONANCE"], [r`$\approx 3{,}4 \times 10^{4}\ \text{F}$`, "R-CALCUL"]],
      r`$L\omega = \dfrac{1}{C\omega}$, donc $C = \dfrac{1}{L\omega^2} \approx \dfrac{1}{0{,}0802 \times 654^2} \approx 2{,}9 \times 10^{-5}\ \text{F}$.`, "bac-c-2022-sn-pc-ex5"),
    q("rlc-5-04", 5, r`${F25} Que vaut la capacité $C$ ?`, r`$\approx 2{,}5 \times 10^{-6}\ \text{F}$`, [[r`$\approx 1{,}6 \times 10^{-5}\ \text{F}$`, "R-CALCUL"], [r`$\approx 9{,}9 \times 10^{-6}\ \text{F}$`, "R-IMPEDANCE"], [r`$\approx 0{,}40\ \text{F}$`, "R-CALCUL"]],
      r`$I_m = \dfrac{U_{Rm}}{R} = 0{,}02\ \text{A}$ et $U_{Cm} = \dfrac{I_m}{C\omega_1}$, d'où $C = \dfrac{0{,}02}{2\pi \times 160 \times 8} \approx 2{,}5 \times 10^{-6}\ \text{F}$.`, "bac-c-2025-sn-pc-ex6"),
    q("rlc-5-05", 5, r`${F25} Que vaut l'inductance $L$ ?`, r`$\approx 0{,}14\ \text{H}$`, [[r`$\approx 0{,}88\ \text{H}$`, "R-CALCUL"], [r`$\approx 0{,}40\ \text{H}$`, "R-RESONANCE"], [r`$\approx 0{,}26\ \text{H}$`, "R-IMPEDANCE"]],
      r`$L\omega_1I_m = 2{,}8\ \text{V}$ avec $I_m = 0{,}02\ \text{A}$ : $L = \dfrac{2{,}8}{2\pi \times 160 \times 0{,}02} \approx 0{,}14\ \text{H}$.`, "bac-c-2025-sn-pc-ex6"),
  ],
  exercices,
};
