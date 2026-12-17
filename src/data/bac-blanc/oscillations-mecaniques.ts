/**
 * Banque « bac blanc quotidien » : Oscillations mécaniques (pendule
 * élastique) (physique-chimie, bac C et D).
 *
 * Banque DE DÉPART (voir complexes.ts). Niveau 4 : annales de bac D ;
 * niveau 5 : annales de bac C. Réponses recalculées par
 * scripts/qcm_checks/oscillations_mecaniques.py.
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

const C22 = r`Pendule élastique horizontal sans frottement : $m = 0{,}2\ \text{kg}$, $K = 5\ \text{N/m}$ ; à $t = 0$, $x_0 = 3\ \text{cm}$ et $V_0 = -\dfrac{\pi}{10}\ \text{m/s}$ ($\pi^2 \approx 10$).`;

const exercices: ExerciceEcrit[] = [
  {
    id: "osc-ecrit-01",
    titre: "Pendule élastique horizontal lâché sans vitesse",
    source: "bac-d-2020-sc-pc-ex3",
    difficulte: 1,
    enonce: r`On néglige les frottements. Un ressort de raideur $K = 10\ \text{N/m}$, fixé en $A$, porte un solide $S$ de masse $m = 100\ \text{g}$ qui glisse sur un plan horizontal. À l'équilibre, le centre d'inertie $G$ est en $O$, origine de l'axe $Ox$.

**1.** On écarte $S$ de $4\ \text{cm}$ dans le sens positif et on le lâche sans vitesse à $t = 0$.

**1.1.** Établir l'équation différentielle du mouvement de $G$.

**1.2.** En déduire l'équation horaire.

**2.** Exprimer l'énergie mécanique du système en fonction de $K$ et de l'amplitude $x_m$, et la calculer.

**3.** Que vaut la vitesse de $S$ à son passage en $O$ ?`,
    corrige: r`**1.1.** Sur $Ox$, poids et réaction se compensent ; la tension vaut $-Kx\,\vec i$ : $m\ddot x = -Kx$, soit $\ddot x + \dfrac Km x = 0$, avec $\omega_0 = \sqrt{\dfrac{10}{0{,}1}} = 10\ \text{rad/s}$.

**1.2.** $x = x_m\cos(\omega_0t + \varphi)$ ; lâché sans vitesse en $x = +4\ \text{cm}$ : $x_m = 0{,}04\ \text{m}$ et $\varphi = 0$, donc $x(t) = 0{,}04\cos(10t)$ (m).

**2.** $E = \dfrac12m\dot x^2 + \dfrac12Kx^2 = \dfrac12Kx_m^2$ (car $m\omega_0^2 = K$) $= \dfrac12 \times 10 \times 0{,}04^2 = 8 \times 10^{-3}\ \text{J}$.

**3.** En $O$, toute l'énergie est cinétique : $V = x_m\omega_0 = 0{,}4\ \text{m/s}$.`,
    bareme: [
      { question: "1.1", critere: "Bilan des forces, projection, équation différentielle, ω0 = 10 rad/s", points: 1.5 },
      { question: "1.2", critere: "Amplitude et phase depuis les conditions initiales", points: 1 },
      { question: "2", critere: "E = ½ K xm² = 8 mJ", points: 1 },
      { question: "3", critere: "V = xm ω0 = 0,4 m/s", points: 0.5 },
    ],
    relu: false,
  },
  {
    id: "osc-ecrit-02",
    titre: "Lire les diagrammes d'énergie d'un oscillateur",
    source: "bac-d-2026-sn-pc-ex5",
    difficulte: 2,
    enonce: r`Un solide de masse $m = 250\ \text{g}$, attaché à un ressort de raideur $K$, glisse sans frottement sur un plan horizontal (référence de l'énergie potentielle de pesanteur). $O$ est la position d'équilibre. À $t = 0$, le solide est écarté de $x_0$ vers la droite et on lui donne une vitesse $\vec V_0$ dans le sens négatif.

**1.** Établir l'équation différentielle et exprimer la période propre $T_0$.

**2.** Exprimer $E_c$ et $E_p$ en fonction du temps et montrer que le système est conservatif.

**3.** Sur les diagrammes des énergies, la courbe $C_1$ vaut $45\ \text{mJ}$ à $t = 0$ et décroît ; la courbe $C_2$ vaut $80\ \text{mJ}$ à $t = 0$. La période propre vaut $T_0 = \dfrac{\pi}{5}\ \text{s}$.

**3.1.** Laquelle des deux courbes représente $E_p$ ?

**3.2.** Montrer que $K = 25\ \text{N/m}$, puis calculer $x_0$, $V_0$ et l'amplitude $x_m$.`,
    corrige: r`**1.** $-Kx = m\ddot x$, soit $\ddot x + \dfrac Km x = 0$ ; $\omega_0 = \sqrt{\dfrac Km}$ et $T_0 = 2\pi\sqrt{\dfrac mK}$.

**2.** Avec $x = x_m\cos(\omega_0t + \varphi)$ : $E_c = \dfrac12Kx_m^2\sin^2(\omega_0t + \varphi)$ et $E_p = \dfrac12Kx_m^2\cos^2(\omega_0t + \varphi)$, donc $E = \dfrac12Kx_m^2$ est constante.

**3.1.** Le solide part de $x_0 > 0$ vers $O$ : $|x|$ diminue, donc $E_p$ diminue. $C_1$ représente $E_p$, $C_2$ représente $E_c$.

**3.2.** $K = m\left(\dfrac{2\pi}{T_0}\right)^2 = 0{,}25 \times 100 = 25\ \text{N/m}$. $\dfrac12Kx_0^2 = 0{,}045$ donne $x_0 = 6\ \text{cm}$ ; $\dfrac12mV_0^2 = 0{,}08$ donne $V_0 = 0{,}8\ \text{m/s}$ ; $E = 0{,}125\ \text{J} = \dfrac12Kx_m^2$ donne $x_m = 10\ \text{cm}$.`,
    bareme: [
      { question: "1", critere: "Équation différentielle et T0 = 2π√(m/K)", points: 1 },
      { question: "2", critere: "Ec et Ep en sin² et cos², somme constante", points: 1.5 },
      { question: "3.1", critere: "Ep diminue au départ : C1", points: 0.5 },
      { question: "3.2", critere: "K = 25 N/m, x0 = 6 cm, V0 = 0,8 m/s, xm = 10 cm", points: 2 },
    ],
    relu: false,
  },
  {
    id: "osc-ecrit-03",
    titre: "Oscillateur lancé avec une vitesse initiale",
    source: "bac-c-2022-sn-pc-ex3",
    difficulte: 3,
    enonce: r`${C22} L'origine $O$ est la position d'équilibre ; l'énergie potentielle de pesanteur est nulle sur l'axe.

**1.** Calculer l'énergie mécanique de l'oscillateur à $t = 0$.

**2.** Établir l'équation différentielle du mouvement, puis l'équation horaire.

**3.** Par la conservation de l'énergie mécanique, déterminer :

**3.1.** les vitesses de $G$ au passage par la position d'équilibre ;

**3.2.** les positions de $G$ où la vitesse s'annule.`,
    corrige: r`**1.** $E_0 = \dfrac12mV_0^2 + \dfrac12Kx_0^2 = 0{,}1 \times 0{,}1 + 2{,}5 \times 9 \times 10^{-4} = 1{,}225 \times 10^{-2}\ \text{J}$.

**2.** $-Kx = m\ddot x$, soit $\ddot x + \dfrac Km x = 0$, $\omega = \sqrt{\dfrac{5}{0{,}2}} = 5\ \text{rad/s}$. $X_m = \sqrt{x_0^2 + \dfrac{V_0^2}{\omega^2}} = \sqrt{9 \times 10^{-4} + 4 \times 10^{-3}} = 0{,}07\ \text{m}$. $\cos\varphi = \dfrac{3}{7}$ et $V_0 = -X_m\omega\sin\varphi < 0$, donc $\sin\varphi > 0$ et $\varphi \approx 1{,}128\ \text{rad}$ : $x(t) = 0{,}07\cos(5t + 1{,}128)$ (m).

**3.1.** En $x = 0$ : $V = \pm\sqrt{\dfrac{2E}{m}} = \pm 0{,}35\ \text{m/s}$.

**3.2.** $V = 0$ : $x = \pm\sqrt{\dfrac{2E}{K}} = \pm 0{,}07\ \text{m}$, les élongations extrêmes.`,
    bareme: [
      { question: "1", critere: "Somme des énergies cinétique et élastique : 1,225 × 10⁻² J", points: 1 },
      { question: "2", critere: "ω = 5 rad/s, Xm = 7 cm, signe de sin φ, φ ≈ 1,13 rad", points: 2 },
      { question: "3.1", critere: "V = ±0,35 m/s", points: 1 },
      { question: "3.2", critere: "x = ±7 cm", points: 1 },
    ],
    relu: false,
  },
];

export const OSCILLATIONS_MECANIQUES: ChapitreBanque = {
  id: "oscillations-mecaniques",
  nom: "Oscillations mécaniques",
  matiere: "pc",
  series: "C et D",
  filieres: ["C", "D"],
  niveaux: {
    1: { titre: "Cours", description: "Équation différentielle, période propre, énergie du pendule élastique." },
    2: { titre: "Méthode", description: "Amplitude et phase depuis les conditions initiales, lecture d'une courbe." },
    3: { titre: "Exemple corrigé", description: "Trouver l'étape fausse dans une correction." },
    4: { titre: "Type bac D", description: "Exercices d'oscillateurs des annales de bac D." },
    5: { titre: "Type bac C", description: "Exercices d'oscillateurs des annales de bac C." },
  },
  erreurs: [
    { id: "O-OMEGA", nom: "Pulsation mal écrite", conseil: r`$\omega_0 = \sqrt{\dfrac Km}$ (en rad/s) : la raideur en haut, la masse en bas.` },
    { id: "O-PERIODE", nom: "Période et pulsation confondues", conseil: r`$T_0 = \dfrac{2\pi}{\omega_0} = 2\pi\sqrt{\dfrac mK}$. Sur une courbe, mesurer une période COMPLÈTE.` },
    { id: "O-PHASE", nom: "Phase à l'origine fausse", conseil: r`$\cos\varphi = \dfrac{x_0}{X_m}$ laisse deux valeurs : le signe de $v_0 = -X_m\omega\sin\varphi$ choisit la bonne.` },
    { id: "O-AMPLI", nom: "Amplitude fausse", conseil: r`$X_m = \sqrt{x_0^2 + \left(\dfrac{V_0}{\omega_0}\right)^2}$ : $X_m = x_0$ seulement si la vitesse initiale est nulle.` },
    { id: "O-ENERGIE", nom: "Énergies mal utilisées", conseil: r`$E = \dfrac12mv^2 + \dfrac12Kx^2 = \dfrac12KX_m^2$ : toute cinétique en $O$, toute élastique aux extrémités. $E_c$ et $E_p$ varient avec la période $\dfrac{T_0}{2}$.` },
    { id: "O-VMAX", nom: "Vitesse maximale fausse", conseil: r`$V_{max} = X_m\omega_0$, atteinte au passage par la position d'équilibre.` },
    { id: "O-EQUILIBRE", nom: "Équilibre vertical mal écrit", conseil: r`Ressort vertical à l'équilibre : $K\Delta l = mg$, donc $\Delta l = \dfrac{mg}{K}$.` },
    { id: "O-UNITE", nom: "Erreur d'unité", conseil: "Mettre les longueurs en m, les masses en kg et les énergies en J avant de calculer." },
    { id: "O-CALCUL", nom: "Erreur de calcul", conseil: "Refaire le calcul en vérifiant les carrés, les racines et le facteur ½." },
  ],
  qcm: [
    // ─── Niveau 1 : cours ────────────────────────────────────────────────
    q("osc-1-01", 1, r`Un solide de masse $m$, attaché à un ressort de raideur $K$, glisse sans frottement sur un plan horizontal. Quelle est l'équation différentielle de son mouvement ?`, r`$\ddot x + \dfrac Km x = 0$`, [[r`$\ddot x + \dfrac mK x = 0$`, "O-OMEGA"], [r`$\ddot x - \dfrac Km x = 0$`, "O-PHASE"], [r`$\dot x + \dfrac Km x = 0$`, "O-CALCUL"]],
      r`La tension du ressort vaut $-Kx\,\vec i$ ; le poids et la réaction se compensent. $m\ddot x = -Kx$ donne $\ddot x + \dfrac Km x = 0$.`, "bac-d-2026-sn-pc-ex5"),
    q("osc-1-02", 1, r`Que vaut la période propre d'un pendule élastique avec $m = 0{,}2\ \text{kg}$ et $K = 5\ \text{N/m}$ ?`, r`$\approx 1{,}26\ \text{s}$`, [[r`$0{,}2\ \text{s}$`, "O-PERIODE"], [r`$5\ \text{s}$`, "O-OMEGA"], [r`$\approx 31{,}4\ \text{s}$`, "O-PERIODE"]],
      r`$\omega_0 = \sqrt{\dfrac{5}{0{,}2}} = 5\ \text{rad/s}$ et $T_0 = \dfrac{2\pi}{\omega_0} \approx 1{,}26\ \text{s}$. $5$ est la pulsation, pas la période.`),
    q("osc-1-03", 1, r`Un pendule élastique sans frottement ($K = 25\ \text{N/m}$) oscille avec l'amplitude $X_m = 10\ \text{cm}$. Que vaut son énergie mécanique ?`, r`$0{,}125\ \text{J}$`, [[r`$1{,}25\ \text{J}$`, "O-ENERGIE"], [r`$0{,}25\ \text{J}$`, "O-CALCUL"], [r`$1250\ \text{J}$`, "O-UNITE"]],
      r`$E = \dfrac12KX_m^2 = \dfrac12 \times 25 \times 0{,}1^2 = 0{,}125\ \text{J}$, avec $X_m$ en mètres et au carré.`, "bac-d-2026-sn-pc-ex5"),
    q("osc-1-04", 1, r`Un solide de masse $m = 0{,}125\ \text{kg}$ est suspendu à un ressort vertical de raideur $K = 50\ \text{N/m}$ ($g = 10\ \text{m/s}^2$). De combien le ressort est-il allongé à l'équilibre ?`, r`$2{,}5\ \text{cm}$`, [[r`$40\ \text{cm}$`, "O-EQUILIBRE"], [r`$25\ \text{cm}$`, "O-UNITE"], [r`$0{,}25\ \text{cm}$`, "O-CALCUL"]],
      r`À l'équilibre, $K\Delta l = mg$, donc $\Delta l = \dfrac{0{,}125 \times 10}{50} = 0{,}025\ \text{m}$.`, "bac-d-2025-sc-pc-ex4"),
    q("osc-1-05", 1, r`Un oscillateur a pour équation horaire $x = 0{,}04\cos(10t)$ (SI). Que vaut sa vitesse au passage par la position d'équilibre ?`, r`$0{,}4\ \text{m/s}$ en valeur`, [[r`$0{,}004\ \text{m/s}$`, "O-VMAX"], [r`$4\ \text{m/s}$`, "O-VMAX"], [r`$40\ \text{m/s}$`, "O-UNITE"]],
      r`La vitesse est maximale en $O$ : $V_{max} = X_m\omega_0 = 0{,}04 \times 10 = 0{,}4\ \text{m/s}$.`, "bac-d-2020-sc-pc-ex3"),

    // ─── Niveau 2 : méthode ─────────────────────────────────────────────
    q("osc-2-01", 2, r`Un oscillateur de pulsation $\omega_0 = 10\ \text{rad/s}$ part de $x_0 = 2\ \text{cm}$ avec la vitesse $v_0 = \dfrac{\sqrt3}{5}\ \text{m/s}$. Que vaut son amplitude ?`, r`$4\ \text{cm}$`, [[r`$\approx 5{,}5\ \text{cm}$`, "O-AMPLI"], [r`$\approx 34{,}7\ \text{cm}$`, "O-AMPLI"], [r`$2\ \text{cm}$`, "O-AMPLI"]],
      r`$X_m = \sqrt{x_0^2 + \left(\dfrac{v_0}{\omega_0}\right)^2} = \sqrt{4 \times 10^{-4} + 12 \times 10^{-4}} = 0{,}04\ \text{m}$. L'amplitude n'est $x_0$ que si le solide part sans vitesse.`, "bac-d-2019-sn-pc-ex4"),
    q("osc-2-02", 2, r`Même oscillateur : $x = 0{,}04\cos(10t + \varphi)$, avec $x_0 = +2\ \text{cm}$ et $v_0 > 0$. Que vaut $\varphi$ ?`, r`$-\dfrac{\pi}{3}$`, [[r`$+\dfrac{\pi}{3}$`, "O-PHASE"], [r`$+\dfrac{2\pi}{3}$`, "O-PHASE"], [r`$\dfrac{\pi}{6}$`, "O-PHASE"]],
      r`$\cos\varphi = \dfrac{x_0}{X_m} = \dfrac12$, donc $\varphi = \pm\dfrac\pi3$ ; $v_0 = -X_m\omega_0\sin\varphi > 0$ impose $\sin\varphi < 0$.`, "bac-d-2019-sn-pc-ex4"),
    q("osc-2-03", 2, r`Une courbe $x(t)$ sinusoïdale a pour amplitude $6\ \text{cm}$ et pour pulsation $20\ \text{rad/s}$ ; à $t = 0$, $x = 0$ et $x$ commence à diminuer. Quelle est l'équation horaire ?`, r`$x = 0{,}06\cos\left(20t + \dfrac\pi2\right)$`, [[r`$x = 0{,}06\cos\left(20t - \dfrac\pi2\right)$`, "O-PHASE"], [r`$x = 0{,}06\cos(20t)$`, "O-PHASE"], [r`$x = 6\cos\left(20t + \dfrac\pi2\right)$`, "O-UNITE"]],
      r`$x(0) = 0$ donne $\cos\varphi = 0$ ; $x$ diminue, donc $v(0) = -X_m\omega\sin\varphi < 0$ et $\sin\varphi > 0$ : $\varphi = +\dfrac\pi2$.`),
    q("osc-2-04", 2, r`Un pendule élastique de raideur $K = 50\ \text{N/m}$ a pour période $T = \dfrac{\pi}{10}\ \text{s}$ ($\pi^2 \approx 10$). Que vaut la masse ?`, r`$0{,}125\ \text{kg}$`, [[r`$2{,}5\ \text{kg}$`, "O-PERIODE"], [r`$8\ \text{kg}$`, "O-OMEGA"], [r`$0{,}0125\ \text{kg}$`, "O-CALCUL"]],
      r`$T = 2\pi\sqrt{\dfrac mK}$ donne $m = \dfrac{KT^2}{4\pi^2} = \dfrac{50 \times \pi^2/100}{4\pi^2} = 0{,}125\ \text{kg}$.`, "bac-d-2025-sc-pc-ex4"),
    q("osc-2-05", 2, r`Un solide ($m = 0{,}25\ \text{kg}$, $K = 25\ \text{N/m}$) est en $x_0 = 6\ \text{cm}$ avec la vitesse $V_0 = 0{,}8\ \text{m/s}$. Que vaut l'amplitude de ses oscillations ?`, r`$10\ \text{cm}$`, [[r`$6\ \text{cm}$`, "O-AMPLI"], [r`$14\ \text{cm}$`, "O-AMPLI"], [r`$8\ \text{cm}$`, "O-ENERGIE"]],
      r`$E = \dfrac12Kx_0^2 + \dfrac12mV_0^2 = 0{,}045 + 0{,}08 = 0{,}125\ \text{J} = \dfrac12KX_m^2$, d'où $X_m = \sqrt{\dfrac{2 \times 0{,}125}{25}} = 0{,}1\ \text{m}$.`, "bac-d-2026-sn-pc-ex5"),

    // ─── Niveau 3 : exemple corrigé ─────────────────────────────────────
    q("osc-3-01", 3, r`Pour $m = 0{,}25\ \text{kg}$ et $K = 25\ \text{N/m}$, un élève écrit $T_0 = 2\pi\sqrt{\dfrac Km}$. Quelle est la bonne période ?`, r`$\dfrac\pi5 \approx 0{,}63\ \text{s}$`, [[r`$20\pi \approx 62{,}8\ \text{s}$`, "O-OMEGA"], [r`$0{,}1\ \text{s}$`, "O-PERIODE"], [r`$10\ \text{s}$`, "O-OMEGA"]],
      r`$T_0 = 2\pi\sqrt{\dfrac mK} = 2\pi\sqrt{0{,}01} = \dfrac{\pi}{5}\ \text{s}$. $10$ est la pulsation $\sqrt{K/m}$.`, "bac-d-2026-sn-pc-ex5"),
    q("osc-3-02", 3, r`Sur les diagrammes d'énergie d'un oscillateur de période propre $T_0$, un élève lit que $E_p$ varie avec la période $T_0$. Que faut-il corriger ?`, r`$E_p$ et $E_c$ varient avec la période $\dfrac{T_0}{2}$`, [[r`$E_p$ varie avec la période $2T_0$`, "O-ENERGIE"], [r`$E_p$ est constante`, "O-ENERGIE"], [r`Rien : $E_p$ varie avec la période $T_0$`, "O-ENERGIE"]],
      r`$E_p = \dfrac12KX_m^2\cos^2(\omega_0t + \varphi) = \dfrac14KX_m^2[1 + \cos(2\omega_0t + 2\varphi)]$ : sa pulsation est $2\omega_0$.`, "bac-d-2026-sn-pc-ex5"),
    q("osc-3-03", 3, r`Pour $x = 0{,}04\cos\left(10t - \dfrac\pi3\right)$ (SI), un élève écrit $v = 0{,}4\cos\left(10t - \dfrac\pi3\right)$. Quelle est la bonne expression ?`, r`$v = -0{,}4\sin\left(10t - \dfrac\pi3\right)$`, [[r`$v = 0{,}4\sin\left(10t - \dfrac\pi3\right)$`, "O-PHASE"], [r`$v = -0{,}004\sin\left(10t - \dfrac\pi3\right)$`, "O-VMAX"], [r`$v = -4\sin\left(10t - \dfrac\pi3\right)$`, "O-VMAX"]],
      r`On dérive : $v = \dot x = -X_m\omega_0\sin(\omega_0t + \varphi)$, avec $X_m\omega_0 = 0{,}4\ \text{m/s}$.`, "bac-d-2019-sn-pc-ex4"),
    q("osc-3-04", 3, r`Un oscillateur ($m = 0{,}2\ \text{kg}$) a l'énergie mécanique $E = 1{,}225 \times 10^{-2}\ \text{J}$. Pour sa vitesse en $O$, un élève écrit $V = \sqrt{\dfrac{2E}{K}}$ avec $K = 5\ \text{N/m}$. Quelle est la bonne valeur ?`, r`$\pm 0{,}35\ \text{m/s}$`, [[r`$\pm 0{,}07\ \text{m/s}$`, "O-ENERGIE"], [r`$\pm 0{,}12\ \text{m/s}$`, "O-CALCUL"], [r`$\pm 0{,}31\ \text{m/s}$`, "O-ENERGIE"]],
      r`En $O$, $x = 0$ : toute l'énergie est cinétique, $E = \dfrac12mV^2$, donc $V = \pm\sqrt{\dfrac{2E}{m}} = \pm 0{,}35\ \text{m/s}$.`, "bac-d-2022-sn-pc-ex3"),
    q("osc-3-05", 3, r`${C22} On trouve $X_m = 7\ \text{cm}$ et $\cos\varphi = \dfrac37$. Un élève écrit $\varphi \approx -1{,}128\ \text{rad}$. Quelle est la bonne phase ?`, r`$\varphi \approx +1{,}128\ \text{rad}$`, [[r`$\varphi \approx -1{,}128\ \text{rad}$`, "O-PHASE"], [r`$\varphi \approx 0{,}443\ \text{rad}$`, "O-PHASE"], [r`$\varphi \approx 2{,}01\ \text{rad}$`, "O-PHASE"]],
      r`$V_0 = -X_m\omega\sin\varphi < 0$ impose $\sin\varphi > 0$, donc $\varphi = +\arccos\dfrac37 \approx 1{,}128\ \text{rad}$.`, "bac-c-2022-sn-pc-ex3"),

    // ─── Niveau 4 : type bac D ──────────────────────────────────────────
    q("osc-4-01", 4, r`Un pendule élastique horizontal ($K = 10\ \text{N/m}$, $m = 100\ \text{g}$) est lâché sans vitesse à $4\ \text{cm}$ de l'équilibre. Que vaut son énergie mécanique ?`, r`$8 \times 10^{-3}\ \text{J}$`, [[r`$0{,}2\ \text{J}$`, "O-ENERGIE"], [r`$1{,}6 \times 10^{-2}\ \text{J}$`, "O-CALCUL"], [r`$80\ \text{J}$`, "O-UNITE"]],
      r`Lâché sans vitesse : $X_m = 0{,}04\ \text{m}$ et $E = \dfrac12KX_m^2 = \dfrac12 \times 10 \times 0{,}0016 = 8 \times 10^{-3}\ \text{J}$.`, "bac-d-2020-sc-pc-ex3"),
    q("osc-4-02", 4, r`Un oscillateur ($K = 50\ \text{N/m}$, $m = 500\ \text{g}$) part de $x_0 = 2\ \text{cm}$ avec $v_0 = \dfrac{\sqrt3}{5}\ \text{m/s}$. Que vaut son énergie mécanique ?`, r`$0{,}04\ \text{J}$`, [[r`$0{,}03\ \text{J}$`, "O-ENERGIE"], [r`$0{,}01\ \text{J}$`, "O-ENERGIE"], [r`$0{,}08\ \text{J}$`, "O-CALCUL"]],
      r`$E = \dfrac12Kx_0^2 + \dfrac12mv_0^2 = 0{,}01 + 0{,}5 \times 0{,}5 \times 0{,}12 = 0{,}01 + 0{,}03 = 0{,}04\ \text{J}$.`, "bac-d-2019-sn-pc-ex4"),
    q("osc-4-03", 4, r`Un solide de masse $m = 250\ \text{g}$ oscille au bout d'un ressort avec la période propre $T_0 = \dfrac\pi5\ \text{s}$. Que vaut la raideur ?`, r`$25\ \text{N/m}$`, [[r`$2{,}5\ \text{N/m}$`, "O-OMEGA"], [r`$100\ \text{N/m}$`, "O-PERIODE"], [r`$2{,}5 \times 10^{-3}\ \text{N/m}$`, "O-OMEGA"]],
      r`$K = m\omega_0^2 = m\left(\dfrac{2\pi}{T_0}\right)^2 = 0{,}25 \times 10^2 = 25\ \text{N/m}$. $100\ \text{N/m}$ vient de $\dfrac{T_0}{2}$ pris pour la période.`, "bac-d-2026-sn-pc-ex5"),
    q("osc-4-04", 4, r`À $t = 0$, l'énergie cinétique d'un solide de $250\ \text{g}$ vaut $80\ \text{mJ}$. Que vaut sa vitesse ?`, r`$0{,}8\ \text{m/s}$`, [[r`$0{,}64\ \text{m/s}$`, "O-CALCUL"], [r`$\approx 25{,}3\ \text{m/s}$`, "O-UNITE"], [r`$0{,}6\ \text{m/s}$`, "O-ENERGIE"]],
      r`$\dfrac12mV_0^2 = 0{,}08\ \text{J}$, donc $V_0 = \sqrt{\dfrac{2 \times 0{,}08}{0{,}25}} = 0{,}8\ \text{m/s}$. $0{,}6\ \text{m/s}$ viendrait des $45\ \text{mJ}$ de l'énergie potentielle.`, "bac-d-2026-sn-pc-ex5"),
    q("osc-4-05", 4, r`Une courbe $x(t)$ sinusoïdale indique une demi-période de $\dfrac{\pi}{20}\ \text{s}$. Que vaut la pulsation ?`, r`$20\ \text{rad/s}$`, [[r`$40\ \text{rad/s}$`, "O-PERIODE"], [r`$10\ \text{rad/s}$`, "O-PERIODE"], [r`$\dfrac{\pi}{10}\ \text{rad/s}$`, "O-OMEGA"]],
      r`$T = 2 \times \dfrac{\pi}{20} = \dfrac{\pi}{10}\ \text{s}$ et $\omega = \dfrac{2\pi}{T} = 20\ \text{rad/s}$.`, "bac-d-2025-sc-pc-ex4"),

    // ─── Niveau 5 : type bac C ──────────────────────────────────────────
    q("osc-5-01", 5, r`${C22} Que vaut l'amplitude des oscillations ?`, r`$7\ \text{cm}$`, [[r`$\approx 9{,}3\ \text{cm}$`, "O-AMPLI"], [r`$\approx 31{,}8\ \text{cm}$`, "O-AMPLI"], [r`$3\ \text{cm}$`, "O-AMPLI"]],
      r`$\omega = 5\ \text{rad/s}$ et $X_m = \sqrt{x_0^2 + \dfrac{V_0^2}{\omega^2}} = \sqrt{9 \times 10^{-4} + \dfrac{0{,}1}{25}} = 0{,}07\ \text{m}$.`, "bac-c-2022-sn-pc-ex3"),
    q("osc-5-02", 5, r`${C22} Que vaut l'énergie mécanique de l'oscillateur ?`, r`$1{,}225 \times 10^{-2}\ \text{J}$`, [[r`$10^{-2}\ \text{J}$`, "O-ENERGIE"], [r`$2{,}25 \times 10^{-3}\ \text{J}$`, "O-ENERGIE"], [r`$2{,}45 \times 10^{-2}\ \text{J}$`, "O-CALCUL"]],
      r`$E = \dfrac12mV_0^2 + \dfrac12Kx_0^2 = 10^{-2} + 2{,}25 \times 10^{-3} = 1{,}225 \times 10^{-2}\ \text{J}$ : il faut les deux énergies.`, "bac-c-2022-sn-pc-ex3"),
    q("osc-5-03", 5, r`${C22} Quelle est l'équation horaire du mouvement ?`, r`$x = 0{,}07\cos(5t + 1{,}128)$`, [[r`$x = 0{,}07\cos(5t - 1{,}128)$`, "O-PHASE"], [r`$x = 0{,}07\cos(25t + 1{,}128)$`, "O-OMEGA"], [r`$x = 0{,}03\cos(5t + 1{,}128)$`, "O-AMPLI"]],
      r`$\omega = \sqrt{\dfrac Km} = 5\ \text{rad/s}$, $X_m = 0{,}07\ \text{m}$, $\cos\varphi = \dfrac37$ avec $\sin\varphi > 0$ car $V_0 < 0$.`, "bac-c-2022-sn-pc-ex3"),
    q("osc-5-04", 5, r`${C22} L'énergie mécanique vaut $1{,}225 \times 10^{-2}\ \text{J}$. Que valent les vitesses au passage par la position d'équilibre ?`, r`$\pm 0{,}35\ \text{m/s}$`, [[r`$\pm 0{,}07\ \text{m/s}$`, "O-ENERGIE"], [r`$\pm 0{,}12\ \text{m/s}$`, "O-CALCUL"], [r`$\pm 0{,}31\ \text{m/s}$`, "O-ENERGIE"]],
      r`En $O$, $E = \dfrac12mV^2$, donc $V = \pm\sqrt{\dfrac{2E}{m}} = \pm\sqrt{0{,}1225} = \pm 0{,}35\ \text{m/s}$.`, "bac-c-2022-sn-pc-ex3"),
    q("osc-5-05", 5, r`${C22} L'énergie mécanique vaut $1{,}225 \times 10^{-2}\ \text{J}$. En quelles positions la vitesse s'annule-t-elle ?`, r`$x = \pm 7\ \text{cm}$`, [[r`$x = \pm 3\ \text{cm}$`, "O-AMPLI"], [r`$x = \pm 35\ \text{cm}$`, "O-ENERGIE"], [r`$x = \pm 0{,}49\ \text{cm}$`, "O-CALCUL"]],
      r`$V = 0$ : $E = \dfrac12Kx^2$, donc $x = \pm\sqrt{\dfrac{2E}{K}} = \pm 0{,}07\ \text{m}$, les élongations extrêmes.`, "bac-c-2022-sn-pc-ex3"),
  ],
  exercices,
};
