/**
 * Banque « bac blanc quotidien » : Champ magnétique, force de Laplace et
 * induction (physique-chimie, bac C et D).
 *
 * Banque DE DÉPART (voir complexes.ts). Niveau 4 : annales de bac D ;
 * niveau 5 : annales de bac C. Réponses recalculées par
 * scripts/qcm_checks/magnetisme_induction.py.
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

const CADRE = r`Un cadre rectangulaire vertical de $8\ \text{cm}$ sur $10\ \text{cm}$ ($m = 50\ \text{g}$), parcouru par $I = 3\ \text{A}$, est suspendu à un fil. Seule sa moitié inférieure, avec le côté horizontal $CD$ de $10\ \text{cm}$, est dans un champ $B = 0{,}4\ \text{T}$ perpendiculaire au cadre ; la force de Laplace sur $CD$ est dirigée vers le bas ($g = 10\ \text{N/kg}$).`;
const SPIRE22 = r`Le même cadre ($S = 8 \times 10^{-3}\ \text{m}^2$, résistance $r = 2\ \Omega$), sans courant, est entièrement plongé dans un champ perpendiculaire à son plan. Ce champ reste à $-2\ \text{mT}$ de $0$ à $5\ \text{ms}$, croît linéairement de $-2\ \text{mT}$ à $4\ \text{mT}$ entre $5$ et $15\ \text{ms}$, puis décroît linéairement jusqu'à $-2\ \text{mT}$ à $20\ \text{ms}$.`;

const exercices: ExerciceEcrit[] = [
  {
    id: "mag-ecrit-01",
    titre: "Flux et f.é.m. dans une spire",
    source: "bac-d-2023-sn-pc-ex5",
    difficulte: 1,
    enonce: r`On place à l'intérieur d'une bobine longue une spire carrée de côté $a = 10\ \text{cm}$, dont le plan est perpendiculaire au champ $\vec B$ de la bobine. La spire est orientée de sorte que sa normale ait le sens de $\vec B$.

**1.** La bobine crée un champ constant $B = 2\ \text{T}$. Exprimer le flux $\Phi$ à travers la spire en fonction de $B$ et de $a$, et le calculer.

**2.** Le champ varie maintenant : il décroît linéairement de $3\ \text{T}$ à $t = 0$ jusqu'à $0$ à $t = 6\ \text{s}$, croît linéairement jusqu'à $3\ \text{T}$ à $t = 8\ \text{s}$, puis décroît linéairement jusqu'à $0$ à $t = 12\ \text{s}$.

**2.1.** Quel phénomène apparaît dans la spire ? Justifier.

**2.2.** Exprimer $B(t)$ puis calculer la f.é.m. induite dans chaque intervalle.`,
    corrige: r`**1.** $\Phi = BS\cos 0 = Ba^2 = 2 \times 0{,}1^2 = 2 \times 10^{-2}\ \text{Wb}$.

**2.1.** Le flux à travers la spire varie : c'est l'induction électromagnétique, une f.é.m. induite apparaît.

**2.2.** $e = -\dfrac{d\Phi}{dt} = -a^2\dfrac{dB}{dt}$, avec $a^2 = 10^{-2}\ \text{m}^2$.

- $[0\ ;\ 6\ \text{s}]$ : $B = -0{,}5t + 3$ et $e = 5 \times 10^{-3}\ \text{V}$.
- $[6\ ;\ 8\ \text{s}]$ : $B = 1{,}5t - 9$ et $e = -1{,}5 \times 10^{-2}\ \text{V}$.
- $[8\ ;\ 12\ \text{s}]$ : $B = -0{,}75t + 9$ et $e = 7{,}5 \times 10^{-3}\ \text{V}$.`,
    bareme: [
      { question: "1", critere: "Φ = Ba² = 2 × 10⁻² Wb", points: 1 },
      { question: "2.1", critere: "Variation du flux, donc induction", points: 0.5 },
      { question: "2.2", critere: "Trois expressions de B(t) et trois valeurs de e avec leur signe", points: 2 },
    ],
    relu: false,
  },
  {
    id: "mag-ecrit-02",
    titre: "Tige sur des rails : Laplace puis induction",
    source: "bac-d-2024-sn-pc-ex4",
    difficulte: 2,
    enonce: r`Les frottements sont négligeables ; $g = 10\ \text{N/kg}$. Deux rails horizontaux parallèles, reliés à un générateur, portent une tige $MN$ de cuivre ($m = 25\ \text{g}$, $\ell = 10\ \text{cm}$) qui reste perpendiculaire aux rails. L'ensemble est dans un champ vertical $B = 0{,}8\ \text{T}$.

**1.** On ferme l'interrupteur à $t = 0$, la tige étant immobile. En négligeant l'induction, déterminer la nature du mouvement. En déduire l'intensité du courant si la vitesse vaut $V = 1{,}6\ \text{m/s}$ après $4\ \text{cm}$.

**2.** On attache le milieu de la tige à un ressort horizontal de raideur $K = 40\ \text{N/m}$, parallèle aux rails. Calculer l'allongement du ressort à l'équilibre.

**3.** On remplace le générateur par un fil de résistance $R = 2\ \Omega$ et on enlève le ressort. On déplace la tige, de résistance $r = 1\ \Omega$, à la vitesse constante $V = 6\ \text{m/s}$. Calculer la f.é.m. induite et l'intensité du courant induit.`,
    corrige: r`**1.** Le poids et la réaction se compensent ; la force de Laplace, horizontale et parallèle aux rails, vaut $F = I\ell B$, constante. $F = ma$ donne $a = \dfrac{I\ell B}{m}$ constante : mouvement rectiligne uniformément accéléré. Partant du repos, $V^2 = 2ax$, d'où $I = \dfrac{mV^2}{2x\ell B} = \dfrac{0{,}025 \times 2{,}56}{2 \times 0{,}04 \times 0{,}1 \times 0{,}8} = 10\ \text{A}$.

**2.** À l'équilibre, $Kx = I\ell B$, d'où $x = \dfrac{10 \times 0{,}1 \times 0{,}8}{40} = 0{,}02\ \text{m} = 2\ \text{cm}$.

**3.** La surface du circuit varie de $\ell V$ par seconde : $|e| = B\ell V = 0{,}8 \times 0{,}1 \times 6 = 0{,}48\ \text{V}$ et $i = \dfrac{e}{R + r} = \dfrac{0{,}48}{3} = 0{,}16\ \text{A}$. D'après la loi de Lenz, la force de Laplace due à ce courant s'oppose au déplacement de la tige.`,
    bareme: [
      { question: "1", critere: "Bilan des forces, a constante, MRUA, I = 10 A", points: 2 },
      { question: "2", critere: "Kx = IℓB, x = 2 cm", points: 1 },
      { question: "3", critere: "e = BℓV = 0,48 V, i = e/(R + r) = 0,16 A", points: 1.5 },
    ],
    relu: false,
  },
  {
    id: "mag-ecrit-03",
    titre: "Cadre dans un champ : équilibre puis courant induit",
    source: "bac-c-2022-sn-pc-ex4",
    difficulte: 3,
    enonce: r`${CADRE}

**1.** Donner les caractéristiques de la force électromagnétique sur le côté $CD$.

**2.** Calculer la tension du fil à l'équilibre.

**3.** On coupe le courant et on immobilise le cadre, entièrement plongé dans un champ perpendiculaire à son plan. Ce champ reste à $-2\ \text{mT}$ de $0$ à $5\ \text{ms}$, croît linéairement jusqu'à $4\ \text{mT}$ à $15\ \text{ms}$, puis décroît linéairement jusqu'à $-2\ \text{mT}$ à $20\ \text{ms}$.

**3.1.** Exprimer $B(t)$ sur chaque intervalle.

**3.2.** En déduire le flux, puis la f.é.m. induite.

**3.3.** Calculer l'intensité du courant induit si la résistance du cadre vaut $r = 2\ \Omega$.`,
    corrige: r`**1.** $\vec F = I\,\overrightarrow{CD} \wedge \vec B$ : appliquée au milieu de $CD$, verticale, vers le bas, de valeur $F = I \cdot CD \cdot B = 3 \times 0{,}1 \times 0{,}4 = 0{,}12\ \text{N}$. Les forces sur les parties plongées des côtés verticaux se compensent.

**2.** $T = mg + F = 0{,}5 + 0{,}12 = 0{,}62\ \text{N}$.

**3.1.** $B_1 = -2 \times 10^{-3}\ \text{T}$ ; $B_2 = 0{,}6t - 5 \times 10^{-3}$ ; $B_3 = -1{,}2t + 22 \times 10^{-3}$ ($t$ en s, $B$ en T).

**3.2.** $\Phi = BS$ avec $S = 8 \times 10^{-3}\ \text{m}^2$, et $e = -\dfrac{d\Phi}{dt}$ : $e_1 = 0$, $e_2 = -8 \times 10^{-3} \times 0{,}6 = -4{,}8 \times 10^{-3}\ \text{V}$, $e_3 = 8 \times 10^{-3} \times 1{,}2 = 9{,}6 \times 10^{-3}\ \text{V}$.

**3.3.** $i = \dfrac er$ : $i_1 = 0$, $i_2 = -2{,}4 \times 10^{-3}\ \text{A}$, $i_3 = 4{,}8 \times 10^{-3}\ \text{A}$.`,
    bareme: [
      { question: "1", critere: "Point d'application, direction, sens, F = 0,12 N", points: 1 },
      { question: "2", critere: "T = mg + F = 0,62 N", points: 0.5 },
      { question: "3.1", critere: "Trois expressions de B(t)", points: 1 },
      { question: "3.2", critere: "Flux puis e = −dΦ/dt sur chaque intervalle", points: 1 },
      { question: "3.3", critere: "i = e/r avec le signe", points: 1 },
    ],
    relu: false,
  },
];

export const MAGNETISME_INDUCTION: ChapitreBanque = {
  id: "magnetisme-induction",
  nom: "Force de Laplace et induction",
  matiere: "pc",
  series: "C et D",
  filieres: ["C", "D"],
  niveaux: {
    1: { titre: "Cours", description: "Force de Laplace, flux, lois de Faraday et de Lenz, auto-induction." },
    2: { titre: "Méthode", description: "Équilibre d'une tige, f.é.m. depuis une courbe, inductance." },
    3: { titre: "Exemple corrigé", description: "Trouver l'étape fausse dans une correction." },
    4: { titre: "Type bac D", description: "Exercices de rails, de cadres et de spires des annales de bac D." },
    5: { titre: "Type bac C", description: "Exercices de Laplace et d'induction des annales de bac C." },
  },
  erreurs: [
    { id: "M-LAPLACE", nom: "Force de Laplace mal calculée", conseil: r`$F = I\ell B\sin\alpha$, avec $\ell$ la seule longueur PLONGÉE dans le champ et $\alpha$ l'angle entre le conducteur et $\vec B$.` },
    { id: "M-SENS", nom: "Sens de la force ou du courant faux", conseil: r`$\vec F = I\vec\ell \wedge \vec B$ (règle de la main droite). Projeter chaque force avec son signe.` },
    { id: "M-FLUX", nom: "Flux mal calculé", conseil: r`$\Phi = NBS\cos\theta$, avec $\theta = (\vec B, \vec n)$ et $S$ en $\text{m}^2$ ; ne pas oublier $N$ ni $S$.` },
    { id: "M-FARADAY", nom: "Signe de la loi de Faraday oublié", conseil: r`$e = -\dfrac{d\Phi}{dt}$ : un flux qui augmente donne une f.é.m. négative.` },
    { id: "M-LENZ", nom: "Loi de Lenz mal appliquée", conseil: "Le courant induit s'oppose à la VARIATION du flux (à la cause), pas au champ lui-même." },
    { id: "M-AUTO", nom: "Auto-induction mal écrite", conseil: r`$\Phi_p = Li$ et $e = -L\dfrac{di}{dt}$ ; aux bornes d'une bobine, $u = ri + L\dfrac{di}{dt}$.` },
    { id: "M-SOLENOIDE", nom: "Formule du solénoïde fausse", conseil: r`$B = \mu_0\dfrac{N}{l}I$ et $L = \mu_0\dfrac{N^2S}{l}$ : $N$ au carré dans l'inductance.` },
    { id: "M-EQUILIBRE", nom: "Bilan des forces incomplet", conseil: "À l'équilibre, écrire TOUTES les forces (poids, tension, Laplace) et projeter sur un axe." },
    { id: "M-UNITE", nom: "Erreur d'unité", conseil: "Longueurs en m, surfaces en m², champs en T, temps en s." },
    { id: "M-CALCUL", nom: "Erreur de calcul", conseil: "Refaire le calcul en vérifiant la résistance totale et les puissances de 10." },
  ],
  qcm: [
    // ─── Niveau 1 : cours ────────────────────────────────────────────────
    q("mag-1-01", 1, r`Une tige de $5\ \text{cm}$ parcourue par $I = 2\ \text{A}$ est perpendiculaire à un champ $B = 0{,}5\ \text{T}$. Que vaut la force de Laplace ?`, r`$0{,}05\ \text{N}$`, [[r`$5\ \text{N}$`, "M-UNITE"], [r`$0{,}2\ \text{N}$`, "M-LAPLACE"], [r`$0{,}025\ \text{N}$`, "M-CALCUL"]],
      r`$F = I\ell B = 2 \times 0{,}05 \times 0{,}5 = 0{,}05\ \text{N}$, avec $\ell$ en mètres.`),
    q("mag-1-02", 1, r`Une spire carrée de $10\ \text{cm}$ de côté est perpendiculaire à un champ $B = 2\ \text{T}$, sa normale ayant le sens de $\vec B$. Que vaut le flux ?`, r`$2 \times 10^{-2}\ \text{Wb}$`, [[r`$0{,}2\ \text{Wb}$`, "M-FLUX"], [r`$200\ \text{Wb}$`, "M-UNITE"], [r`$0\ \text{Wb}$`, "M-FLUX"]],
      r`$\Phi = BS\cos 0 = Ba^2 = 2 \times 0{,}01 = 2 \times 10^{-2}\ \text{Wb}$. Le flux est nul quand $\vec B$ est parallèle au plan de la spire.`, "bac-d-2023-sn-pc-ex5"),
    q("mag-1-03", 1, r`Quelle relation donne la f.é.m. induite dans un circuit traversé par un flux $\Phi(t)$ ?`, r`$e = -\dfrac{d\Phi}{dt}$`, [[r`$e = \dfrac{d\Phi}{dt}$`, "M-FARADAY"], [r`$e = -\dfrac{\Phi}{t}$`, "M-FARADAY"], [r`$e = -L\Phi$`, "M-AUTO"]],
      r`Loi de Faraday : la f.é.m. vaut l'opposé de la dérivée du flux. Le signe moins traduit la loi de Lenz.`),
    q("mag-1-04", 1, r`Un solénoïde long de $50\ \text{cm}$ compte $1000$ spires et est parcouru par $2\ \text{A}$ ($\mu_0 = 4\pi \times 10^{-7}$ SI). Que vaut le champ en son centre ?`, r`$\approx 5{,}0 \times 10^{-3}\ \text{T}$`, [[r`$\approx 1{,}3 \times 10^{-3}\ \text{T}$`, "M-SOLENOIDE"], [r`$\approx 2{,}5 \times 10^{-3}\ \text{T}$`, "M-CALCUL"], [r`$\approx 5{,}0 \times 10^{-6}\ \text{T}$`, "M-SOLENOIDE"]],
      r`$B = \mu_0\dfrac{N}{l}I = 4\pi \times 10^{-7} \times \dfrac{1000}{0{,}5} \times 2 \approx 5{,}0 \times 10^{-3}\ \text{T}$.`),
    q("mag-1-05", 1, r`On approche le pôle nord d'un aimant d'une bobine fermée. Que se passe-t-il ?`, r`La face de la bobine tournée vers l'aimant devient une face nord et le repousse`, [[r`La face tournée vers l'aimant devient une face sud et l'attire`, "M-LENZ"], [r`Aucun courant n'apparaît tant que l'aimant ne touche pas la bobine`, "M-FARADAY"], [r`Le courant induit garde le même sens quand on éloigne l'aimant`, "M-LENZ"]],
      r`Le flux augmente ; le courant induit s'oppose à cette augmentation, donc à l'approche de l'aimant : la bobine présente une face nord.`),

    // ─── Niveau 2 : méthode ─────────────────────────────────────────────
    q("mag-2-01", 2, r`Une tige ($\ell = 10\ \text{cm}$, $I = 1\ \text{A}$) est sur des rails horizontaux dans un champ vertical $B = 1\ \text{T}$. Un fil horizontal passant sur une poulie la retient par un poids marqué de masse $M$ ($g = 10\ \text{m/s}^2$). Que vaut $M$ à l'équilibre ?`, r`$10\ \text{g}$`, [[r`$1\ \text{kg}$`, "M-EQUILIBRE"], [r`$100\ \text{g}$`, "M-CALCUL"], [r`$1\ \text{g}$`, "M-CALCUL"]],
      r`Le poids de la tige et la réaction se compensent ; la tension compense la force de Laplace : $Mg = I\ell B$, d'où $M = \dfrac{0{,}1}{10} = 0{,}01\ \text{kg}$.`, "bac-c-2023-sc-pc-ex4"),
    q("mag-2-02", 2, r`Une bobine de $1000$ spires de $10\ \text{cm}^2$ crée en son centre $B = 1{,}25 \times 10^{-3}\ \text{T}$ quand elle est parcourue par $1\ \text{A}$. Que vaut son inductance ?`, r`$1{,}25\ \text{mH}$`, [[r`$12{,}5\ \text{mH}$`, "M-UNITE"], [r`$1{,}25\ \mu\text{H}$`, "M-FLUX"], [r`$800\ \text{H}$`, "M-AUTO"]],
      r`$\Phi_p = NBS = 1000 \times 1{,}25 \times 10^{-3} \times 10^{-3} = 1{,}25 \times 10^{-3}\ \text{Wb}$ et $L = \dfrac{\Phi_p}{I} = 1{,}25\ \text{mH}$.`, "bac-c-2013-sc-pc-ex4"),
    q("mag-2-03", 2, r`Une spire de surface $10^{-2}\ \text{m}^2$, perpendiculaire au champ, voit $B$ décroître linéairement de $3\ \text{T}$ à $0$ en $6\ \text{s}$. Que vaut la f.é.m. induite ?`, r`$5 \times 10^{-3}\ \text{V}$`, [[r`$-5 \times 10^{-3}\ \text{V}$`, "M-FARADAY"], [r`$0{,}5\ \text{V}$`, "M-FLUX"], [r`$3 \times 10^{-2}\ \text{V}$`, "M-CALCUL"]],
      r`$\dfrac{dB}{dt} = -0{,}5\ \text{T/s}$ et $e = -S\dfrac{dB}{dt} = -10^{-2} \times (-0{,}5) = 5 \times 10^{-3}\ \text{V}$ : le flux diminue, $e$ est positive.`, "bac-d-2023-sn-pc-ex5"),
    q("mag-2-04", 2, r`Dans une bobine d'inductance $L = 0{,}1\ \text{H}$, l'intensité croît linéairement de $-5\ \text{A}$ à $5\ \text{A}$ en $8\ \text{s}$. Que vaut la f.é.m. d'auto-induction ?`, r`$-0{,}125\ \text{V}$`, [[r`$+0{,}125\ \text{V}$`, "M-FARADAY"], [r`$-1{,}25\ \text{V}$`, "M-AUTO"], [r`$-0{,}5\ \text{V}$`, "M-CALCUL"]],
      r`$\dfrac{di}{dt} = \dfrac{10}{8} = 1{,}25\ \text{A/s}$ et $e = -L\dfrac{di}{dt} = -0{,}125\ \text{V}$.`, "bac-c-2025-sn-pc-ex4"),
    q("mag-2-05", 2, r`Une tige de résistance $R = 2\ \Omega$ glisse à $V = 6\ \text{m/s}$ sur des rails distants de $10\ \text{cm}$, reliés par un fil sans résistance, dans un champ $B = 0{,}4\ \text{T}$ perpendiculaire aux rails. Que vaut le courant induit ?`, r`$0{,}12\ \text{A}$`, [[r`$0{,}08\ \text{A}$`, "M-CALCUL"], [r`$0{,}24\ \text{A}$`, "M-CALCUL"], [r`$12\ \text{A}$`, "M-UNITE"]],
      r`$e = BdV = 0{,}4 \times 0{,}1 \times 6 = 0{,}24\ \text{V}$ ; la seule résistance est celle de la tige : $i = \dfrac{0{,}24}{2} = 0{,}12\ \text{A}$.`, "bac-d-2026-sn-pc-ex5"),

    // ─── Niveau 3 : exemple corrigé ─────────────────────────────────────
    q("mag-3-01", 3, r`Un fil parcouru par $2\ \text{A}$ est placé PARALLÈLEMENT à un champ $B = 0{,}5\ \text{T}$ sur $10\ \text{cm}$. Un élève écrit $F = I\ell B = 0{,}1\ \text{N}$. Que faut-il corriger ?`, r`$F = 0$ : le fil est parallèle à $\vec B$`, [[r`Rien : $F = 0{,}1\ \text{N}$`, "M-LAPLACE"], [r`$F = 10\ \text{N}$`, "M-UNITE"], [r`$F = 0{,}4\ \text{N}$`, "M-LAPLACE"]],
      r`$F = I\ell B\sin\alpha$ avec $\alpha = 0$ : la force de Laplace est nulle.`),
    q("mag-3-02", 3, r`${CADRE} Un élève écrit pour la tension du fil $T = mg - F$. Quelle est la bonne valeur ?`, r`$0{,}62\ \text{N}$`, [[r`$0{,}38\ \text{N}$`, "M-SENS"], [r`$0{,}5\ \text{N}$`, "M-EQUILIBRE"], [r`$0{,}74\ \text{N}$`, "M-LAPLACE"]],
      r`$F = I \cdot CD \cdot B = 0{,}12\ \text{N}$ vers le bas, comme le poids : $T = mg + F = 0{,}5 + 0{,}12 = 0{,}62\ \text{N}$.`, "bac-c-2022-sn-pc-ex4"),
    q("mag-3-03", 3, r`Une bobine a un flux propre $\Phi_p = 1{,}25 \times 10^{-3}\ \text{Wb}$ qui s'annule linéairement à l'ouverture, avec une f.é.m. $e = 5\ \text{V}$. Un élève écrit $\Delta t = \dfrac{e}{\Phi_p}$. Quelle est la bonne durée ?`, r`$2{,}5 \times 10^{-4}\ \text{s}$`, [[r`$4000\ \text{s}$`, "M-FARADAY"], [r`$0{,}25\ \text{s}$`, "M-UNITE"], [r`$6{,}25 \times 10^{-3}\ \text{s}$`, "M-CALCUL"]],
      r`$|e| = \dfrac{\Phi_p}{\Delta t}$, donc $\Delta t = \dfrac{\Phi_p}{e} = \dfrac{1{,}25 \times 10^{-3}}{5} = 2{,}5 \times 10^{-4}\ \text{s}$.`, "bac-c-2013-sc-pc-ex4"),
    q("mag-3-04", 3, r`Un élève écrit : « d'après la loi de Lenz, le champ créé par le courant induit est toujours opposé au champ extérieur ». Que faut-il corriger ?`, r`Il s'oppose à la VARIATION du flux : de même sens que le champ extérieur si ce flux diminue`, [[r`Rien, la phrase est juste`, "M-LENZ"], [r`Il a toujours le même sens que le champ extérieur`, "M-LENZ"], [r`Il est toujours perpendiculaire au champ extérieur`, "M-LENZ"]],
      r`Le courant induit s'oppose à la cause qui le crée : si le flux diminue, il le renforce ; s'il augmente, il le diminue.`, "bac-c-2013-sc-pc-ex4"),
    q("mag-3-05", 3, r`Une bobine ($r = 1\ \Omega$, $L = 0{,}1\ \text{H}$) est parcourue par $i = 1{,}25t - 5$ (A) entre $0$ et $8\ \text{s}$. Pour $u_{AB}$ à $t = 4\ \text{s}$, un élève écrit $u_{AB} = ri = 0$. Quelle est la bonne valeur ?`, r`$0{,}125\ \text{V}$`, [[r`$0\ \text{V}$`, "M-AUTO"], [r`$-0{,}125\ \text{V}$`, "M-FARADAY"], [r`$5\ \text{V}$`, "M-CALCUL"]],
      r`$u_{AB} = ri + L\dfrac{di}{dt} = 1 \times 0 + 0{,}1 \times 1{,}25 = 0{,}125\ \text{V}$ : le terme d'auto-induction ne disparaît pas quand $i = 0$.`, "bac-c-2025-sn-pc-ex4"),

    // ─── Niveau 4 : type bac D ──────────────────────────────────────────
    q("mag-4-01", 4, r`Une tige ($m = 25\ \text{g}$, $\ell = 10\ \text{cm}$), partie du repos sur des rails horizontaux dans un champ vertical $B = 0{,}8\ \text{T}$, atteint $V = 1{,}6\ \text{m/s}$ après $4\ \text{cm}$ (induction négligée). Que vaut l'intensité du courant ?`, r`$10\ \text{A}$`, [[r`$20\ \text{A}$`, "M-CALCUL"], [r`$6{,}25\ \text{A}$`, "M-CALCUL"], [r`$0{,}1\ \text{A}$`, "M-UNITE"]],
      r`$a = \dfrac{I\ell B}{m}$ constante et $V^2 = 2ax$, d'où $I = \dfrac{mV^2}{2x\ell B} = \dfrac{0{,}025 \times 2{,}56}{2 \times 0{,}04 \times 0{,}08} = 10\ \text{A}$.`, "bac-d-2024-sn-pc-ex4"),
    q("mag-4-02", 4, r`Une tige horizontale qui glisse sur des rails verticaux ($m = 34\ \text{g}$) subit une force de Laplace de $0{,}16\ \text{N}$ vers le bas. Un ressort de raideur $25\ \text{N/m}$, fixé au sol, la maintient en équilibre ($g = 10\ \text{m/s}^2$). De combien est-il comprimé ?`, r`$2\ \text{cm}$`, [[r`$1{,}36\ \text{cm}$`, "M-EQUILIBRE"], [r`$0{,}72\ \text{cm}$`, "M-SENS"], [r`$0{,}64\ \text{cm}$`, "M-EQUILIBRE"]],
      r`Le poids et la force de Laplace sont vers le bas : $K\Delta l = mg + F = 0{,}34 + 0{,}16$, d'où $\Delta l = \dfrac{0{,}5}{25} = 0{,}02\ \text{m}$.`, "bac-d-2026-sn-pc-ex5"),
    q("mag-4-03", 4, r`Une tige de résistance $r = 1\ \Omega$ ($\ell = 10\ \text{cm}$) glisse à $6\ \text{m/s}$ sur des rails fermés par un fil de résistance $R = 2\ \Omega$, dans un champ $B = 0{,}8\ \text{T}$ perpendiculaire aux rails. Que vaut le courant induit ?`, r`$0{,}16\ \text{A}$`, [[r`$0{,}24\ \text{A}$`, "M-CALCUL"], [r`$0{,}48\ \text{A}$`, "M-CALCUL"], [r`$16\ \text{A}$`, "M-UNITE"]],
      r`$e = B\ell V = 0{,}48\ \text{V}$ et $i = \dfrac{e}{R + r} = \dfrac{0{,}48}{3} = 0{,}16\ \text{A}$ : les deux résistances sont en série.`, "bac-d-2024-sn-pc-ex4"),
    q("mag-4-04", 4, r`Une spire de surface $10^{-2}\ \text{m}^2$, perpendiculaire au champ, voit $B$ croître linéairement de $0$ à $3\ \text{T}$ entre $t = 6\ \text{s}$ et $t = 8\ \text{s}$. Que vaut la f.é.m. induite ?`, r`$-1{,}5 \times 10^{-2}\ \text{V}$`, [[r`$+1{,}5 \times 10^{-2}\ \text{V}$`, "M-FARADAY"], [r`$-1{,}5\ \text{V}$`, "M-FLUX"], [r`$-3 \times 10^{-2}\ \text{V}$`, "M-CALCUL"]],
      r`$\dfrac{dB}{dt} = \dfrac{3}{2} = 1{,}5\ \text{T/s}$ et $e = -S\dfrac{dB}{dt} = -1{,}5 \times 10^{-2}\ \text{V}$ : le flux augmente, $e$ est négative.`, "bac-d-2023-sn-pc-ex5"),
    q("mag-4-05", 4, r`Un cadre de $1000$ spires carrées ($a = 5\ \text{cm}$, $M = 50\ \text{g}$), parcouru par $1\ \text{A}$, pend à un ressort de raideur $50\ \text{N/m}$. Seul son côté inférieur est dans un champ $B = 0{,}1\ \text{T}$, et la force de Laplace y est dirigée vers le bas ($g = 10\ \text{N/kg}$). Que vaut l'allongement du ressort ?`, r`$11\ \text{cm}$`, [[r`$1\ \text{cm}$`, "M-EQUILIBRE"], [r`$1{,}01\ \text{cm}$`, "M-LAPLACE"], [r`$9\ \text{cm}$`, "M-SENS"]],
      r`$F = NIaB = 1000 \times 1 \times 0{,}05 \times 0{,}1 = 5\ \text{N}$ ; $K\Delta l = Mg + F = 5{,}5\ \text{N}$, d'où $\Delta l = 0{,}11\ \text{m}$. Les $N$ brins comptent tous.`, "bac-d-2025-sc-pc-ex4"),

    // ─── Niveau 5 : type bac C ──────────────────────────────────────────
    q("mag-5-01", 5, r`${CADRE} Que vaut la force de Laplace sur le côté $CD$ ?`, r`$0{,}12\ \text{N}$`, [[r`$0{,}096\ \text{N}$`, "M-LAPLACE"], [r`$12\ \text{N}$`, "M-UNITE"], [r`$0{,}24\ \text{N}$`, "M-LAPLACE"]],
      r`$F = I \cdot CD \cdot B = 3 \times 0{,}1 \times 0{,}4 = 0{,}12\ \text{N}$. Les forces sur les côtés verticaux plongés se compensent.`, "bac-c-2022-sn-pc-ex4"),
    q("mag-5-02", 5, r`${SPIRE22} Que vaut la f.é.m. induite entre $5$ et $15\ \text{ms}$ ?`, r`$-4{,}8 \times 10^{-3}\ \text{V}$`, [[r`$+4{,}8 \times 10^{-3}\ \text{V}$`, "M-FARADAY"], [r`$-2{,}4 \times 10^{-3}\ \text{V}$`, "M-CALCUL"], [r`$-0{,}6\ \text{V}$`, "M-FLUX"]],
      r`$\dfrac{dB}{dt} = \dfrac{6 \times 10^{-3}}{10 \times 10^{-3}} = 0{,}6\ \text{T/s}$ et $e = -S\dfrac{dB}{dt} = -8 \times 10^{-3} \times 0{,}6 = -4{,}8 \times 10^{-3}\ \text{V}$.`, "bac-c-2022-sn-pc-ex4"),
    q("mag-5-03", 5, r`${SPIRE22} Que vaut le courant induit entre $15$ et $20\ \text{ms}$ ?`, r`$4{,}8 \times 10^{-3}\ \text{A}$`, [[r`$9{,}6 \times 10^{-3}\ \text{A}$`, "M-CALCUL"], [r`$-4{,}8 \times 10^{-3}\ \text{A}$`, "M-FARADAY"], [r`$1{,}92 \times 10^{-2}\ \text{A}$`, "M-CALCUL"]],
      r`$\dfrac{dB}{dt} = -1{,}2\ \text{T/s}$, $e = 9{,}6 \times 10^{-3}\ \text{V}$ et $i = \dfrac er = 4{,}8 \times 10^{-3}\ \text{A}$.`, "bac-c-2022-sn-pc-ex4"),
    q("mag-5-04", 5, r`Une tige ($m = 30\ \text{g}$, $\ell = 10\ \text{cm}$, $I = 1\ \text{A}$) glisse sans frottement sur des rails inclinés de $25^\circ$, dans un champ VERTICAL $B = 1\ \text{T}$ ; la force de Laplace, horizontale, est dirigée vers le haut de la pente ($g = 10\ \text{m/s}^2$, induction négligée). Que vaut l'accélération de la tige vers le bas ?`, r`$\approx 1{,}2\ \text{m/s}^2$`, [[r`$\approx 4{,}2\ \text{m/s}^2$`, "M-EQUILIBRE"], [r`$\approx 0{,}89\ \text{m/s}^2$`, "M-LAPLACE"], [r`$\approx 7{,}3\ \text{m/s}^2$`, "M-SENS"]],
      r`Sur l'axe des rails vers le bas : $ma = mg\sin\alpha - I\ell B\cos\alpha = 0{,}127 - 0{,}091$, d'où $a \approx 1{,}2\ \text{m/s}^2$. La force horizontale se projette avec $\cos\alpha$.`, "bac-c-2023-sc-pc-ex4"),
    q("mag-5-05", 5, r`Un solénoïde de $40\ \text{cm}$, de diamètre $10\ \text{cm}$, compte $2000$ spires ($\mu_0 = 4\pi \times 10^{-7}$ SI, $\pi^2 \approx 10$). Que vaut son inductance ?`, r`$\approx 0{,}1\ \text{H}$`, [[r`$\approx 5 \times 10^{-5}\ \text{H}$`, "M-SOLENOIDE"], [r`$\approx 0{,}4\ \text{H}$`, "M-FLUX"], [r`$\approx 10^{-3}\ \text{H}$`, "M-UNITE"]],
      r`$L = \mu_0\dfrac{N^2S}{l}$ avec $S = \pi\dfrac{d^2}{4} = \pi \times 2{,}5 \times 10^{-3}\ \text{m}^2$ : $L = \dfrac{4\pi^2 \times 10^{-7} \times 4 \times 10^6 \times 2{,}5 \times 10^{-3}}{0{,}4} \approx 0{,}1\ \text{H}$.`, "bac-c-2025-sn-pc-ex4"),
  ],
  exercices,
};
