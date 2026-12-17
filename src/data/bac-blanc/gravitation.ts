/**
 * Banque « bac blanc quotidien » : Gravitation et satellites
 * (physique-chimie, bac C et D).
 *
 * Banque DE DÉPART (voir complexes.ts). Niveau 4 : annales de bac D ;
 * niveau 5 : annales de bac C. Réponses recalculées par
 * scripts/qcm_checks/gravitation.py.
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

const TERRE = r`$G = 6{,}67 \times 10^{-11}\ \text{SI}$, $M = 6 \times 10^{24}\ \text{kg}$`;

const exercices: ExerciceEcrit[] = [
  {
    id: "grav-ecrit-01",
    titre: "La station spatiale internationale",
    source: "bac-d-2024-sn-pc-ex5",
    difficulte: 1,
    enonce: r`On donne ${TERRE} (masse de la Terre) et $R = 6400\ \text{km}$ (rayon de la Terre). La station ISS, de masse $m$, tourne autour de la Terre d'un mouvement circulaire uniforme à l'altitude $h = 400\ \text{km}$.

**1.** Exprimer la force $F$ exercée par la Terre sur la station en fonction de $G$, $M$, $m$, $R$ et $h$.

**2.** Exprimer la vitesse $V$ de la station en fonction de $m$, $F$, $R$ et $h$, puis en fonction de $G$, $M$, $R$ et $h$. La calculer.

**3.** Exprimer et calculer la période $T$. Combien de tours la station fait-elle en une journée ?

**4.** L'énergie potentielle du système {ISS-Terre} est $E_p = -\dfrac{GMm}{R + h}$. Exprimer son énergie mécanique.`,
    corrige: r`**1.** $F = \dfrac{GMm}{(R + h)^2}$, attractive, dirigée vers le centre de la Terre.

**2.** Mouvement circulaire uniforme : $F = m\dfrac{V^2}{R + h}$, donc $V = \sqrt{\dfrac{F(R + h)}{m}} = \sqrt{\dfrac{GM}{R + h}} = \sqrt{\dfrac{6{,}67 \times 10^{-11} \times 6 \times 10^{24}}{6{,}8 \times 10^6}} \approx 7{,}67 \times 10^3\ \text{m/s}$.

**3.** $T = \dfrac{2\pi(R + h)}{V} \approx 5{,}57 \times 10^3\ \text{s}$. En une journée : $\dfrac{86\,400}{5{,}57 \times 10^3} \approx 15{,}5$ tours.

**4.** $E_c = \dfrac12mV^2 = \dfrac{GMm}{2(R + h)}$, donc $E_m = E_c + E_p = -\dfrac{GMm}{2(R + h)}$.`,
    bareme: [
      { question: "1", critere: "F = GMm/(R + h)², distance au CENTRE de la Terre", points: 1 },
      { question: "2", critere: "Accélération normale V²/r, V ≈ 7,67 km/s", points: 1.5 },
      { question: "3", critere: "T = 2π(R + h)/V ≈ 5,57 × 10³ s, ≈ 15,5 tours", points: 1 },
      { question: "4", critere: "Ec = GMm/(2r), Em = −GMm/(2r)", points: 1 },
    ],
    relu: false,
  },
  {
    id: "grav-ecrit-02",
    titre: "Masse de la Terre et satellite géostationnaire",
    source: "bac-d-2018-sn-pc-ex3",
    difficulte: 2,
    enonce: r`On donne $G = 6{,}67 \times 10^{-11}\ \text{SI}$, la période de rotation de la Terre sur elle-même $T = 86\,400\ \text{s}$ et le rayon de la Terre $R = 6380\ \text{km}$.

**1.** Un satellite $S$ de masse $m$ décrit une orbite circulaire à l'altitude $Z$ autour de la Terre (masse $M$).

**1.1.** Donner les caractéristiques de la force $\vec F$ exercée par la Terre sur $S$.

**1.2.** Montrer que le mouvement est uniforme et exprimer la vitesse $V$.

**1.3.** Exprimer la période en fonction de $G$, $M$ et $r = R + Z$, et montrer que $\dfrac{T^2}{r^3}$ est la même pour tous les satellites de la Terre.

**2.** La Lune décrit une orbite circulaire de rayon $385\,000\ \text{km}$ en $27{,}3$ jours. Calculer la masse de la Terre.

**3.** Qu'est-ce qu'un satellite géostationnaire ? Exprimer puis calculer son altitude.`,
    corrige: r`**1.1.** Force appliquée en $S$, dirigée de $S$ vers le centre $O$ de la Terre, d'intensité $F = \dfrac{GMm}{(R + Z)^2}$.

**1.2.** $\vec a = \dfrac{\vec F}{m}$ est centripète : composante tangentielle $\dfrac{dV}{dt} = 0$, le mouvement est uniforme. Puis $\dfrac{V^2}{R + Z} = \dfrac{GM}{(R + Z)^2}$, d'où $V = \sqrt{\dfrac{GM}{R + Z}}$.

**1.3.** $T = \dfrac{2\pi r}{V} = 2\pi\sqrt{\dfrac{r^3}{GM}}$, donc $\dfrac{T^2}{r^3} = \dfrac{4\pi^2}{GM}$ ne dépend que de la Terre (troisième loi de Kepler).

**2.** $M = \dfrac{4\pi^2r^3}{GT^2}$ avec $r = 3{,}85 \times 10^8\ \text{m}$ et $T = 27{,}3 \times 86\,400 \approx 2{,}36 \times 10^6\ \text{s}$ : $M \approx 6{,}07 \times 10^{24}\ \text{kg}$.

**3.** Il paraît immobile pour un observateur terrestre : orbite dans le plan de l'équateur, même sens de rotation que la Terre, période $86\,400\ \text{s}$. $Z = \sqrt[3]{\dfrac{GMT^2}{4\pi^2}} - R \approx 4{,}25 \times 10^7 - 6{,}38 \times 10^6 \approx 3{,}61 \times 10^7\ \text{m}$.`,
    bareme: [
      { question: "1.1", critere: "Quatre caractéristiques de la force, avec R + Z", points: 1 },
      { question: "1.2", critere: "Accélération centripète, mouvement uniforme, V", points: 1 },
      { question: "1.3", critere: "T = 2π√(r³/GM), T²/r³ = 4π²/(GM)", points: 1 },
      { question: "2", critere: "Conversion en m et en s, M ≈ 6,07 × 10²⁴ kg", points: 1.5 },
      { question: "3", critere: "Définition, Z = r − R ≈ 36 000 km", points: 1.5 },
    ],
    relu: false,
  },
  {
    id: "grav-ecrit-03",
    titre: "Changer d'orbite : énergie à fournir",
    source: "bac-c-2014-sc-pc-ex3",
    difficulte: 3,
    enonce: r`Données : $M = 6 \times 10^{24}\ \text{kg}$ ; $R = 6380\ \text{km}$ ; $m = 1000\ \text{kg}$ ; $r_1 = 6700\ \text{km}$ ; $G = 6{,}67 \times 10^{-11}\ \text{SI}$ ; $T^2 = (24\ \text{h})^2 = 7{,}5 \times 10^9\ \text{s}^2$ ; $\pi^2 \approx 10$.

Un satellite de masse $m$ décrit une orbite circulaire de rayon $r$ autour de la Terre, dans le référentiel géocentrique.

**1.1.** Donner l'expression vectorielle de la force exercée par la Terre, avec le vecteur unitaire $\vec u$ dirigé du centre $O$ de la Terre vers le satellite.

**1.2.** Montrer que le mouvement est circulaire uniforme.

**1.3.** Exprimer $V$ et $T$ en fonction de $G$, $M$ et $r$.

**2.** Définir un satellite géostationnaire et calculer le rayon $r_2$ de son orbite.

**3.** Le satellite passe d'une orbite basse de rayon $r_1$ à l'orbite géostationnaire.

**3.1.** Exprimer $E_c$ en fonction de $G$, $M$, $m$ et $r$.

**3.2.** Avec $E_p = -\dfrac{GMm}{r}$, exprimer $E_m$, puis $E_m$ et $E_p$ en fonction de $E_c$.

**3.3.** Exprimer et calculer l'énergie $W$ à fournir au satellite.`,
    corrige: r`**1.1.** $\vec F = -\dfrac{GMm}{r^2}\vec u$.

**1.2.** $\vec a = -\dfrac{GM}{r^2}\vec u$ est centripète : $\dfrac{dV}{dt} = 0$, la vitesse est constante sur le cercle.

**1.3.** $\dfrac{V^2}{r} = \dfrac{GM}{r^2}$ : $V = \sqrt{\dfrac{GM}{r}}$ et $T = \dfrac{2\pi r}{V} = 2\pi\sqrt{\dfrac{r^3}{GM}}$.

**2.** Il paraît immobile depuis la Terre : orbite équatoriale, même sens et même période que la rotation de la Terre. $r_2 = \left(\dfrac{GMT^2}{4\pi^2}\right)^{1/3} = \left(\dfrac{6{,}67 \times 10^{-11} \times 6 \times 10^{24} \times 7{,}5 \times 10^9}{40}\right)^{1/3} \approx 4{,}22 \times 10^7\ \text{m}$.

**3.1.** $E_c = \dfrac12mV^2 = \dfrac{GMm}{2r}$.

**3.2.** $E_m = -\dfrac{GMm}{2r}$, donc $E_m = -E_c$ et $E_p = -2E_c$.

**3.3.** $W = E_m(r_2) - E_m(r_1) = \dfrac{GMm}{2}\left(\dfrac1{r_1} - \dfrac1{r_2}\right) \approx 2{,}5 \times 10^{10}\ \text{J}$.`,
    bareme: [
      { question: "1", critere: "Force vectorielle, accélération centripète, V et T", points: 1.5 },
      { question: "2", critere: "Définition et r2 ≈ 4,22 × 10⁷ m", points: 1 },
      { question: "3.1-3.2", critere: "Ec = GMm/(2r), Em = −Ec, Ep = −2Ec", points: 1 },
      { question: "3.3", critere: "W = ΔEm > 0, ≈ 2,5 × 10¹⁰ J", points: 1 },
    ],
    relu: false,
  },
];

export const GRAVITATION: ChapitreBanque = {
  id: "gravitation",
  nom: "Gravitation et satellites",
  matiere: "pc",
  series: "C et D",
  filieres: ["C", "D"],
  niveaux: {
    1: { titre: "Cours", description: "Loi de gravitation, mouvement circulaire uniforme, satellite géostationnaire, loi de Kepler." },
    2: { titre: "Méthode", description: "Vitesse, période, champ de gravitation à une altitude donnée." },
    3: { titre: "Exemple corrigé", description: "Trouver l'étape fausse dans une correction." },
    4: { titre: "Type bac D", description: "Exercices de gravitation des annales de bac D." },
    5: { titre: "Type bac C", description: "Exercices de gravitation des annales de bac C." },
  },
  erreurs: [
    { id: "G-RAYON", nom: "Rayon de l'orbite et altitude confondus", conseil: r`La distance qui compte est celle au CENTRE de la Terre : $r = R + h$. L'altitude $h$ se compte depuis le sol.` },
    { id: "G-FORCE", nom: "Loi de gravitation mal écrite", conseil: r`$F = \dfrac{GMm}{r^2}$ (en $\dfrac1{r^2}$), et l'accélération vaut $\dfrac{GM}{r^2}$, indépendante de la masse du satellite.` },
    { id: "G-VITESSE", nom: "Vitesse orbitale fausse", conseil: r`$\dfrac{V^2}{r} = \dfrac{GM}{r^2}$ donne $V = \sqrt{\dfrac{GM}{r}}$, sans facteur 2.` },
    { id: "G-PERIODE", nom: "Période mal calculée", conseil: r`$T = \dfrac{2\pi r}{V} = 2\pi\sqrt{\dfrac{r^3}{GM}}$ : un tour complet, c'est le périmètre $2\pi r$.` },
    { id: "G-ENERGIE", nom: "Énergies mal reliées", conseil: r`Sur une orbite circulaire : $E_c = \dfrac{GMm}{2r}$, $E_p = -\dfrac{GMm}{r} = -2E_c$, $E_m = -\dfrac{GMm}{2r} = -E_c$.` },
    { id: "G-GEO", nom: "Satellite géostationnaire mal compris", conseil: "Orbite dans le plan de l'équateur, même sens et même période que la rotation de la Terre : il paraît immobile vu du sol." },
    { id: "G-MASSE", nom: "Masse du satellite mal utilisée", conseil: "La vitesse et la période d'un satellite ne dépendent pas de sa masse, seulement de M et de r." },
    { id: "G-UNITE", nom: "Erreur d'unité", conseil: "Tout en SI : km → m, jours → s." },
    { id: "G-CALCUL", nom: "Erreur de calcul", conseil: "Refaire le calcul en gardant les puissances de 10 à part, sans oublier racines et puissances." },
  ],
  qcm: [
    // ─── Niveau 1 : cours ────────────────────────────────────────────────
    q("grav-1-01", 1, r`Un satellite de masse $m = 1000\ \text{kg}$ est à $r = 6{,}8 \times 10^6\ \text{m}$ du centre de la Terre (${TERRE}). Que vaut la force de gravitation qu'il subit ?`, r`$\approx 8{,}65 \times 10^3\ \text{N}$`, [[r`$\approx 5{,}89 \times 10^{10}\ \text{N}$`, "G-FORCE"], [r`$\approx 2{,}50 \times 10^6\ \text{N}$`, "G-RAYON"], [r`$\approx 8{,}65 \times 10^9\ \text{N}$`, "G-UNITE"]],
      r`$F = \dfrac{GMm}{r^2} = \dfrac{6{,}67 \times 10^{-11} \times 6 \times 10^{24} \times 1000}{(6{,}8 \times 10^6)^2} \approx 8{,}65 \times 10^3\ \text{N}$.`),
    q("grav-1-02", 1, r`Pourquoi le mouvement circulaire d'un satellite soumis à la seule attraction de la Terre est-il uniforme ?`, r`Son accélération est centripète : sa composante tangentielle $\dfrac{dV}{dt}$ est nulle`, [[r`Parce qu'aucune force ne s'exerce sur lui dans le vide`, "G-FORCE"], [r`Parce que la force de gravitation est tangente à la trajectoire`, "G-FORCE"], [r`Parce que sa masse est faible devant celle de la Terre`, "G-MASSE"]],
      r`$\vec a = \dfrac{\vec F}{m}$ est dirigée vers le centre : $a_t = \dfrac{dV}{dt} = 0$, donc $V$ est constante.`, "bac-d-2016-sc-pc-ex3"),
    q("grav-1-03", 1, r`Qu'est-ce qu'un satellite géostationnaire ?`, r`Un satellite sur une orbite équatoriale, qui tourne dans le même sens et avec la même période que la Terre`, [[r`Un satellite immobile dans l'espace`, "G-GEO"], [r`Un satellite qui passe au-dessus des pôles en $24\ \text{h}$`, "G-GEO"], [r`Un satellite à l'altitude de $400\ \text{km}$`, "G-GEO"]],
      r`Il paraît immobile pour un observateur terrestre parce qu'il accompagne la rotation de la Terre, dans le plan de l'équateur.`, "bac-c-2014-sc-pc-ex3"),
    q("grav-1-04", 1, r`Deux satellites de masses différentes sont sur la même orbite circulaire. Que peut-on dire de leurs vitesses ?`, r`Elles sont égales : $V = \sqrt{\dfrac{GM}{r}}$ ne dépend pas de la masse du satellite`, [[r`Le plus lourd va plus vite`, "G-MASSE"], [r`Le plus léger va plus vite`, "G-MASSE"], [r`On ne peut pas savoir sans leurs masses`, "G-MASSE"]],
      r`La masse $m$ se simplifie dans $m\dfrac{V^2}{r} = \dfrac{GMm}{r^2}$.`),
    q("grav-1-05", 1, r`Que dit la troisième loi de Kepler pour les satellites d'un même astre de masse $M$ ?`, r`$\dfrac{T^2}{r^3} = \dfrac{4\pi^2}{GM}$, la même pour tous`, [[r`$\dfrac{T}{r} = \dfrac{2\pi}{GM}$`, "G-PERIODE"], [r`$\dfrac{T^2}{r^3} = \dfrac{GM}{4\pi^2}$`, "G-PERIODE"], [r`$T^2 r^3$ est constant`, "G-PERIODE"]],
      r`De $T = 2\pi\sqrt{\dfrac{r^3}{GM}}$ on tire $\dfrac{T^2}{r^3} = \dfrac{4\pi^2}{GM}$, qui ne dépend que de l'astre attracteur.`, "bac-d-2018-sn-pc-ex3"),

    // ─── Niveau 2 : méthode ─────────────────────────────────────────────
    q("grav-2-01", 2, r`L'ISS est à l'altitude $h = 400\ \text{km}$ ; la Terre a pour rayon $R = 6400\ \text{km}$ (${TERRE}). Que vaut la vitesse de la station ?`, r`$\approx 7{,}67 \times 10^3\ \text{m/s}$`, [[r`$\approx 3{,}16 \times 10^4\ \text{m/s}$`, "G-RAYON"], [r`$\approx 7{,}91 \times 10^3\ \text{m/s}$`, "G-RAYON"], [r`$\approx 5{,}89 \times 10^7\ \text{m/s}$`, "G-CALCUL"]],
      r`$V = \sqrt{\dfrac{GM}{R + h}} = \sqrt{\dfrac{4{,}0 \times 10^{14}}{6{,}8 \times 10^6}} \approx 7{,}67 \times 10^3\ \text{m/s}$. Avec $h$ seul, on oublie que la distance se compte depuis le centre.`, "bac-d-2024-sn-pc-ex5"),
    q("grav-2-02", 2, r`Le satellite tourne à $V_0 \approx 7{,}67 \times 10^3\ \text{m/s}$ sur l'orbite de rayon $R + h_0 = 6{,}8 \times 10^6\ \text{m}$. Que vaut sa période ?`, r`$\approx 5{,}57 \times 10^3\ \text{s}$`, [[r`$\approx 328\ \text{s}$`, "G-RAYON"], [r`$\approx 886\ \text{s}$`, "G-PERIODE"], [r`$\approx 5{,}24 \times 10^3\ \text{s}$`, "G-RAYON"]],
      r`$T_0 = \dfrac{2\pi(R + h_0)}{V_0} = \dfrac{2\pi \times 6{,}8 \times 10^6}{7{,}67 \times 10^3} \approx 5{,}57 \times 10^3\ \text{s}$, environ 1 h 33 min.`, "bac-d-2020-sc-pc-ex4"),
    q("grav-2-03", 2, r`Que vaut l'intensité du champ de gravitation terrestre à l'altitude $h = 400\ \text{km}$ ($R = 6400\ \text{km}$, ${TERRE}) ?`, r`$\approx 8{,}65\ \text{N/kg}$`, [[r`$\approx 9{,}77\ \text{N/kg}$`, "G-RAYON"], [r`$\approx 2{,}5 \times 10^3\ \text{N/kg}$`, "G-RAYON"], [r`$\approx 5{,}89 \times 10^7\ \text{N/kg}$`, "G-FORCE"]],
      r`$\mathcal G = \dfrac{GM}{(R + h)^2} = \dfrac{4{,}0 \times 10^{14}}{(6{,}8 \times 10^6)^2} \approx 8{,}65\ \text{N/kg}$ : c'est aussi l'accélération du satellite.`, "bac-d-2020-sc-pc-ex4"),
    q("grav-2-04", 2, r`La Terre tourne autour du Soleil ($M_S = 2 \times 10^{30}\ \text{kg}$) sur un cercle de rayon $r = 1{,}5 \times 10^{11}\ \text{m}$ ($G = 6{,}67 \times 10^{-11}\ \text{SI}$). Que vaut sa vitesse ?`, r`$\approx 2{,}98 \times 10^4\ \text{m/s}$`, [[r`$\approx 8{,}89 \times 10^8\ \text{m/s}$`, "G-CALCUL"], [r`$\approx 9{,}43 \times 10^5\ \text{m/s}$`, "G-UNITE"], [r`$\approx 4{,}22 \times 10^4\ \text{m/s}$`, "G-VITESSE"]],
      r`$V = \sqrt{\dfrac{GM_S}{r}} = \sqrt{\dfrac{6{,}67 \times 10^{-11} \times 2 \times 10^{30}}{1{,}5 \times 10^{11}}} \approx 2{,}98 \times 10^4\ \text{m/s}$, environ $30\ \text{km/s}$.`, "bac-d-2016-sc-pc-ex3"),
    q("grav-2-05", 2, r`Avec $r = 1{,}5 \times 10^{11}\ \text{m}$ et $V \approx 2{,}98 \times 10^4\ \text{m/s}$, que vaut la période de révolution de la Terre autour du Soleil ?`, r`$\approx 366\ \text{jours}$`, [[r`$\approx 8\,779\ \text{jours}$`, "G-UNITE"], [r`$\approx 58\ \text{jours}$`, "G-PERIODE"], [r`$\approx 183\ \text{jours}$`, "G-PERIODE"]],
      r`$T = \dfrac{2\pi r}{V} \approx 3{,}16 \times 10^7\ \text{s}$, et $\dfrac{3{,}16 \times 10^7}{86\,400} \approx 366\ \text{jours}$. $8\,779$ est le nombre d'HEURES.`, "bac-d-2016-sc-pc-ex3"),

    // ─── Niveau 3 : exemple corrigé ─────────────────────────────────────
    q("grav-3-01", 3, r`Un satellite de $1000\ \text{kg}$ est sur une orbite de rayon $r_1 = 6{,}7 \times 10^6\ \text{m}$ (${TERRE}). Un élève écrit $E_m = -\dfrac{GMm}{r_1}$. Quelle est la bonne valeur de $E_m$ ?`, r`$\approx -2{,}99 \times 10^{10}\ \text{J}$`, [[r`$\approx -5{,}97 \times 10^{10}\ \text{J}$`, "G-ENERGIE"], [r`$\approx +2{,}99 \times 10^{10}\ \text{J}$`, "G-ENERGIE"], [r`$\approx -1{,}49 \times 10^{10}\ \text{J}$`, "G-CALCUL"]],
      r`L'élève a écrit $E_p$ seule. $E_m = E_c + E_p = \dfrac{GMm}{2r_1} - \dfrac{GMm}{r_1} = -\dfrac{GMm}{2r_1} \approx -2{,}99 \times 10^{10}\ \text{J}$.`, "bac-c-2014-sc-pc-ex3"),
    q("grav-3-02", 3, r`L'orbite géostationnaire a pour rayon $r_2 \approx 4{,}22 \times 10^7\ \text{m}$ ; la Terre a pour rayon $R = 6380\ \text{km}$. Un élève donne l'altitude $42\,200\ \text{km}$. Quelle est la bonne altitude ?`, r`$\approx 35\,800\ \text{km}$`, [[r`$\approx 42\,200\ \text{km}$`, "G-RAYON"], [r`$\approx 48\,600\ \text{km}$`, "G-RAYON"], [r`$\approx 3\,580\ \text{km}$`, "G-UNITE"]],
      r`L'altitude se compte depuis le sol : $Z = r_2 - R \approx 42\,200 - 6\,380 \approx 35\,800\ \text{km}$.`, "bac-c-2014-sc-pc-ex3"),
    q("grav-3-03", 3, r`Pour passer de l'orbite $r_1$ à l'orbite $r_2 > r_1$, un élève écrit $W = E_m(r_1) - E_m(r_2)$ et trouve une énergie négative. Quelle est la bonne expression ?`, r`$W = \dfrac{GMm}{2}\left(\dfrac1{r_1} - \dfrac1{r_2}\right) > 0$`, [[r`$W = \dfrac{GMm}{2}\left(\dfrac1{r_2} - \dfrac1{r_1}\right)$`, "G-ENERGIE"], [r`$W = GMm\left(\dfrac1{r_1} - \dfrac1{r_2}\right)$`, "G-ENERGIE"], [r`$W = \dfrac{GMm}{2}(r_2 - r_1)$`, "G-CALCUL"]],
      r`L'énergie fournie est la variation (finale moins initiale) de $E_m = -\dfrac{GMm}{2r}$ : $W = E_m(r_2) - E_m(r_1) = \dfrac{GMm}{2}\left(\dfrac1{r_1} - \dfrac1{r_2}\right)$, positive car on monte.`, "bac-d-2020-sc-pc-ex4"),
    q("grav-3-04", 3, r`La Lune décrit un cercle de rayon $385\,000\ \text{km}$ en $27{,}3$ jours ($G = 6{,}67 \times 10^{-11}\ \text{SI}$). Un élève calcule $M = \dfrac{4\pi^2r^3}{GT^2}$ avec $r$ en km. Quelle est la bonne masse de la Terre ?`, r`$\approx 6{,}07 \times 10^{24}\ \text{kg}$`, [[r`$\approx 6{,}07 \times 10^{15}\ \text{kg}$`, "G-UNITE"], [r`$\approx 4{,}5 \times 10^{34}\ \text{kg}$`, "G-UNITE"], [r`$\approx 1{,}58 \times 10^{16}\ \text{kg}$`, "G-PERIODE"]],
      r`En SI : $r = 3{,}85 \times 10^8\ \text{m}$ et $T = 27{,}3 \times 86\,400 \approx 2{,}36 \times 10^6\ \text{s}$, d'où $M \approx 6{,}07 \times 10^{24}\ \text{kg}$.`, "bac-d-2018-sn-pc-ex3"),
    q("grav-3-05", 3, r`Sur une orbite circulaire, un élève écrit $E_c = -E_p$. Quelle est la bonne relation ?`, r`$E_c = -\dfrac{E_p}{2}$`, [[r`$E_c = -E_p$`, "G-ENERGIE"], [r`$E_c = \dfrac{E_p}{2}$`, "G-ENERGIE"], [r`$E_c = -2E_p$`, "G-ENERGIE"]],
      r`$E_c = \dfrac{GMm}{2r}$ et $E_p = -\dfrac{GMm}{r}$, donc $E_c = -\dfrac{E_p}{2}$ et $E_m = \dfrac{E_p}{2}$.`, "bac-d-2020-sc-pc-ex4"),

    // ─── Niveau 4 : type bac D ──────────────────────────────────────────
    q("grav-4-01", 4, r`La Lune décrit un cercle de rayon $r = 3{,}85 \times 10^8\ \text{m}$ avec la période $T = 27{,}3\ \text{jours}$ ($G = 6{,}67 \times 10^{-11}\ \text{SI}$). Que vaut la masse de la Terre ?`, r`$\approx 6{,}07 \times 10^{24}\ \text{kg}$`, [[r`$\approx 4{,}5 \times 10^{34}\ \text{kg}$`, "G-UNITE"], [r`$\approx 1{,}58 \times 10^{16}\ \text{kg}$`, "G-PERIODE"], [r`$\approx 6{,}07 \times 10^{15}\ \text{kg}$`, "G-UNITE"]],
      r`$M = \dfrac{4\pi^2r^3}{GT^2}$ avec $T = 27{,}3 \times 86\,400\ \text{s}$. $4{,}5 \times 10^{34}$ vient de $T$ laissé en jours.`, "bac-d-2018-sn-pc-ex3"),
    q("grav-4-02", 4, r`Avec $M \approx 6{,}07 \times 10^{24}\ \text{kg}$, $T = 86\,400\ \text{s}$ et $R = 6380\ \text{km}$, à quelle altitude se trouve un satellite géostationnaire ?`, r`$\approx 3{,}61 \times 10^7\ \text{m}$`, [[r`$\approx 4{,}25 \times 10^7\ \text{m}$`, "G-RAYON"], [r`$\approx 4{,}88 \times 10^7\ \text{m}$`, "G-RAYON"], [r`$\approx 3{,}61 \times 10^4\ \text{m}$`, "G-UNITE"]],
      r`$r = \sqrt[3]{\dfrac{GMT^2}{4\pi^2}} \approx 4{,}25 \times 10^7\ \text{m}$ est le RAYON de l'orbite ; l'altitude est $Z = r - R \approx 3{,}61 \times 10^7\ \text{m}$.`, "bac-d-2018-sn-pc-ex3"),
    q("grav-4-03", 4, r`Quelle énergie $W$ les moteurs doivent-ils fournir pour faire passer un satellite d'une orbite circulaire de rayon $r_0$ à une orbite de rayon $r > r_0$ ?`, r`$W = \dfrac{GMm}{2}\left(\dfrac1{r_0} - \dfrac1r\right)$`, [[r`$W = GMm\left(\dfrac1{r_0} - \dfrac1r\right)$`, "G-ENERGIE"], [r`$W = \dfrac{GMm}{2}\left(\dfrac1r - \dfrac1{r_0}\right)$`, "G-ENERGIE"], [r`$W = \dfrac{GMm}{2}\left(\dfrac1{r_0^2} - \dfrac1{r^2}\right)$`, "G-FORCE"]],
      r`$W = E_m(r) - E_{m0}$ avec $E_m = -\dfrac{GMm}{2r}$. La deuxième formule est la variation d'énergie potentielle seule.`, "bac-d-2020-sc-pc-ex4"),
    q("grav-4-04", 4, r`La Terre est à $r = 1{,}5 \times 10^{11}\ \text{m}$ du Soleil ($M_S = 2 \times 10^{30}\ \text{kg}$, $G = 6{,}67 \times 10^{-11}\ \text{SI}$). Que vaut son accélération ?`, r`$\approx 5{,}93 \times 10^{-3}\ \text{m/s}^2$`, [[r`$\approx 8{,}89 \times 10^8\ \text{m/s}^2$`, "G-FORCE"], [r`$\approx 9{,}8\ \text{m/s}^2$`, "G-FORCE"], [r`$0\ \text{m/s}^2$, car le mouvement est uniforme`, "G-FORCE"]],
      r`$a = \dfrac{GM_S}{r^2} \approx 5{,}93 \times 10^{-3}\ \text{m/s}^2$, dirigée vers le Soleil. Un mouvement circulaire uniforme a une accélération normale non nulle.`, "bac-d-2016-sc-pc-ex3"),
    q("grav-4-05", 4, r`L'ISS fait un tour en $T \approx 5{,}57 \times 10^3\ \text{s}$. Combien de tours fait-elle en une journée ?`, r`Environ $15{,}5$`, [[r`Environ $0{,}064$`, "G-CALCUL"], [r`Un seul, comme un satellite géostationnaire`, "G-GEO"], [r`Environ $1{,}55$`, "G-UNITE"]],
      r`$\dfrac{86\,400}{5{,}57 \times 10^3} \approx 15{,}5$ : environ 15 tours complets par jour.`, "bac-d-2024-sn-pc-ex5"),

    // ─── Niveau 5 : type bac C ──────────────────────────────────────────
    q("grav-5-01", 5, r`Données : ${TERRE}, $T^2 = (24\ \text{h})^2 = 7{,}5 \times 10^9\ \text{s}^2$ et $\pi^2 \approx 10$. Que vaut le rayon de l'orbite géostationnaire ?`, r`$\approx 4{,}22 \times 10^7\ \text{m}$`, [[r`$\approx 7{,}8 \times 10^7\ \text{m}$`, "G-PERIODE"], [r`$\approx 7{,}5 \times 10^{22}\ \text{m}$`, "G-CALCUL"], [r`$\approx 3{,}58 \times 10^7\ \text{m}$`, "G-RAYON"]],
      r`$r_2 = \left(\dfrac{GMT^2}{4\pi^2}\right)^{1/3} = \left(\dfrac{6{,}67 \times 10^{-11} \times 6 \times 10^{24} \times 7{,}5 \times 10^9}{40}\right)^{1/3} \approx 4{,}22 \times 10^7\ \text{m}$. $3{,}58 \times 10^7\ \text{m}$ est l'altitude.`, "bac-c-2014-sc-pc-ex3"),
    q("grav-5-02", 5, r`Un satellite de $1000\ \text{kg}$ passe de $r_1 = 6{,}7 \times 10^6\ \text{m}$ à $r_2 = 4{,}22 \times 10^7\ \text{m}$ (${TERRE}). Quelle énergie faut-il lui fournir ?`, r`$\approx 2{,}5 \times 10^{10}\ \text{J}$`, [[r`$\approx 5{,}0 \times 10^{10}\ \text{J}$`, "G-ENERGIE"], [r`$\approx -2{,}5 \times 10^{10}\ \text{J}$`, "G-ENERGIE"], [r`$\approx 3{,}0 \times 10^{10}\ \text{J}$`, "G-CALCUL"]],
      r`$W = \dfrac{GMm}{2}\left(\dfrac1{r_1} - \dfrac1{r_2}\right) \approx 2{,}5 \times 10^{10}\ \text{J}$. $5{,}0 \times 10^{10}$ correspond à la variation de $E_p$ seule.`, "bac-c-2014-sc-pc-ex3"),
    q("grav-5-03", 5, r`Que vaut la vitesse du satellite sur l'orbite basse de rayon $r_1 = 6{,}7 \times 10^6\ \text{m}$ (${TERRE}) ?`, r`$\approx 7{,}73 \times 10^3\ \text{m/s}$`, [[r`$\approx 7{,}92 \times 10^3\ \text{m/s}$`, "G-RAYON"], [r`$\approx 1{,}09 \times 10^4\ \text{m/s}$`, "G-VITESSE"], [r`$\approx 5{,}97 \times 10^7\ \text{m/s}$`, "G-CALCUL"]],
      r`$V = \sqrt{\dfrac{GM}{r_1}} = \sqrt{\dfrac{4{,}0 \times 10^{14}}{6{,}7 \times 10^6}} \approx 7{,}73 \times 10^3\ \text{m/s}$. $1{,}09 \times 10^4$ vient d'un facteur 2 de trop.`, "bac-c-2014-sc-pc-ex3"),
    q("grav-5-04", 5, r`Que vaut la période du satellite sur l'orbite de rayon $r_1 = 6{,}7 \times 10^6\ \text{m}$ (${TERRE}) ?`, r`$\approx 5{,}45 \times 10^3\ \text{s}$`, [[r`$\approx 867\ \text{s}$`, "G-PERIODE"], [r`$\approx 4{,}7 \times 10^6\ \text{s}$`, "G-CALCUL"], [r`$\approx 2{,}1\ \text{s}$`, "G-PERIODE"]],
      r`$T = 2\pi\sqrt{\dfrac{r_1^3}{GM}} \approx 5{,}45 \times 10^3\ \text{s}$, soit environ 1 h 31 min. $867\ \text{s}$ oublie le $2\pi$.`, "bac-c-2014-sc-pc-ex3"),
    q("grav-5-05", 5, r`Sur l'orbite $r_1$, l'énergie cinétique du satellite vaut $E_c \approx 2{,}99 \times 10^{10}\ \text{J}$. Que vaut son énergie potentielle de gravitation ?`, r`$\approx -5{,}97 \times 10^{10}\ \text{J}$`, [[r`$\approx -2{,}99 \times 10^{10}\ \text{J}$`, "G-ENERGIE"], [r`$\approx +5{,}97 \times 10^{10}\ \text{J}$`, "G-ENERGIE"], [r`$\approx -1{,}49 \times 10^{10}\ \text{J}$`, "G-ENERGIE"]],
      r`$E_p = -\dfrac{GMm}{r} = -2E_c \approx -5{,}97 \times 10^{10}\ \text{J}$, et $E_m = -E_c$.`, "bac-c-2014-sc-pc-ex3"),
  ],
  exercices,
};
