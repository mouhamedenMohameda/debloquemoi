/**
 * Banque « bac blanc quotidien » : Particules chargées dans un champ
 * électrique ou magnétique uniforme (physique-chimie, bac C et D).
 *
 * Banque DE DÉPART (voir complexes.ts). Niveau 4 : annales de bac D ;
 * niveau 5 : annales de bac C. Réponses recalculées par
 * scripts/qcm_checks/champs_uniformes.py.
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
    id: "chu-ecrit-01",
    titre: "Accélérer puis trier des ions mercure",
    source: "bac-d-2022-sn-pc-ex4",
    difficulte: 1,
    enonce: r`Des ions positifs de masse $m$ sont émis sans vitesse en $F_1$ et accélérés entre deux plaques $P_1$ et $P_2$ par la tension $U = V_{P_1} - V_{P_2}$, avec $|U| = 10^3\ \text{V}$. On néglige le poids. On donne $e = 1{,}6 \times 10^{-19}\ \text{C}$ et la masse d'un nucléon $m_N = 1{,}67 \times 10^{-27}\ \text{kg}$.

**1.** Quel est le signe de $U$ pour que les ions soient accélérés de $P_1$ vers $P_2$ ?

**2.** Exprimer la vitesse $V$ en $F_2$ en fonction de $m$, $q$ et $U$.

**3.** La source émet des ions $^{200}Hg^{2+}$ et $^{202}Hg^{2+}$. Calculer leurs vitesses en $F_2$.

**4.** Les ions entrent ensuite dans une zone où règnent un champ électrique $\vec E_1$ et un champ magnétique $\vec B_1$ perpendiculaires. Montrer que seuls les ions de vitesse $V = \dfrac{E_1}{B_1}$ traversent sans être déviés. Avec $E_1 = 6 \times 10^4\ \text{V/m}$ et $B_1 = 1\ \text{T}$, les ions mercure passent-ils ?`,
    corrige: r`**1.** La force $q\vec E$ doit aller de $P_1$ vers $P_2$ ; avec $q > 0$, $\vec E$ aussi. Le champ va vers les potentiels décroissants : $V_{P_1} > V_{P_2}$, donc $U > 0$.

**2.** Théorème de l'énergie cinétique entre $F_1$ et $F_2$ : $\dfrac12mV^2 = qU$, d'où $V = \sqrt{\dfrac{2qU}{m}}$.

**3.** $q = 2e = 3{,}2 \times 10^{-19}\ \text{C}$ : $V_{200} = \sqrt{\dfrac{2 \times 3{,}2 \times 10^{-19} \times 10^3}{200 \times 1{,}67 \times 10^{-27}}} \approx 4{,}38 \times 10^4\ \text{m/s}$ et $V_{202} \approx 4{,}36 \times 10^4\ \text{m/s}$.

**4.** Les forces $q\vec E_1$ et $q\vec V \wedge \vec B_1$ sont opposées ; l'ion n'est pas dévié si $qE_1 = qVB_1$, soit $V = \dfrac{E_1}{B_1} = 6 \times 10^4\ \text{m/s}$. Les ions mercure, plus lents, sont déviés et ne passent pas.`,
    bareme: [
      { question: "1", critere: "Sens de la force et du champ, U > 0", points: 1 },
      { question: "2", critere: "Théorème de l'énergie cinétique, V = √(2qU/m)", points: 1 },
      { question: "3", critere: "q = 2e, masses en kg, 4,38 et 4,36 × 10⁴ m/s", points: 1.5 },
      { question: "4", critere: "Forces opposées, V = E1/B1 = 6 × 10⁴ m/s, conclusion", points: 1.5 },
    ],
    relu: false,
  },
  {
    id: "chu-ecrit-02",
    titre: "Deux ions dans un champ magnétique, puis dans un champ électrique",
    source: "bac-d-2026-sc-pc-ex4",
    difficulte: 2,
    enonce: r`On néglige le poids. Données : $B = 1\ \text{T}$ ; $V = 4 \times 10^4\ \text{m/s}$ ; $MN = 10{,}02\ \text{cm}$ ; $E = 2 \times 10^3\ \text{V/m}$ ; $e = 1{,}6 \times 10^{-19}\ \text{C}$ ; $m_p = 1{,}67 \times 10^{-27}\ \text{kg}$.

Deux ions $X_1^+$ et $X_2^-$ entrent en $O$, milieu d'un côté d'une région carrée de côté $a = 20\ \text{cm}$, avec la même vitesse $\vec V$ horizontale vers la droite.

**1.** La région contient un champ $\vec B$ uniforme, sortant. Les ions reviennent sur le côté d'entrée, l'un en $M$ (au-dessus de $O$), l'autre en $N$ (au-dessous).

**1.1.** Préciser le point d'impact de chaque ion.

**1.2.** Montrer que chaque mouvement est circulaire uniforme et exprimer les rayons $r_1$ et $r_2$.

**1.3.** Sachant que $r_2 = 2r_1$, calculer $r_1$ et $r_2$.

**1.4.** Calculer $m_1$ et $m_2$ et identifier les ions parmi $^{10}Li^+$, $^{20}F^-$, $^{40}K^+$, $^{80}Br^-$.

**2.** On remplace $\vec B$ par un champ $\vec E$ uniforme vertical vers le haut, avec le repère $(O; x, y)$, $Ox$ selon $\vec V$.

**2.1.** Par quel côté (haut ou bas) chaque ion est-il dévié ?

**2.2.** Établir l'équation de la trajectoire de chaque ion.

**2.3.** Calculer la distance $M'N'$ entre les points de sortie, sur le côté opposé ($x = a$).`,
    corrige: r`**1.1.** $\vec V \wedge \vec B$ est vers le bas : la force sur $X_1^+$ est vers le bas, il atteint $N$ ; $X_2^-$ subit une force vers le haut et atteint $M$.

**1.2.** La force magnétique est perpendiculaire à la vitesse : elle ne travaille pas, $V$ reste constante ; l'accélération est normale, de valeur constante $\dfrac{eVB}{m}$ : mouvement circulaire uniforme de rayon $r = \dfrac{mV}{eB}$.

**1.3.** Chaque ion décrit un demi-cercle : $MN = 2r_1 + 2r_2 = 6r_1$, donc $r_1 = 1{,}67\ \text{cm}$ et $r_2 = 3{,}34\ \text{cm}$.

**1.4.** $m = \dfrac{eBr}{V}$ : $m_1 = 6{,}68 \times 10^{-26}\ \text{kg} = 40\,m_p$ ($^{40}K^+$) et $m_2 = 80\,m_p$ ($^{80}Br^-$).

**2.1.** $q\vec E$ est vers le haut pour $X_1^+$, vers le bas pour $X_2^-$.

**2.2.** $\vec a = \dfrac{q\vec E}{m}$ : $x = Vt$, $y = \dfrac{qE}{2m}t^2$, d'où $y = \dfrac{qE}{2mV^2}x^2$ : $y \approx 1{,}5\,x^2$ pour $X_1^+$ et $y \approx -0{,}75\,x^2$ pour $X_2^-$.

**2.3.** En $x = 0{,}2\ \text{m}$ : $y_{M'} \approx 0{,}06\ \text{m}$ et $y_{N'} \approx -0{,}03\ \text{m}$, donc $M'N' \approx 9\ \text{cm}$.`,
    bareme: [
      { question: "1.1", critere: "Sens de q V ∧ B selon le signe de la charge", points: 0.75 },
      { question: "1.2", critere: "Force normale sans travail, mouvement circulaire uniforme, r = mV/(eB)", points: 1 },
      { question: "1.3", critere: "Demi-cercles : MN = 6 r1", points: 0.75 },
      { question: "1.4", critere: "m = eBr/V, identification K⁺ et Br⁻", points: 0.75 },
      { question: "2", critere: "Sens de déviation, trajectoires paraboliques, M'N' ≈ 9 cm", points: 1.5 },
    ],
    relu: false,
  },
  {
    id: "chu-ecrit-03",
    titre: "Filtre de vitesse et identification de particules",
    source: "bac-c-2024-sc-pc-ex4",
    difficulte: 3,
    enonce: r`On néglige le poids. Une source émet, suivant $Ox$, des particules de charge $q = 2e$. Dans la zone ①, entre les plaques d'un condensateur, règnent un champ électrique $\vec E$ vertical vers le bas et un champ magnétique $\vec B$ horizontal, perpendiculaire à $Ox$. Ensuite, dans la zone ②, de longueur $a$, règne seulement un champ magnétique de mêmes caractéristiques que $\vec B$ ; les particules frappent un écran en $M$, à la distance $d$ au-dessus du point $O$ qu'elles atteindraient sans champ.

Données : $B = 3{,}2 \times 10^{-2}\ \text{T}$ ; $E = 6{,}38 \times 10^4\ \text{V/m}$ ; $a = 50\ \text{cm}$ ; $d = 10\ \text{cm}$ ; $e = 1{,}6 \times 10^{-19}\ \text{C}$ ; $m_e = 9{,}1 \times 10^{-31}\ \text{kg}$ ; proton et neutron ont chacun une masse d'environ $1835\,m_e$.

**1.** Donner l'expression de $V$ pour que les particules traversent la zone ① sans être déviées. Que se passe-t-il si $q$ change de signe ?

**2.1.** Montrer que dans la zone ② les particules de même $\dfrac qm$ décrivent des cercles de même rayon $r$, et exprimer $r$ en fonction de $E$, $B$, $m$ et $q$.

**2.2.** Montrer que $r = \dfrac{d^2 + a^2}{2d}$, le calculer, et en déduire $\dfrac qm$.

**2.3.** Identifier les particules.`,
    corrige: r`**1.** Les forces $q\vec E$ et $q\vec V \wedge \vec B$ sont opposées ; pas de déviation si $qE = qVB$, soit $V = \dfrac EB$. Si $q$ change de signe, les deux forces s'inversent ensemble : toujours pas de déviation.

**2.1.** Seule agit $q\vec V \wedge \vec B$, perpendiculaire à $\vec V$ : $V$ constante et $|q|VB = m\dfrac{V^2}{r}$, donc $r = \dfrac{mV}{|q|B} = \dfrac{mE}{|q|B^2}$, le même pour toutes les particules de même $\dfrac qm$.

**2.2.** Le centre $O'$ est sur la verticale de la sortie de la zone ①. Pythagore dans le triangle rectangle de côtés $r - d$ et $a$ : $r^2 = (r - d)^2 + a^2$, d'où $r = \dfrac{d^2 + a^2}{2d} = \dfrac{0{,}01 + 0{,}25}{0{,}2} = 1{,}3\ \text{m}$. Puis $\dfrac qm = \dfrac{E}{rB^2} \approx 4{,}8 \times 10^7\ \text{C/kg}$.

**2.3.** $m = \dfrac{2e}{4{,}8 \times 10^7} \approx 6{,}7 \times 10^{-27}\ \text{kg}$, soit $\dfrac{m}{1835\,m_e} \approx 4$ nucléons : ce sont des noyaux d'hélium $^4_2He$ (particules $\alpha$).`,
    bareme: [
      { question: "1", critere: "Forces opposées, V = E/B, indépendance du signe de q", points: 0.75 },
      { question: "2.1", critere: "Force sans travail, r = mE/(|q|B²)", points: 1.25 },
      { question: "2.2", critere: "Pythagore, r = 1,3 m, q/m ≈ 4,8 × 10⁷ C/kg", points: 1.25 },
      { question: "2.3", critere: "4 nucléons et charge 2e : particules α", points: 0.5 },
    ],
    relu: false,
  },
];

export const CHAMPS_UNIFORMES: ChapitreBanque = {
  id: "champs-uniformes",
  nom: "Particules dans un champ électrique ou magnétique",
  matiere: "pc",
  series: "C et D",
  filieres: ["C", "D"],
  niveaux: {
    1: { titre: "Cours", description: "Force électrique, force de Lorentz, nature des mouvements dans un champ uniforme." },
    2: { titre: "Méthode", description: "Vitesse après accélération, filtre de vitesse, rayon, spectrographe." },
    3: { titre: "Exemple corrigé", description: "Trouver l'étape fausse dans une correction." },
    4: { titre: "Type bac D", description: "Exercices de champs uniformes des annales de bac D." },
    5: { titre: "Type bac C", description: "Exercices de champs uniformes des annales de bac C." },
  },
  erreurs: [
    { id: "U-SIGNE", nom: "Signe de la charge oublié", conseil: r`$\vec F = q\vec E$ : pour une charge négative (électron), la force est OPPOSÉE au champ. Même chose pour $q\vec V \wedge \vec B$.` },
    { id: "U-SENS", nom: "Sens du champ électrique faux", conseil: "Le champ électrique va de la plaque + vers la plaque −, c'est-à-dire vers les potentiels décroissants." },
    { id: "U-TEC", nom: "Énergie cinétique mal écrite", conseil: r`Entre deux plaques, $\dfrac12mV^2 - \dfrac12mV_0^2 = qU$, avec la charge réelle de l'ion ($2e$ pour un ion $2+$).` },
    { id: "U-RAYON", nom: "Rayon de la trajectoire faux", conseil: r`$|q|VB = m\dfrac{V^2}{r}$ donne $r = \dfrac{mV}{|q|B}$ : $r$ est proportionnel à $m$ et à $V$, inversement proportionnel à $B$.` },
    { id: "U-DEMI", nom: "Rayon et diamètre confondus", conseil: r`Après un demi-cercle, l'ion revient à la distance $2r$ (le diamètre) de son point d'entrée.` },
    { id: "U-FILTRE", nom: "Filtre de vitesse mal écrit", conseil: r`Pas de déviation si $qE = qVB$, soit $V = \dfrac EB$, quel que soit le signe de $q$.` },
    { id: "U-TRAJ", nom: "Trajectoire mal établie", conseil: r`Dans $\vec E$ uniforme, le mouvement est parabolique : $y = \dfrac{qE}{2mV_0^2\cos^2\alpha}x^2 + \dots$ ; dans $\vec B$ uniforme, il est circulaire uniforme.` },
    { id: "U-TRAVAIL", nom: "Effet de la force magnétique mal compris", conseil: "La force magnétique est perpendiculaire à la vitesse : son travail est nul, la valeur de la vitesse ne change pas." },
    { id: "U-UNITE", nom: "Erreur d'unité", conseil: "Convertir cm en m et utiliser des masses en kg." },
    { id: "U-CALCUL", nom: "Erreur de calcul", conseil: "Refaire le calcul en gardant les puissances de 10 à part." },
  ],
  qcm: [
    // ─── Niveau 1 : cours ────────────────────────────────────────────────
    q("chu-1-01", 1, r`Une particule chargée entre dans un champ magnétique uniforme avec une vitesse perpendiculaire à $\vec B$ (poids négligé). Quel est son mouvement ?`, r`Circulaire uniforme`, [[r`Parabolique`, "U-TRAJ"], [r`Rectiligne uniformément accéléré`, "U-TRAVAIL"], [r`Circulaire de plus en plus rapide`, "U-TRAVAIL"]],
      r`La force $q\vec V \wedge \vec B$ est perpendiculaire à $\vec V$ et de valeur constante : vitesse constante et accélération normale constante, donc cercle parcouru à vitesse constante.`),
    q("chu-1-02", 1, r`Entre deux plaques parallèles soumises à une tension, comment est dirigé le champ électrique ?`, r`Perpendiculairement aux plaques, de la plaque $+$ vers la plaque $-$`, [[r`Perpendiculairement aux plaques, de la plaque $-$ vers la plaque $+$`, "U-SENS"], [r`Parallèlement aux plaques`, "U-SENS"], [r`Vers les potentiels croissants`, "U-SENS"]],
      r`$\vec E$ est orthogonal aux plaques et dirigé vers les potentiels décroissants, donc de la plaque positive vers la plaque négative.`),
    q("chu-1-03", 1, r`Un électron se trouve dans un champ électrique uniforme vertical dirigé vers le haut. Comment est dirigée la force électrique qu'il subit ?`, r`Verticalement, vers le bas`, [[r`Verticalement, vers le haut`, "U-SIGNE"], [r`Horizontalement`, "U-SENS"], [r`Il ne subit aucune force car il est en mouvement`, "U-TRAVAIL"]],
      r`$\vec F = q\vec E$ avec $q = -e < 0$ : la force est opposée au champ.`, "bac-c-2025-sn-pc-ex5"),
    q("chu-1-04", 1, r`Deux plaques distantes de $d = 6\ \text{cm}$ créent un champ uniforme $E = 8350\ \text{V/m}$. Que vaut la tension entre les plaques ?`, r`$501\ \text{V}$`, [[r`$50\,100\ \text{V}$`, "U-UNITE"], [r`$\approx 1{,}39 \times 10^5\ \text{V}$`, "U-CALCUL"], [r`$5{,}01\ \text{V}$`, "U-UNITE"]],
      r`$U = E\,d = 8350 \times 0{,}06 = 501\ \text{V}$ (la distance en mètres).`, "bac-d-2023-sn-pc-ex4"),
    q("chu-1-05", 1, r`Pourquoi la valeur de la vitesse d'une particule ne change-t-elle pas dans un champ magnétique uniforme ?`, r`La force magnétique est perpendiculaire à la vitesse : son travail est nul`, [[r`La force magnétique est nulle`, "U-TRAVAIL"], [r`La force magnétique est parallèle à la vitesse`, "U-TRAVAIL"], [r`Le champ magnétique est uniforme, donc il n'y a pas de force`, "U-TRAVAIL"]],
      r`Travail nul, donc énergie cinétique constante (théorème de l'énergie cinétique) : seule la direction de la vitesse change.`),

    // ─── Niveau 2 : méthode ─────────────────────────────────────────────
    q("chu-2-01", 2, r`Des ions $^{200}Hg^{2+}$ partent sans vitesse et sont accélérés par $U = 10^3\ \text{V}$ ($e = 1{,}6 \times 10^{-19}\ \text{C}$, $m_N = 1{,}67 \times 10^{-27}\ \text{kg}$). Que vaut leur vitesse ?`, r`$\approx 4{,}38 \times 10^4\ \text{m/s}$`, [[r`$\approx 3{,}10 \times 10^4\ \text{m/s}$`, "U-TEC"], [r`$\approx 1{,}92 \times 10^9\ \text{m/s}$`, "U-CALCUL"], [r`$\approx 6{,}19 \times 10^4\ \text{m/s}$`, "U-TEC"]],
      r`$\dfrac12mV^2 = qU$ avec $q = 2e$ et $m = 200\,m_N$ : $V = \sqrt{\dfrac{2 \times 3{,}2 \times 10^{-19} \times 10^3}{3{,}34 \times 10^{-25}}} \approx 4{,}38 \times 10^4\ \text{m/s}$. $1{,}92 \times 10^9$ est $V^2$.`, "bac-d-2022-sn-pc-ex4"),
    q("chu-2-02", 2, r`Dans un filtre de vitesse, $E = 6{,}38 \times 10^4\ \text{V/m}$ et $B = 3{,}2 \times 10^{-2}\ \text{T}$. Quelle est la vitesse des particules qui passent sans être déviées ?`, r`$\approx 1{,}99 \times 10^6\ \text{m/s}$`, [[r`$\approx 2{,}04 \times 10^3\ \text{m/s}$`, "U-FILTRE"], [r`$\approx 5{,}0 \times 10^{-7}\ \text{m/s}$`, "U-FILTRE"], [r`$\approx 6{,}2 \times 10^7\ \text{m/s}$`, "U-CALCUL"]],
      r`$qE = qVB$ donc $V = \dfrac EB = \dfrac{6{,}38 \times 10^4}{3{,}2 \times 10^{-2}} \approx 1{,}99 \times 10^6\ \text{m/s}$.`, "bac-c-2024-sc-pc-ex4"),
    q("chu-2-03", 2, r`Un électron ($m = 9{,}1 \times 10^{-31}\ \text{kg}$, $V_0 = 10^7\ \text{m/s}$) décrit dans un champ magnétique un arc de cercle de rayon $r = 20\ \text{cm}$. Que vaut $B$ ?`, r`$\approx 2{,}84 \times 10^{-4}\ \text{T}$`, [[r`$\approx 3{,}52 \times 10^3\ \text{T}$`, "U-RAYON"], [r`$\approx 2{,}84 \times 10^3\ \text{T}$`, "U-RAYON"], [r`$\approx 1{,}42 \times 10^{-4}\ \text{T}$`, "U-DEMI"]],
      r`$r = \dfrac{mV_0}{eB}$, donc $B = \dfrac{mV_0}{er} = \dfrac{9{,}1 \times 10^{-31} \times 10^7}{1{,}6 \times 10^{-19} \times 0{,}2} \approx 2{,}84 \times 10^{-4}\ \text{T}$.`, "bac-c-2025-sn-pc-ex5"),
    q("chu-2-04", 2, r`Deux ions entrent en $O$ dans un champ magnétique, décrivent chacun un demi-cercle (l'un vers le haut, l'autre vers le bas) et reviennent sur le côté d'entrée en $M$ et $N$, avec $r_2 = 2r_1$ et $MN = 10{,}02\ \text{cm}$. Que vaut $r_1$ ?`, r`$1{,}67\ \text{cm}$`, [[r`$3{,}34\ \text{cm}$`, "U-DEMI"], [r`$5{,}01\ \text{cm}$`, "U-DEMI"], [r`$\approx 2{,}5\ \text{cm}$`, "U-CALCUL"]],
      r`Chaque ion revient à $2r$ de $O$, de part et d'autre : $MN = 2r_1 + 2r_2 = 6r_1$, d'où $r_1 = \dfrac{10{,}02}{6} = 1{,}67\ \text{cm}$.`, "bac-d-2026-sc-pc-ex4"),
    q("chu-2-05", 2, r`Un ion positif de charge $e$ décrit un cercle de rayon $r = 1{,}67\ \text{cm}$ dans $B = 1\ \text{T}$ à $V = 4 \times 10^4\ \text{m/s}$ ($m_p = 1{,}67 \times 10^{-27}\ \text{kg}$). Lequel est-ce ?`, r`$^{40}K^+$`, [[r`$^{20}F^-$`, "U-SIGNE"], [r`$^{80}Br^-$`, "U-SIGNE"], [r`$^{10}Li^+$`, "U-CALCUL"]],
      r`$m = \dfrac{eBr}{V} = \dfrac{1{,}6 \times 10^{-19} \times 1{,}67 \times 10^{-2}}{4 \times 10^4} = 6{,}68 \times 10^{-26}\ \text{kg} = 40\,m_p$, et l'ion est positif.`, "bac-d-2026-sc-pc-ex4"),

    // ─── Niveau 3 : exemple corrigé ─────────────────────────────────────
    q("chu-3-01", 3, r`Spectrographe : $r_1 \approx 0{,}2418\ \text{m}$ pour $m_1 = 7{,}31 \times 10^{-26}\ \text{kg}$, et $m_2 = 7{,}47 \times 10^{-26}\ \text{kg}$ (même tension accélératrice, même $B$). Un élève écrit $\dfrac{r_2}{r_1} = \dfrac{m_2}{m_1}$. Après des demi-cercles, quelle est la bonne distance $MN$ entre les impacts ?`, r`$\approx 5{,}3\ \text{mm}$`, [[r`$\approx 10{,}6\ \text{mm}$`, "U-RAYON"], [r`$\approx 2{,}6\ \text{mm}$`, "U-DEMI"], [r`$\approx 53\ \text{mm}$`, "U-UNITE"]],
      r`Avec $V = \sqrt{\dfrac{2eU_0}{m}}$, $r = \dfrac{mV}{eB} = \dfrac1B\sqrt{\dfrac{2mU_0}{e}}$ : $r$ est proportionnel à $\sqrt m$. $r_2 = r_1\sqrt{\dfrac{m_2}{m_1}} \approx 0{,}2444\ \text{m}$, et $MN = 2(r_2 - r_1) \approx 5{,}3\ \text{mm}$.`, "bac-c-2015-sc-pc-ex3"),
    q("chu-3-02", 3, r`Un électron entre en $C$ avec une vitesse horizontale $V_0$ dans un champ $\vec E$ vertical dirigé vers le haut. Un élève écrit $y = +\dfrac{eE}{2mV_0^2}x^2 + y_C$. Que faut-il corriger ?`, r`L'électron est dévié vers le bas : $y = -\dfrac{eE}{2mV_0^2}x^2 + y_C$`, [[r`Rien : il est dévié vers le haut, dans le sens du champ`, "U-SIGNE"], [r`La trajectoire est rectiligne, pas parabolique`, "U-TRAJ"], [r`La trajectoire est un arc de cercle`, "U-TRAJ"]],
      r`$q = -e$ : la force $-e\vec E$ est vers le bas, $a_y = -\dfrac{eE}{m}$, d'où le signe $-$ devant $x^2$.`, "bac-c-2025-sn-pc-ex5"),
    q("chu-3-03", 3, r`Dans un filtre de vitesse ($\vec E$ et $\vec B$ perpendiculaires), un élève affirme : « si la charge change de signe, la particule est déviée ». Qu'en est-il ?`, r`Faux : les deux forces changent de sens ensemble et restent opposées`, [[r`Vrai : seule la force électrique change de sens`, "U-SIGNE"], [r`Vrai : seule la force magnétique change de sens`, "U-SIGNE"], [r`Faux, car la force magnétique est toujours nulle dans un filtre`, "U-TRAVAIL"]],
      r`$q\vec E$ et $q\vec V \wedge \vec B$ sont toutes deux proportionnelles à $q$ : la condition $V = \dfrac EB$ ne dépend pas du signe de $q$.`, "bac-c-2024-sc-pc-ex4"),
    q("chu-3-04", 3, r`Une particule ($\dfrac qmE = 4 \times 10^{11}\ \text{m/s}^2$) entre avec $V_0 = 2 \times 10^5\ \text{m/s}$ à $\alpha = 45^\circ$ sous l'horizontale. Un élève écrit $y = \dfrac{qE}{2mV_0^2}x^2 - x\tan\alpha$. Quel est le bon coefficient de $x^2$ (en $\text{m}^{-1}$) ?`, r`$10$`, [[r`$5$`, "U-TRAJ"], [r`$\approx 7{,}07$`, "U-TRAJ"], [r`$20$`, "U-CALCUL"]],
      r`En remplaçant $t = \dfrac{x}{V_0\cos\alpha}$, le coefficient est $\dfrac{qE}{2mV_0^2\cos^2\alpha} = \dfrac{4 \times 10^{11}}{2 \times 4 \times 10^{10} \times 0{,}5} = 10\ \text{m}^{-1}$.`, "bac-d-2023-sn-pc-ex4"),
    q("chu-3-05", 3, r`Trajectoire $y = 10x^2 - x$ ($x$, $y$ en m). Un élève place le point le plus bas en $(0{,}1\,;0)$. Quel est ce point ?`, r`$(0{,}05\ \text{m}\,;-0{,}025\ \text{m})$`, [[r`$(0{,}1\ \text{m}\,;0)$`, "U-TRAJ"], [r`$(0{,}05\ \text{m}\,;-0{,}05\ \text{m})$`, "U-CALCUL"], [r`$(0{,}05\ \text{m}\,;0{,}025\ \text{m})$`, "U-SIGNE"]],
      r`$\dfrac{dy}{dx} = 20x - 1 = 0$ pour $x = 0{,}05\ \text{m}$, et $y = 10 \times 0{,}0025 - 0{,}05 = -0{,}025\ \text{m}$. $(0{,}1\,;0)$ est le point où la particule recoupe l'axe.`, "bac-d-2023-sn-pc-ex4"),

    // ─── Niveau 4 : type bac D ──────────────────────────────────────────
    q("chu-4-01", 4, r`Des ions $^{202}Hg^{2+}$ partent sans vitesse et sont accélérés par $U = 10^3\ \text{V}$ ($e = 1{,}6 \times 10^{-19}\ \text{C}$, $m_N = 1{,}67 \times 10^{-27}\ \text{kg}$). Que vaut leur vitesse ?`, r`$\approx 4{,}36 \times 10^4\ \text{m/s}$`, [[r`$\approx 3{,}08 \times 10^4\ \text{m/s}$`, "U-TEC"], [r`$\approx 1{,}90 \times 10^9\ \text{m/s}$`, "U-CALCUL"], [r`$\approx 4{,}38 \times 10^4\ \text{m/s}$`, "U-CALCUL"]],
      r`$V = \sqrt{\dfrac{2qU}{m}} = \sqrt{\dfrac{2 \times 3{,}2 \times 10^{-19} \times 10^3}{202 \times 1{,}67 \times 10^{-27}}} \approx 4{,}36 \times 10^4\ \text{m/s}$. $4{,}38 \times 10^4$ est la vitesse de $^{200}Hg^{2+}$.`, "bac-d-2022-sn-pc-ex4"),
    q("chu-4-02", 4, r`Les ions $^{200}Hg^{2+}$ ($V \approx 4{,}38 \times 10^4\ \text{m/s}$) entrent dans un filtre de vitesse avec $E_1 = 6 \times 10^4\ \text{V/m}$ et $B_1 = 1\ \text{T}$. Que se passe-t-il ?`, r`Ils sont déviés, car le filtre ne laisse passer que $V = 6 \times 10^4\ \text{m/s}$`, [[r`Ils passent, car le filtre laisse passer toutes les vitesses`, "U-FILTRE"], [r`Ils passent, car $E_1 B_1 = 6 \times 10^4$`, "U-FILTRE"], [r`Ils passent, car leur charge est positive`, "U-SIGNE"]],
      r`Seuls les ions de vitesse $V = \dfrac{E_1}{B_1} = 6 \times 10^4\ \text{m/s}$ ne sont pas déviés. Les ions mercure sont plus lents.`, "bac-d-2022-sn-pc-ex4"),
    q("chu-4-03", 4, r`Après le filtre ($V = 6 \times 10^4\ \text{m/s}$), un ion de charge $|q| = e$ décrit un demi-cercle de rayon $r = 1{,}44\ \text{cm}$ dans $B = 1\ \text{T}$. Que vaut sa masse ?`, r`$3{,}84 \times 10^{-26}\ \text{kg}$`, [[r`$7{,}68 \times 10^{-26}\ \text{kg}$`, "U-DEMI"], [r`$\approx 1{,}38 \times 10^{-16}\ \text{kg}$`, "U-RAYON"], [r`$3{,}84 \times 10^{-24}\ \text{kg}$`, "U-UNITE"]],
      r`$r = \dfrac{mV}{eB}$, donc $m = \dfrac{eBr}{V} = \dfrac{1{,}6 \times 10^{-19} \times 1 \times 1{,}44 \times 10^{-2}}{6 \times 10^4} = 3{,}84 \times 10^{-26}\ \text{kg}$, soit environ 23 nucléons.`, "bac-d-2022-sn-pc-ex4"),
    q("chu-4-04", 4, r`Une particule entre en $O$ avec $V_0 = 2 \times 10^5\ \text{m/s}$ à l'angle $\alpha$ sous l'horizontale, dans un champ vertical où $\dfrac{qE}{m} = 4 \times 10^{11}\ \text{m/s}^2$. Pour quelle valeur de $\alpha$ passe-t-elle par $O'(l = 10\ \text{cm}\,;0)$ ?`, r`$45^\circ$`, [[r`$90^\circ$`, "U-CALCUL"], [r`$22{,}5^\circ$`, "U-CALCUL"], [r`$0^\circ$`, "U-TRAJ"]],
      r`$O'$ est sur la trajectoire : $\dfrac{qEl}{2mV_0^2\cos^2\alpha} = \tan\alpha$, soit $\sin 2\alpha = \dfrac{qEl}{mV_0^2} = \dfrac{4 \times 10^{11} \times 0{,}1}{4 \times 10^{10}} = 1$, donc $2\alpha = 90^\circ$.`, "bac-d-2023-sn-pc-ex4"),
    q("chu-4-05", 4, r`Dans un champ $\vec E$ vertical, deux ions de charges opposées entrent en $O$ à la même vitesse : $y_1 \approx 1{,}5\,x^2$ et $y_2 \approx -0{,}75\,x^2$ (en m). Ils sortent à $x = 0{,}2\ \text{m}$. Quelle distance sépare les points de sortie ?`, r`$\approx 9\ \text{cm}$`, [[r`$\approx 3\ \text{cm}$`, "U-SIGNE"], [r`$\approx 6\ \text{cm}$`, "U-CALCUL"], [r`$\approx 45\ \text{cm}$`, "U-TRAJ"]],
      r`$y_1 = 1{,}5 \times 0{,}04 = 0{,}06\ \text{m}$ et $y_2 = -0{,}75 \times 0{,}04 = -0{,}03\ \text{m}$ : ils sont de part et d'autre de l'axe, $M'N' = 0{,}06 + 0{,}03 = 0{,}09\ \text{m}$.`, "bac-d-2026-sc-pc-ex4"),

    // ─── Niveau 5 : type bac C ──────────────────────────────────────────
    q("chu-5-01", 5, r`Des ions $^{12}CO_2^+$ ($m_1 = 7{,}31 \times 10^{-26}\ \text{kg}$, charge $e$) sont accélérés sans vitesse initiale par $U_0 = 4 \times 10^3\ \text{V}$, puis entrent dans $B = 0{,}25\ \text{T}$. Que vaut le rayon de leur trajectoire ?`, r`$\approx 0{,}242\ \text{m}$`, [[r`$\approx 0{,}060\ \text{m}$`, "U-RAYON"], [r`$\approx 0{,}484\ \text{m}$`, "U-DEMI"], [r`$\approx 0{,}015\ \text{m}$`, "U-RAYON"]],
      r`$r_1 = \dfrac{m_1V_1}{eB} = \dfrac1B\sqrt{\dfrac{2m_1U_0}{e}} = 4 \times \sqrt{\dfrac{2 \times 7{,}31 \times 10^{-26} \times 4 \times 10^3}{1{,}6 \times 10^{-19}}} \approx 0{,}242\ \text{m}$. $0{,}484\ \text{m}$ est le diamètre.`, "bac-c-2015-sc-pc-ex3"),
    q("chu-5-02", 5, r`À la sortie d'un champ magnétique de longueur $a = 50\ \text{cm}$, une particule a été déviée de $d = 10\ \text{cm}$ ; la géométrie donne $r^2 = (r - d)^2 + a^2$. Que vaut le rayon $r$ ?`, r`$1{,}3\ \text{m}$`, [[r`$1{,}2\ \text{m}$`, "U-SIGNE"], [r`$2{,}6\ \text{m}$`, "U-CALCUL"], [r`$\approx 0{,}51\ \text{m}$`, "U-CALCUL"]],
      r`$r^2 = r^2 - 2rd + d^2 + a^2$, donc $r = \dfrac{d^2 + a^2}{2d} = \dfrac{0{,}01 + 0{,}25}{0{,}2} = 1{,}3\ \text{m}$.`, "bac-c-2024-sc-pc-ex4"),
    q("chu-5-03", 5, r`Les particules sortent d'un filtre ($V = \dfrac EB$) et décrivent dans $B$ un cercle de rayon $r = 1{,}3\ \text{m}$, avec $E = 6{,}38 \times 10^4\ \text{V/m}$ et $B = 3{,}2 \times 10^{-2}\ \text{T}$. Que vaut $\dfrac{|q|}{m}$ ?`, r`$\approx 4{,}8 \times 10^7\ \text{C/kg}$`, [[r`$\approx 1{,}5 \times 10^6\ \text{C/kg}$`, "U-RAYON"], [r`$\approx 2{,}1 \times 10^{-8}\ \text{C/kg}$`, "U-RAYON"], [r`$\approx 9{,}6 \times 10^7\ \text{C/kg}$`, "U-CALCUL"]],
      r`$r = \dfrac{mV}{|q|B} = \dfrac{mE}{|q|B^2}$, donc $\dfrac{|q|}{m} = \dfrac{E}{rB^2} = \dfrac{6{,}38 \times 10^4}{1{,}3 \times 1{,}024 \times 10^{-3}} \approx 4{,}8 \times 10^7\ \text{C/kg}$.`, "bac-c-2024-sc-pc-ex4"),
    q("chu-5-04", 5, r`Ces particules ont la charge $q = 2e$ et $\dfrac qm \approx 4{,}8 \times 10^7\ \text{C/kg}$ ; un nucléon a une masse d'environ $1835\,m_e$, avec $m_e = 9{,}1 \times 10^{-31}\ \text{kg}$. Que sont-elles ?`, r`Des particules $\alpha$ ($^4_2He$)`, [[r`Des deutons ($^2_1H$)`, "U-CALCUL"], [r`Des protons`, "U-CALCUL"], [r`Des électrons`, "U-SIGNE"]],
      r`$m = \dfrac{2e}{4{,}8 \times 10^7} \approx 6{,}7 \times 10^{-27}\ \text{kg}$, soit $\dfrac{m}{1835\,m_e} \approx 4$ nucléons, avec la charge $2e$ : noyau d'hélium. En oubliant le facteur 2 de la charge, on trouverait 2 nucléons.`, "bac-c-2024-sc-pc-ex4"),
    q("chu-5-05", 5, r`Un électron ($m = 9{,}1 \times 10^{-31}\ \text{kg}$) entre en $C(0\,;r)$, avec $r = 0{,}2\ \text{m}$, à la vitesse horizontale $V_0 = 10^7\ \text{m/s}$, dans un champ $\vec E$ vertical vers le haut. Sa trajectoire est $y = -\dfrac{eE}{2mV_0^2}x^2 + r$. Quelle valeur de $E$ le fait sortir en $D(0{,}2\ \text{m}\,;0)$ ?`, r`$\approx 5{,}69 \times 10^3\ \text{V/m}$`, [[r`$\approx 2{,}84 \times 10^3\ \text{V/m}$`, "U-TRAJ"], [r`$\approx 56{,}9\ \text{V/m}$`, "U-UNITE"], [r`$\approx 1{,}14 \times 10^4\ \text{V/m}$`, "U-CALCUL"]],
      r`En $D$ : $0 = -\dfrac{eE}{2mV_0^2}(0{,}2)^2 + 0{,}2$, d'où $E = \dfrac{2mV_0^2 \times 0{,}2}{e \times 0{,}04} = \dfrac{10\,mV_0^2}{e} \approx 5{,}69 \times 10^3\ \text{V/m}$.`, "bac-c-2025-sn-pc-ex5"),
  ],
  exercices,
};
