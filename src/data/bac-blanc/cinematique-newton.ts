/**
 * Banque « bac blanc quotidien » : Cinématique et lois de Newton
 * (physique-chimie, bac C et D).
 *
 * Banque DE DÉPART (voir complexes.ts). Niveau 4 : annales de bac D ;
 * niveau 5 : annales de bac C. Réponses recalculées par
 * scripts/qcm_checks/cinematique_newton.py.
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

const exercices: ExerciceEcrit[] = [
  {
    id: "nwt-ecrit-01",
    titre: "Plan incliné avec frottement, puis chute",
    source: "bac-d-2022-sc-pc-ex3",
    difficulte: 1,
    enonce: r`On prend $g = 10\ \text{m/s}^2$, $\sin 15^\circ \approx 0{,}259$ et $\cos 15^\circ \approx 0{,}966$.

Un point matériel $M$ de masse $m = 50\ \text{g}$ est lancé du point $O$ vers le haut d'un plan incliné de $15^\circ$ sur l'horizontale, avec $V_0 = 3\ \text{m/s}$. Le plan a pour longueur $OA = 1\ \text{m}$.

**1.1.** Sans frottement, avec quelle vitesse $V_A$ arrive-t-il en $A$ ?

**1.2.** En réalité, $V'_A = 1\ \text{m/s}$. Calculer l'intensité de la force de frottement $f$, constante et parallèle à $OA$.

**2.** En $A$, le mobile quitte le plan avec $V'_A = 1\ \text{m/s}$. Le repère $(A; x, y)$ a $Ax$ horizontal et $Ay$ vertical vers le haut ; $H$, au sol, est à la verticale de $A$ ; $O$ est au niveau du sol.

**2.1.** Établir l'équation de la trajectoire.

**2.2.** Calculer la distance $HD$, où $D$ est le point de chute au sol.

**2.3.** Calculer la vitesse $V_D$.`,
    corrige: r`**1.1.** Seul le poids travaille ; $A$ est $OA\sin 15^\circ \approx 0{,}259\ \text{m}$ plus haut que $O$ :
$V_A = \sqrt{V_0^2 - 2g\,OA\sin 15^\circ} = \sqrt{9 - 5{,}18} \approx 1{,}96\ \text{m/s}$.

**1.2.** Théorème de l'énergie cinétique : $\dfrac12m(V_A'^2 - V_0^2) = -mg\,OA\sin 15^\circ - f\,OA$, d'où
$f = \dfrac{m(V_0^2 - V_A'^2)}{2\,OA} - mg\sin 15^\circ = 0{,}2 - 0{,}129 \approx 0{,}071\ \text{N}$.

**2.1.** Seul le poids agit : $x = V'_A\cos 15^\circ\,t$, $y = -\dfrac12gt^2 + V'_A\sin 15^\circ\,t$, donc
$y = -\dfrac{g}{2V_A'^2\cos^2 15^\circ}x^2 + x\tan 15^\circ \approx -5{,}36\,x^2 + 0{,}268\,x$ : arc de parabole.

**2.2.** Le sol est en $y = -0{,}259\ \text{m}$ : $-5{,}36x^2 + 0{,}268x + 0{,}259 = 0$, racine positive $x_D \approx 0{,}25\ \text{m}$, donc $HD \approx 0{,}25\ \text{m}$.

**2.3.** $V_D = \sqrt{V_A'^2 + 2g\,AH} = \sqrt{1 + 5{,}18} \approx 2{,}49\ \text{m/s}$.`,
    bareme: [
      { question: "1.1", critere: "Théorème de l'énergie cinétique, hauteur OA·sin 15°, V_A ≈ 1,96 m/s", points: 1 },
      { question: "1.2", critere: "Travail du frottement −f·OA, f ≈ 0,071 N", points: 1.5 },
      { question: "2.1", critere: "Conditions initiales, équations horaires, élimination de t", points: 1.5 },
      { question: "2.2", critere: "y_D = −0,259 m, racine positive, HD ≈ 0,25 m", points: 1 },
      { question: "2.3", critere: "V_D ≈ 2,49 m/s", points: 0.5 },
    ],
    relu: false,
  },
  {
    id: "nwt-ecrit-02",
    titre: "Le motard cascadeur",
    source: "bac-d-2024-sc-pc-ex3",
    difficulte: 2,
    enonce: r`On donne $m = 200\ \text{kg}$, $\sin\alpha = 0{,}42$, $\cos\alpha = 0{,}9$, $BC = 45\ \text{m}$, $g = 10\ \text{m/s}^2$.

Une piste comprend une partie horizontale $AB$, une partie $BC$ inclinée de $\alpha$ sur l'horizontale, puis un fossé de largeur $d$ dont les deux bords sont au niveau de $AB$, le bord gauche étant à la verticale de $C$. Un motard passe en $A$ à $t = 0$ ; sa vitesse varie linéairement de $8\ \text{m/s}$ à $t = 0$ à $16\ \text{m/s}$ en $B$, à $t = 5\ \text{s}$.

**1.1.** Écrire $V = f(t)$ et en déduire l'accélération $a$.

**1.2.** Calculer $AB$.

**2.** Sur $BC$, le motard exerce une force motrice $F = 1660\ \text{N}$ et subit un frottement $f = 500\ \text{N}$, constants et parallèles à $BC$. Calculer l'accélération sur $BC$ et la vitesse $V_C$.

**3.1.** Avec le repère $(C; x, y)$, $Cx$ horizontal et $Cy$ vertical vers le haut, et l'arrivée en $C$ comme origine des dates, établir l'équation de la trajectoire.

**3.2.** Calculer la largeur maximale $d$ du fossé pour que le motard n'y tombe pas.`,
    corrige: r`**1.1.** $V = 1{,}6\,t + 8$ : $a = 1{,}6\ \text{m/s}^2$.

**1.2.** $AB = \dfrac12at^2 + V_At = 0{,}8 \times 25 + 40 = 60\ \text{m}$.

**2.** Deuxième loi de Newton projetée sur $BC$ (vers le haut) : $F - f - mg\sin\alpha = ma'$, donc $a' = \dfrac{1660 - 500 - 840}{200} = 1{,}6\ \text{m/s}^2$.
$V_C^2 = V_B^2 + 2a'\,BC = 256 + 144 = 400$ : $V_C = 20\ \text{m/s}$.

**3.1.** Seul le poids agit : $x = V_C\cos\alpha\,t = 18\,t$, $y = -5t^2 + V_C\sin\alpha\,t = -5t^2 + 8{,}4\,t$, d'où
$y = -\dfrac{g}{2V_C^2\cos^2\alpha}x^2 + x\tan\alpha \approx -0{,}0154\,x^2 + 0{,}467\,x$.

**3.2.** $C$ est $BC\sin\alpha = 18{,}9\ \text{m}$ au-dessus de $AB$ : on résout $-0{,}0154x^2 + 0{,}467x + 18{,}9 = 0$, racine positive $x \approx 53\ \text{m}$. Il faut $d \le 53\ \text{m}$.`,
    bareme: [
      { question: "1", critere: "Équation de la droite, a = 1,6 m/s², AB = 60 m", points: 1 },
      { question: "2", critere: "Bilan des forces, projection, a' = 1,6 m/s², V_C = 20 m/s", points: 1.5 },
      { question: "3.1", critere: "Composantes de V_C, équations horaires, trajectoire", points: 1.5 },
      { question: "3.2", critere: "y = −18,9 m au niveau des bords, d max ≈ 53 m", points: 1 },
    ],
    relu: false,
  },
  {
    id: "nwt-ecrit-03",
    titre: "Graphe de V² et théorème de l'énergie cinétique",
    source: "bac-c-2022-sc-pc-ex3",
    difficulte: 3,
    enonce: r`On donne $g = 10\ \text{m/s}^2$, $\sin 52^\circ = 0{,}79$, $\cos 52^\circ = 0{,}6$.

Un solide ponctuel $S$ de masse $m = 200\ \text{g}$ monte un plan $OA$ incliné d'un angle $\alpha$ par rapport à la VERTICALE. Il part de $O$ avec la vitesse $V_0$ et subit un frottement $f = 0{,}55\ \text{N}$. Le graphe de $V^2$ en fonction de l'abscisse $x$ est une droite qui passe par $(0\,;30{,}25\ \text{m}^2/\text{s}^2)$ et $(1{,}5\ \text{m}\,;4\ \text{m}^2/\text{s}^2)$.

**1.** Donner l'équation $V^2 = f(x)$.

**2.** Par le théorème de l'énergie cinétique entre $O$ et un point $M$ d'abscisse $x$, établir l'expression de $V^2$ en fonction de $x$.

**3.** En déduire $V_0$ et l'angle $\alpha$.

**4.** Exprimer $E_c$, $E_p$ (origine au plan horizontal passant par $O$) et l'énergie mécanique $E$ en fonction de $x$. Commenter.

**5.** $S$ quitte le plan en $A$, avec $OA = 1{,}5\ \text{m}$. Donner les caractéristiques de $\vec V_A$, puis les équations horaires et l'équation de la trajectoire dans le repère $(A; x, y)$, $Ax$ horizontal et $Ay$ vertical vers le haut.`,
    corrige: r`**1.** $V^2 = -17{,}5\,x + 30{,}25$.

**2.** $S$ s'élève de $x\cos\alpha$ ; la réaction normale ne travaille pas : $\dfrac12mV^2 - \dfrac12mV_0^2 = -mgx\cos\alpha - fx$, d'où $V^2 = -2\left(g\cos\alpha + \dfrac fm\right)x + V_0^2$.

**3.** Par identification, $V_0 = \sqrt{30{,}25} = 5{,}5\ \text{m/s}$ et $2(10\cos\alpha + 2{,}75) = 17{,}5$, soit $\cos\alpha = 0{,}6$ et $\alpha = 52^\circ$.

**4.** $E_c = 0{,}1(30{,}25 - 17{,}5x) = 3{,}025 - 1{,}75x$ ; $E_p = mgx\cos\alpha = 1{,}2x$ ; $E = 3{,}025 - 0{,}55x$ (J). $E$ diminue de $fx$ : le frottement dissipe de l'énergie.

**5.** $V_A^2 = 4$, $V_A = 2\ \text{m/s}$, dirigée suivant $(OA)$, vers le haut, à $52^\circ$ de la verticale.
Après $A$, seul le poids agit : $x = V_A\sin\alpha\,t = 1{,}58\,t$, $y = -5t^2 + V_A\cos\alpha\,t = -5t^2 + 1{,}2\,t$, d'où $y = -\dfrac{g}{2V_A^2\sin^2\alpha}x^2 + \dfrac{\cos\alpha}{\sin\alpha}x \approx -2{,}0\,x^2 + 0{,}76\,x$.`,
    bareme: [
      { question: "1", critere: "Pente −17,5 et ordonnée à l'origine 30,25", points: 0.5 },
      { question: "2", critere: "Travaux du poids (x cos α), de la réaction (nul) et du frottement", points: 1 },
      { question: "3", critere: "Identification : V0 = 5,5 m/s, cos α = 0,6, α = 52°", points: 1 },
      { question: "4", critere: "Ec, Ep, E = 3,025 − 0,55x et interprétation", points: 1 },
      { question: "5", critere: "Caractéristiques de V_A, composantes (sin α horizontal, cos α vertical), trajectoire", points: 1.5 },
    ],
    relu: false,
  },
];

export const CINEMATIQUE_NEWTON: ChapitreBanque = {
  id: "cinematique-newton",
  nom: "Cinématique et lois de Newton",
  matiere: "pc",
  series: "C et D",
  filieres: ["C", "D"],
  niveaux: {
    1: { titre: "Cours", description: "Deuxième loi de Newton, théorème de l'énergie cinétique, mouvements rectilignes et paraboliques." },
    2: { titre: "Méthode", description: "Vitesse et accélération sur un enregistrement, projections sur un plan incliné, conditions initiales." },
    3: { titre: "Exemple corrigé", description: "Trouver l'étape fausse dans une correction." },
    4: { titre: "Type bac D", description: "Exercices de mécanique des annales de bac D." },
    5: { titre: "Type bac C", description: "Exercices de mécanique des annales de bac C." },
  },
  erreurs: [
    { id: "N-PROJ", nom: "Projection sur le mauvais angle", conseil: r`Plan incliné de $\alpha$ sur l'HORIZONTALE : composante du poids $mg\sin\alpha$. Incliné de $\alpha$ sur la VERTICALE : $mg\cos\alpha$. Faire un schéma avant de projeter.` },
    { id: "N-SIGNE", nom: "Erreur de signe", conseil: "Orienter l'axe, puis donner à chaque force ou composante le signe de sa projection. Un travail résistant est négatif." },
    { id: "N-FORCES", nom: "Force oubliée", conseil: "Faire le bilan complet : poids, réaction, frottement, force motrice. Le poids agit toujours ; une réaction normale ne travaille pas." },
    { id: "N-TEC", nom: "Théorème de l'énergie cinétique mal appliqué", conseil: r`$\Delta E_c = \sum W$ : le travail du poids vaut $\pm mgh$ avec $h$ la différence d'ALTITUDE, et on additionne les énergies (les carrés des vitesses), jamais les vitesses.` },
    { id: "N-VITESSE", nom: "Vitesse instantanée mal calculée", conseil: r`Sur un enregistrement : $V_i = \dfrac{M_{i-1}M_{i+1}}{2\tau}$ et $a_i = \dfrac{V_{i+1} - V_{i-1}}{2\tau}$.` },
    { id: "N-MRUV", nom: "Formules du mouvement uniformément varié", conseil: r`$V = at + V_0$, $x = \dfrac12at^2 + V_0t + x_0$ et $V^2 - V_0^2 = 2a(x - x_0)$.` },
    { id: "N-CI", nom: "Conditions initiales oubliées", conseil: "Écrire les composantes de la vitesse initiale et la position de départ AVANT d'intégrer ; vérifier l'altitude du point d'arrivée dans le repère." },
    { id: "N-TRAJ", nom: "Équation de la trajectoire fausse", conseil: r`On remplace $t = \dfrac{x}{V_0\cos\alpha}$ dans $y$ : le coefficient de $x^2$ est $\dfrac{g}{2V_0^2\cos^2\alpha}$, avec le cosinus AU CARRÉ.` },
    { id: "N-CIRCULAIRE", nom: "Mouvement circulaire mal traité", conseil: r`Sur la normale : $R - mg\cos\theta = m\dfrac{V^2}{r}$, avec la vitesse AU POINT considéré, obtenue par le théorème de l'énergie cinétique.` },
    { id: "N-UNITE", nom: "Erreur d'unité", conseil: "Convertir g en kg, cm en m, ms en s avant de calculer." },
    { id: "N-CALCUL", nom: "Erreur de calcul", conseil: "Refaire le calcul ligne par ligne, sans oublier les racines carrées." },
  ],
  qcm: [
    // ─── Niveau 1 : cours ────────────────────────────────────────────────
    q("nwt-1-01", 1, r`Un solide n'est soumis qu'à son poids (chute libre). Que vaut son accélération ?`, r`$\vec a = \vec g$, quelle que soit sa masse`, [[r`$\vec a = m\vec g$`, "N-CALCUL"], [r`$\vec a = \vec 0$, car la seule force est le poids`, "N-FORCES"], [r`Elle est d'autant plus grande que le solide est lourd`, "N-FORCES"]],
      r`Deuxième loi de Newton : $m\vec a = m\vec g$, donc $\vec a = \vec g$. La masse se simplifie.`),
    q("nwt-1-02", 1, r`Que dit le théorème de l'énergie cinétique, dans un référentiel galiléen ?`, r`La variation de l'énergie cinétique est égale à la somme des travaux des forces extérieures`, [[r`L'énergie cinétique se conserve toujours`, "N-TEC"], [r`La variation de l'énergie cinétique est égale au travail du poids seul`, "N-FORCES"], [r`La somme des forces est égale à la variation de l'énergie cinétique`, "N-TEC"]],
      r`$E_{c,B} - E_{c,A} = \sum W_{A \to B}(\vec F_{ext})$. Toutes les forces comptent ; celles qui sont perpendiculaires au déplacement ont un travail nul.`, "bac-c-2013-sc-pc-ex3"),
    q("nwt-1-03", 1, r`Un solide de masse $m = 500\ \text{g}$ monte de $h = 2\ \text{m}$ ($g = 10\ \text{m/s}^2$). Que vaut le travail de son poids ?`, r`$-10\ \text{J}$`, [[r`$+10\ \text{J}$`, "N-SIGNE"], [r`$-10\,000\ \text{J}$`, "N-UNITE"], [r`$-5\ \text{J}$`, "N-CALCUL"]],
      r`Le poids s'oppose à la montée : $W(\vec P) = -mgh = -0{,}5 \times 10 \times 2 = -10\ \text{J}$ (la masse en kg).`),
    q("nwt-1-04", 1, r`Un mobile en mouvement rectiligne uniformément accéléré passe de $V_0 = 8\ \text{m/s}$ à $V$ sur $d = 60\ \text{m}$, avec $a = 1{,}6\ \text{m/s}^2$. Que vaut $V$ ?`, r`$16\ \text{m/s}$`, [[r`$\approx 12{,}6\ \text{m/s}$`, "N-MRUV"], [r`$104\ \text{m/s}$`, "N-MRUV"], [r`$256\ \text{m/s}$`, "N-CALCUL"]],
      r`$V^2 = V_0^2 + 2ad = 64 + 192 = 256$, donc $V = 16\ \text{m/s}$. $256$ est $V^2$.`, "bac-d-2024-sc-pc-ex3"),
    q("nwt-1-05", 1, r`Un projectile est lancé avec une vitesse inclinée sur l'horizontale ; on néglige l'air. Quel est son mouvement ?`, r`Uniforme à l'horizontale, uniformément varié à la verticale : trajectoire parabolique`, [[r`Uniformément varié dans les deux directions : trajectoire rectiligne`, "N-FORCES"], [r`Uniforme dans les deux directions : trajectoire rectiligne`, "N-FORCES"], [r`Uniformément varié à l'horizontale, uniforme à la verticale`, "N-PROJ"]],
      r`$\vec a = \vec g$ est verticale : $a_x = 0$ (uniforme) et $a_y = -g$ (uniformément varié). En éliminant $t$, $y$ est un polynôme du second degré en $x$.`),

    // ─── Niveau 2 : méthode ─────────────────────────────────────────────
    q("nwt-2-01", 2, r`Positions enregistrées toutes les $\tau = 50\ \text{ms}$ : $M_0M_1 = 1\ \text{cm}$, $M_1M_2 = 2\ \text{cm}$, $M_2M_3 = 3\ \text{cm}$. Que vaut la vitesse en $M_2$ ?`, r`$0{,}5\ \text{m/s}$`, [[r`$0{,}6\ \text{m/s}$`, "N-VITESSE"], [r`$0{,}4\ \text{m/s}$`, "N-VITESSE"], [r`$50\ \text{m/s}$`, "N-UNITE"]],
      r`$V_2 = \dfrac{M_1M_3}{2\tau} = \dfrac{0{,}05}{0{,}1} = 0{,}5\ \text{m/s}$ : on encadre $M_2$ par ses deux voisins.`, "bac-c-2013-sc-pc-ex3"),
    q("nwt-2-02", 2, r`Même enregistrement ($\tau = 50\ \text{ms}$) : $V_1 = 0{,}3\ \text{m/s}$ et $V_3 = 0{,}7\ \text{m/s}$. Que vaut l'accélération en $M_2$ ?`, r`$4\ \text{m/s}^2$`, [[r`$8\ \text{m/s}^2$`, "N-VITESSE"], [r`$2\ \text{m/s}^2$`, "N-CALCUL"], [r`$0{,}04\ \text{m/s}^2$`, "N-UNITE"]],
      r`$a_2 = \dfrac{V_3 - V_1}{2\tau} = \dfrac{0{,}4}{0{,}1} = 4\ \text{m/s}^2$.`, "bac-c-2013-sc-pc-ex3"),
    q("nwt-2-03", 2, r`Un skieur glisse sans frottement sur un plan incliné de $\theta = 30^\circ$ par rapport à la VERTICALE ($g = 10\ \text{m/s}^2$). Que vaut son accélération ?`, r`$\approx 8{,}66\ \text{m/s}^2$`, [[r`$5\ \text{m/s}^2$`, "N-PROJ"], [r`$10\ \text{m/s}^2$`, "N-FORCES"], [r`$\approx 11{,}5\ \text{m/s}^2$`, "N-CALCUL"]],
      r`Le plan fait $30^\circ$ avec la verticale : la composante du poids le long de la pente est $mg\cos 30^\circ$, d'où $a = g\cos 30^\circ \approx 8{,}66\ \text{m/s}^2$. $5\ \text{m/s}^2$ correspond à un plan incliné de $30^\circ$ sur l'horizontale.`, "bac-d-2021-sc-pc-ex3"),
    q("nwt-2-04", 2, r`Un motard ($m = 200\ \text{kg}$) monte une pente inclinée de $\alpha$ sur l'horizontale ($\sin\alpha = 0{,}42$), avec une force motrice $F = 1660\ \text{N}$ et un frottement $f = 500\ \text{N}$. Que vaut son accélération ($g = 10\ \text{m/s}^2$) ?`, r`$1{,}6\ \text{m/s}^2$`, [[r`$5{,}8\ \text{m/s}^2$`, "N-FORCES"], [r`$10\ \text{m/s}^2$`, "N-SIGNE"], [r`$4{,}1\ \text{m/s}^2$`, "N-FORCES"]],
      r`Projection sur la pente, vers le haut : $F - f - mg\sin\alpha = ma$, donc $a = \dfrac{1660 - 500 - 840}{200} = 1{,}6\ \text{m/s}^2$.`, "bac-d-2024-sc-pc-ex3"),
    q("nwt-2-05", 2, r`Une vitesse $V_C = 20\ \text{m/s}$ fait l'angle $\alpha$ avec l'horizontale ($\cos\alpha = 0{,}9$, $\sin\alpha = 0{,}42$), vers le haut. Quelles sont ses composantes dans un repère ($x$ horizontal, $y$ vertical vers le haut) ?`, r`$V_x = 18\ \text{m/s}$ et $V_y = 8{,}4\ \text{m/s}$`, [[r`$V_x = 8{,}4\ \text{m/s}$ et $V_y = 18\ \text{m/s}$`, "N-PROJ"], [r`$V_x = V_y = 20\ \text{m/s}$`, "N-CI"], [r`$V_x = 18\ \text{m/s}$ et $V_y = -8{,}4\ \text{m/s}$`, "N-SIGNE"]],
      r`$V_x = V_C\cos\alpha = 18\ \text{m/s}$ (côté adjacent, horizontal) et $V_y = V_C\sin\alpha = 8{,}4\ \text{m/s}$, positive car la vitesse monte.`, "bac-d-2024-sc-pc-ex3"),

    // ─── Niveau 3 : exemple corrigé ─────────────────────────────────────
    q("nwt-3-01", 3, r`Un solide ($m = 200\ \text{g}$) monte de $x = 1{,}5\ \text{m}$ sur un plan incliné de $\alpha$ par rapport à la VERTICALE ($\cos\alpha = 0{,}6$, $\sin\alpha = 0{,}79$, $g = 10\ \text{m/s}^2$). Un élève écrit $W(\vec P) = -mgx\sin\alpha$. Quelle est la bonne valeur ?`, r`$-1{,}8\ \text{J}$`, [[r`$\approx -2{,}37\ \text{J}$`, "N-PROJ"], [r`$+1{,}8\ \text{J}$`, "N-SIGNE"], [r`$-3\ \text{J}$`, "N-TEC"]],
      r`Le plan fait $\alpha$ avec la verticale : le solide s'élève de $x\cos\alpha$, donc $W(\vec P) = -mgx\cos\alpha = -0{,}2 \times 10 \times 1{,}5 \times 0{,}6 = -1{,}8\ \text{J}$.`, "bac-c-2022-sc-pc-ex3"),
    q("nwt-3-02", 3, r`Un solide quitte $B$ avec $V_B = 0{,}4\ \text{m/s}$ et tombe en $C$, $h = 2\ \text{m}$ plus bas ($g = 10\ \text{m/s}^2$, air négligé). Un élève écrit $V_C = V_B + \sqrt{2gh}$. Quelle est la bonne valeur de $V_C$ ?`, r`$\approx 6{,}34\ \text{m/s}$`, [[r`$\approx 6{,}72\ \text{m/s}$`, "N-TEC"], [r`$\approx 6{,}31\ \text{m/s}$`, "N-SIGNE"], [r`$40{,}16\ \text{m/s}$`, "N-CALCUL"]],
      r`On additionne les énergies, pas les vitesses : $\dfrac12mV_C^2 - \dfrac12mV_B^2 = mgh$, d'où $V_C = \sqrt{V_B^2 + 2gh} = \sqrt{40{,}16} \approx 6{,}34\ \text{m/s}$.`, "bac-d-2020-sc-pc-ex3"),
    q("nwt-3-03", 3, r`Sur un trajet horizontal $L = 2\ \text{m}$, un solide ($m = 0{,}5\ \text{kg}$) part du repos, tiré par $F = 2\ \text{N}$, freiné par un frottement $f$, et atteint $V_B = 2\ \text{m/s}$. Un élève écrit $\dfrac12mV_B^2 = (F + f)L$. Que vaut $f$ ?`, r`$1{,}5\ \text{N}$`, [[r`$0{,}5\ \text{N}$`, "N-TEC"], [r`$2{,}5\ \text{N}$`, "N-SIGNE"], [r`$1\ \text{N}$`, "N-CALCUL"]],
      r`Le frottement est résistant : $\dfrac12mV_B^2 = (F - f)L$, d'où $f = F - \dfrac{mV_B^2}{2L} = 2 - 0{,}5 = 1{,}5\ \text{N}$.`, "bac-c-2013-sc-pc-ex3"),
    q("nwt-3-04", 3, r`Un projectile part de l'origine avec $V_0 = 10\ \text{m/s}$ à $60^\circ$ au-dessus de l'horizontale ($g = 10\ \text{m/s}^2$). Un élève remplace $t = \dfrac{x}{V_0\cos\alpha}$ dans $y$ et écrit $y = -\dfrac{g}{2V_0^2}x^2 + x\tan\alpha$. Quelle est la bonne équation ?`, r`$y = -0{,}2\,x^2 + \sqrt3\,x$`, [[r`$y = -0{,}05\,x^2 + \sqrt3\,x$`, "N-TRAJ"], [r`$y = -0{,}1\,x^2 + \sqrt3\,x$`, "N-TRAJ"], [r`$y = -0{,}2\,x^2 + \dfrac{\sqrt3}{3}\,x$`, "N-PROJ"]],
      r`$y = -\dfrac{g}{2V_0^2\cos^2\alpha}x^2 + x\tan\alpha$, avec $\cos^2 60^\circ = 0{,}25$ : $\dfrac{10}{2 \times 100 \times 0{,}25} = 0{,}2$, et $\tan 60^\circ = \sqrt3$.`),
    q("nwt-3-05", 3, r`Un solide arrive en $B$, bas d'une piste circulaire de rayon $r = 0{,}1\ \text{m}$, avec $V_B = 2\ \text{m/s}$, puis monte sans frottement jusqu'au point $C$ repéré par l'angle $\theta = 60^\circ$ depuis le bas. Un élève prend la dénivellation $h = r\sin\theta$. Que vaut $V_C$ ?`, r`$\sqrt3 \approx 1{,}73\ \text{m/s}$`, [[r`$\approx 1{,}51\ \text{m/s}$`, "N-TEC"], [r`$\sqrt5 \approx 2{,}24\ \text{m/s}$`, "N-SIGNE"], [r`$3\ \text{m/s}$`, "N-CALCUL"]],
      r`$C$ est plus haut que $B$ de $h = r(1 - \cos\theta) = 0{,}05\ \text{m}$ : $V_C = \sqrt{V_B^2 - 2gr(1 - \cos\theta)} = \sqrt{4 - 1} = \sqrt3\ \text{m/s}$.`, "bac-c-2013-sc-pc-ex3"),

    // ─── Niveau 4 : type bac D ──────────────────────────────────────────
    q("nwt-4-01", 4, r`La vitesse d'un motard varie linéairement de $8\ \text{m/s}$ en $A$ ($t = 0$) à $16\ \text{m/s}$ en $B$ ($t = 5\ \text{s}$), sur une piste rectiligne. Que vaut $AB$ ?`, r`$60\ \text{m}$`, [[r`$40\ \text{m}$`, "N-MRUV"], [r`$80\ \text{m}$`, "N-MRUV"], [r`$20\ \text{m}$`, "N-MRUV"]],
      r`$a = \dfrac{16 - 8}{5} = 1{,}6\ \text{m/s}^2$ et $AB = \dfrac12at^2 + V_At = 20 + 40 = 60\ \text{m}$.`, "bac-d-2024-sc-pc-ex3"),
    q("nwt-4-02", 4, r`Le motard aborde la pente $BC = 45\ \text{m}$ avec $V_B = 16\ \text{m/s}$ et y accélère à $a' = 1{,}6\ \text{m/s}^2$. Que vaut $V_C$ ?`, r`$20\ \text{m/s}$`, [[r`$\approx 18{,}1\ \text{m/s}$`, "N-MRUV"], [r`$400\ \text{m/s}$`, "N-CALCUL"], [r`$\approx 10{,}6\ \text{m/s}$`, "N-SIGNE"]],
      r`$V_C^2 = V_B^2 + 2a'\,BC = 256 + 144 = 400$, donc $V_C = 20\ \text{m/s}$.`, "bac-d-2024-sc-pc-ex3"),
    q("nwt-4-03", 4, r`En $C$, $18{,}9\ \text{m}$ au-dessus du niveau des bords du fossé, le motard a la trajectoire $y = -\dfrac{g}{2V_C^2\cos^2\alpha}x^2 + x\tan\alpha$ ($V_C = 20\ \text{m/s}$, $\cos\alpha = 0{,}9$, $\sin\alpha = 0{,}42$, $g = 10\ \text{m/s}^2$). Quelle est la largeur maximale du fossé ?`, r`$\approx 53\ \text{m}$`, [[r`$\approx 30\ \text{m}$`, "N-CI"], [r`$\approx 71\ \text{m}$`, "N-PROJ"], [r`$\approx 15\ \text{m}$`, "N-TRAJ"]],
      r`Le motard retombe au niveau des bords, en $y = -18{,}9\ \text{m}$ : $-0{,}0154x^2 + 0{,}467x + 18{,}9 = 0$, racine positive $x \approx 53\ \text{m}$. $30\ \text{m}$ correspond à $y = 0$ (oubli de la hauteur de $C$).`, "bac-d-2024-sc-pc-ex3"),
    q("nwt-4-04", 4, r`Après $B$, un solide suit la trajectoire $y = -31{,}25\,x^2$ (repère d'origine $B$, $y$ vers le haut). Le sol est $h = 2\ \text{m}$ sous $B$. À quelle abscisse touche-t-il le sol ?`, r`$\approx 0{,}25\ \text{m}$`, [[r`$0{,}064\ \text{m}$`, "N-CALCUL"], [r`$\approx 0{,}18\ \text{m}$`, "N-CI"], [r`$62{,}5\ \text{m}$`, "N-CALCUL"]],
      r`$y_C = -2$ : $31{,}25\,x_C^2 = 2$, donc $x_C = \sqrt{0{,}064} \approx 0{,}25\ \text{m}$. $0{,}064$ est $x_C^2$.`, "bac-d-2020-sc-pc-ex3"),
    q("nwt-4-05", 4, r`Un mobile ($m = 50\ \text{g}$) monte un plan incliné de $15^\circ$ sur l'horizontale ($\sin 15^\circ \approx 0{,}259$), de $O$ à $A$ ($OA = 1\ \text{m}$). Il passe de $V_0 = 3\ \text{m/s}$ à $V'_A = 1\ \text{m/s}$ ($g = 10\ \text{m/s}^2$). Que vaut la force de frottement, constante ?`, r`$\approx 0{,}071\ \text{N}$`, [[r`$0{,}2\ \text{N}$`, "N-FORCES"], [r`$\approx 0{,}33\ \text{N}$`, "N-SIGNE"], [r`$\approx 0{,}13\ \text{N}$`, "N-TEC"]],
      r`$\dfrac12m(V_A'^2 - V_0^2) = -mg\,OA\sin 15^\circ - f\,OA$, d'où $f = \dfrac{0{,}05 \times 8}{2} - 0{,}05 \times 10 \times 0{,}259 \approx 0{,}2 - 0{,}129 \approx 0{,}071\ \text{N}$.`, "bac-d-2022-sc-pc-ex3"),

    // ─── Niveau 5 : type bac C ──────────────────────────────────────────
    q("nwt-5-01", 5, r`Un solide ($m = 200\ \text{g}$, frottement $f = 0{,}55\ \text{N}$) monte un plan incliné de $\alpha$ par rapport à la verticale. On mesure $V^2 = -17{,}5\,x + 30{,}25$ (SI), et le théorème de l'énergie cinétique donne $V^2 = -2\left(g\cos\alpha + \dfrac fm\right)x + V_0^2$ ($g = 10\ \text{m/s}^2$). Que vaut $\alpha$ ?`, r`$\cos\alpha = 0{,}6$, soit $\alpha \approx 52^\circ$`, [[r`$\cos\alpha = 0{,}875$, soit $\alpha \approx 29^\circ$`, "N-FORCES"], [r`$\sin\alpha = 0{,}6$, soit $\alpha \approx 37^\circ$`, "N-PROJ"], [r`$\cos\alpha = 0{,}3$, soit $\alpha \approx 73^\circ$`, "N-CALCUL"]],
      r`Identification : $2(10\cos\alpha + 2{,}75) = 17{,}5$, donc $10\cos\alpha = 6$ et $\cos\alpha = 0{,}6$. Sans le frottement, on trouverait à tort $0{,}875$.`, "bac-c-2022-sc-pc-ex3"),
    q("nwt-5-02", 5, r`Même solide : $E = 3{,}025 - 0{,}55\,x$ (en J) entre $O$ et $A$, avec $OA = 1{,}5\ \text{m}$. Quelle énergie mécanique a été perdue entre $O$ et $A$ ?`, r`$\approx 0{,}83\ \text{J}$`, [[r`$0\ \text{J}$, l'énergie mécanique se conserve`, "N-FORCES"], [r`$\approx 2{,}2\ \text{J}$`, "N-CALCUL"], [r`$1{,}8\ \text{J}$`, "N-TEC"]],
      r`La perte vaut $f \times OA = 0{,}55 \times 1{,}5 = 0{,}825\ \text{J}$ : c'est l'énergie dissipée par le frottement. $2{,}2\ \text{J}$ est l'énergie mécanique restante en $A$.`, "bac-c-2022-sc-pc-ex3"),
    q("nwt-5-03", 5, r`Un solide ($m = 200\ \text{g}$) descend un plan incliné de $60^\circ$ par rapport à la verticale. On mesure $a = 2\ \text{m/s}^2$ ($g = 10\ \text{m/s}^2$). Que vaut la force de frottement ?`, r`$0{,}6\ \text{N}$`, [[r`$1\ \text{N}$`, "N-FORCES"], [r`$0{,}4\ \text{N}$`, "N-FORCES"], [r`$1{,}4\ \text{N}$`, "N-SIGNE"]],
      r`Sans frottement, $a_0 = g\cos 60^\circ = 5\ \text{m/s}^2$. Avec frottement, $mg\cos\alpha - f = ma$, donc $f = m(a_0 - a) = 0{,}2 \times 3 = 0{,}6\ \text{N}$.`, "bac-c-2024-sn-pc-ex5"),
    q("nwt-5-04", 5, r`Le solide quitte $B$ avec $V_B = 4\ \text{m/s}$, dirigée vers le bas suivant la pente (à $60^\circ$ de la verticale). Le sol est $h = 2\ \text{m}$ sous $B$ ($g = 10\ \text{m/s}^2$, repère d'origine $B$, $x$ horizontal, $y$ vers le haut). À quelle abscisse touche-t-il le sol ?`, r`$\approx 1{,}61\ \text{m}$`, [[r`$\approx 2{,}19\ \text{m}$`, "N-CI"], [r`$\approx 2{,}99\ \text{m}$`, "N-SIGNE"], [r`$\approx 0{,}75\ \text{m}$`, "N-PROJ"]],
      r`$V_{Bx} = V_B\sin 60^\circ = 2\sqrt3$ et $V_{By} = -V_B\cos 60^\circ = -2$, donc $y = -\dfrac{5}{12}x^2 - \dfrac{\sqrt3}{3}x$. Au sol, $\dfrac5{12}x^2 + \dfrac{\sqrt3}{3}x - 2 = 0$, racine positive $x \approx 1{,}61\ \text{m}$.`, "bac-c-2024-sn-pc-ex5"),
    q("nwt-5-05", 5, r`Un solide ($m = 0{,}5\ \text{kg}$) entre en $B$, bas d'une piste circulaire de rayon $r = 0{,}1\ \text{m}$, avec $V_B = 2\ \text{m/s}$, et monte sans frottement à l'intérieur jusqu'en $C$ ($\theta = 60^\circ$ depuis le bas), où $V_C^2 = 3\ \text{m}^2/\text{s}^2$ ($g = 10\ \text{m/s}^2$). Que vaut la réaction de la piste en $C$ ?`, r`$17{,}5\ \text{N}$`, [[r`$15\ \text{N}$`, "N-FORCES"], [r`$12{,}5\ \text{N}$`, "N-SIGNE"], [r`$22{,}5\ \text{N}$`, "N-CIRCULAIRE"]],
      r`Sur la normale orientée vers le centre : $R_C - mg\cos\theta = m\dfrac{V_C^2}{r}$, d'où $R_C = 0{,}5 \times (30 + 5) = 17{,}5\ \text{N}$.`, "bac-c-2013-sc-pc-ex3"),
  ],
  exercices,
};
