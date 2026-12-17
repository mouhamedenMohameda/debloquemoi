/**
 * Banque « bac blanc quotidien » : Coniques (bac C).
 *
 * Banque DE DÉPART (voir complexes.ts). Dans la base, les coniques
 * n'apparaissent qu'au bac C, en fin d'exercice de nombres complexes : le
 * niveau 4 reprend les éléments d'une conique donnée, le niveau 5 les
 * questions où il faut trouver l'équation. Réponses recalculées par
 * scripts/qcm_checks/coniques.py.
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
    id: "con-ecrit-01",
    titre: "Éléments d'une ellipse",
    difficulte: 1,
    enonce: r`On considère la conique $(\mathcal{E}) : \dfrac{x^2}{25} + \dfrac{y^2}{9} = 1$.

**1.** Justifier que $(\mathcal{E})$ est une ellipse et préciser son axe focal.

**2.** Donner ses sommets, ses foyers et son excentricité.

**3.** Donner les équations de ses directrices, puis construire $(\mathcal{E})$.`,
    corrige: r`**1.** Forme $\dfrac{x^2}{a^2} + \dfrac{y^2}{b^2} = 1$ avec $a = 5 > b = 3$ : ellipse de centre $O$, d'axe focal $(Ox)$.

**2.** Sommets $(\pm 5\,;0)$ et $(0\,;\pm 3)$. $c = \sqrt{a^2 - b^2} = 4$ : foyers $(\pm 4\,;0)$. $e = \dfrac ca = \dfrac45$.

**3.** Directrices $x = \pm\dfrac{a^2}{c} = \pm\dfrac{25}{4}$.`,
    bareme: [
      { question: "1", critere: "Nature et axe focal justifiés par a > b", points: 1 },
      { question: "2", critere: "Sommets, c = 4, foyers, e = 4/5", points: 2 },
      { question: "3", critere: "Directrices x = ±25/4 et tracé", points: 1 },
    ],
    relu: false,
  },
  {
    id: "con-ecrit-02",
    titre: "Parabole définie par foyer et directrice",
    source: "bac-c-2023-sn-math-ex3",
    difficulte: 2,
    enonce: r`Dans un repère orthonormé, $\mathcal{P}$ est la parabole de foyer $A(1\,;0)$ et de directrice l'axe des ordonnées.

**1.** Déterminer le paramètre $p$ et le sommet $S$ de $\mathcal{P}$.

**2.** Montrer qu'une équation de $\mathcal{P}$ est $y^2 = 2x - 1$.

**3.** Vérifier que $C(1\,;-1)$ est sur $\mathcal{P}$ et donner une équation de la tangente en $C$.`,
    corrige: r`**1.** $p = d(A, (Oy)) = 1$ ; le sommet est le milieu de $A$ et de son projeté $O$ : $S\left(\frac12\,;0\right)$.

**2.** $M(x\,;y) \in \mathcal{P} \iff MA = d(M, (Oy)) \iff (x - 1)^2 + y^2 = x^2 \iff y^2 = 2x - 1$.

**3.** $(-1)^2 = 2 - 1$ : $C \in \mathcal{P}$. En dérivant, $2yy' = 2$, pente $\dfrac{1}{y_C} = -1$ : tangente $y = -x$.`,
    bareme: [
      { question: "1", critere: "p = 1 et S(1/2 ; 0)", points: 1 },
      { question: "2", critere: "Équivalence MA = distance à la directrice, développée", points: 1.5 },
      { question: "3", critere: "Appartenance et tangente y = −x", points: 1.5 },
    ],
    relu: false,
  },
  {
    id: "con-ecrit-03",
    titre: "Hyperbole définie par ses foyers et un sommet",
    source: "bac-c-2022-sn-math-ex2",
    difficulte: 3,
    enonce: r`$A(-1\,;1)$ et $B(3\,;1)$ sont les foyers d'une hyperbole $H$ dont $D(0\,;1)$ est un sommet.

**1.** Déterminer le centre et l'excentricité de $H$.

**2.** Montrer que $H$ a pour équation $(x - 1)^2 - \dfrac{(y - 1)^2}{3} = 1$.

**3.** Déterminer le deuxième sommet, les directrices et les asymptotes de $H$.`,
    corrige: r`**1.** Centre : milieu $I(1\,;1)$ de $[AB]$. $c = IA = 2$, $a = ID = 1$, $e = \dfrac ca = 2$.

**2.** Axe focal $y = 1$, $b^2 = c^2 - a^2 = 3$ : $\dfrac{(x - 1)^2}{1} - \dfrac{(y - 1)^2}{3} = 1$.

**3.** Deuxième sommet $(2\,;1)$ (symétrique de $D$ par rapport à $I$). Directrices $x = 1 \pm \dfrac{a^2}{c}$, soit $x = \dfrac12$ et $x = \dfrac32$. Asymptotes $y - 1 = \pm\sqrt3(x - 1)$.`,
    bareme: [
      { question: "1", critere: "Centre, c, a et e = 2", points: 1.5 },
      { question: "2", critere: "b² = c² − a² et équation réduite", points: 1 },
      { question: "3", critere: "Sommet, directrices et asymptotes", points: 2 },
    ],
    relu: false,
  },
];

export const CONIQUES: ChapitreBanque = {
  id: "coniques",
  nom: "Coniques",
  matiere: "maths",
  series: "C",
  filieres: ["C"],
  niveaux: {
    1: { titre: "Cours", description: "Ellipse, parabole, hyperbole : équations réduites, a, b, c, e." },
    2: { titre: "Méthode", description: "Lire les éléments, foyer et directrice, tangente, paramétrage." },
    3: { titre: "Exemple corrigé", description: "Trouver l'étape fausse ou compléter une correction." },
    4: { titre: "Bac C : début d'exercice", description: "Éléments d'une conique donnée dans les annales." },
    5: { titre: "Bac C : fin d'exercice", description: "Trouver l'équation d'une conique à partir des données." },
  },
  erreurs: [
    { id: "K-ABC", nom: "Relation entre a, b et c fausse", conseil: r`Ellipse : $c^2 = a^2 - b^2$. Hyperbole : $c^2 = a^2 + b^2$.` },
    { id: "K-AXE", nom: "Axe focal mal identifié", conseil: r`Ellipse : l'axe focal porte le plus grand dénominateur. Hyperbole : celui du terme positif.` },
    { id: "K-EXCENTRICITE", nom: "Excentricité fausse", conseil: r`$e = \dfrac ca$ : $e < 1$ pour une ellipse, $e = 1$ pour une parabole, $e > 1$ pour une hyperbole.` },
    { id: "K-RACINE", nom: "a confondu avec a²", conseil: r`Dans $\dfrac{x^2}{25}$, c'est $a^2 = 25$ : $a = 5$.` },
    { id: "K-DIRECTRICE", nom: "Directrice mal placée", conseil: r`Directrices de l'ellipse et de l'hyperbole : à la distance $\dfrac{a^2}{c}$ du centre, perpendiculaires à l'axe focal.` },
    { id: "K-PARABOLE", nom: "Paramètre ou sommet de la parabole faux", conseil: r`$p$ = distance du foyer à la directrice ; le sommet est au milieu. $y^2 = 2px$ a pour foyer $\left(\frac p2\,;0\right)$.` },
    { id: "K-CENTRE", nom: "Centre oublié dans l'équation", conseil: r`Centre $(x_0\,;y_0)$ : remplacer $x$ par $x - x_0$ et $y$ par $y - y_0$.` },
    { id: "K-ASYMPTOTES", nom: "Asymptotes de l'hyperbole fausses", conseil: r`Pour $\dfrac{x^2}{a^2} - \dfrac{y^2}{b^2} = 1$ : $y = \pm\dfrac bax$.` },
    { id: "K-TANGENTE", nom: "Tangente fausse", conseil: r`Dériver l'équation par rapport à $x$ (en voyant $y$ comme fonction de $x$) pour obtenir la pente.` },
    { id: "K-PARAMETRAGE", nom: "Paramétrage mal éliminé", conseil: r`$x = x_0 + b\cos t$, $y = a\sin t$ : utiliser $\cos^2 t + \sin^2 t = 1$.` },
    { id: "K-CALCUL", nom: "Erreur de calcul", conseil: "Refaire le calcul ligne par ligne." },
  ],
  qcm: [
    // ─── Niveau 1 : cours ────────────────────────────────────────────────
    q("con-1-01", 1, r`Quelle est la distance $c$ du centre aux foyers de l'ellipse $\dfrac{x^2}{25} + \dfrac{y^2}{9} = 1$ ?`, r`$4$`, [[r`$\sqrt{34}$`, "K-ABC"], [r`$16$`, "K-RACINE"], [r`$2$`, "K-CALCUL"]],
      r`$c^2 = a^2 - b^2 = 25 - 9 = 16$, donc $c = 4$. $\sqrt{34}$ applique la relation de l'hyperbole.`),
    q("con-1-02", 1, r`Quelle est l'excentricité de l'ellipse $\dfrac{x^2}{25} + \dfrac{y^2}{9} = 1$ ?`, r`$\dfrac45$`, [[r`$\dfrac54$`, "K-EXCENTRICITE"], [r`$\dfrac35$`, "K-EXCENTRICITE"], [r`$\dfrac{16}{25}$`, "K-RACINE"]],
      r`$e = \dfrac ca = \dfrac45 < 1$, comme pour toute ellipse.`),
    q("con-1-03", 1, r`Quel est le foyer de la parabole $y^2 = 4x$ ?`, r`$(1\,;0)$`, [[r`$(4\,;0)$`, "K-PARABOLE"], [r`$(2\,;0)$`, "K-PARABOLE"], [r`$(0\,;1)$`, "K-AXE"]],
      r`$y^2 = 2px$ avec $2p = 4$, $p = 2$ : foyer $\left(\frac p2\,;0\right) = (1\,;0)$.`),
    q("con-1-04", 1, r`Quelles sont les asymptotes de l'hyperbole $\dfrac{x^2}{4} - \dfrac{y^2}{9} = 1$ ?`, r`$y = \pm\dfrac32 x$`, [[r`$y = \pm\dfrac23 x$`, "K-ASYMPTOTES"], [r`$y = \pm\dfrac94 x$`, "K-RACINE"], [r`$x = \pm 2$`, "K-ASYMPTOTES"]],
      r`$a = 2$, $b = 3$ : asymptotes $y = \pm\dfrac bax$. $x = \pm 2$ passe par les sommets.`),
    q("con-1-05", 1, r`Une conique a pour excentricité $e = 1$. De quelle conique s'agit-il ?`, r`Une parabole`, [[r`Une ellipse`, "K-EXCENTRICITE"], [r`Une hyperbole`, "K-EXCENTRICITE"], [r`Un cercle`, "K-EXCENTRICITE"]],
      r`$e < 1$ : ellipse (le cercle est le cas $e = 0$) ; $e = 1$ : parabole ; $e > 1$ : hyperbole.`),

    // ─── Niveau 2 : méthode ─────────────────────────────────────────────
    q("con-2-01", 2, r`Quels sont les foyers de l'ellipse $\dfrac{x^2}{9} + \dfrac{y^2}{25} = 1$ ?`, r`$(0\,;\pm 4)$`, [[r`$(\pm 4\,;0)$`, "K-AXE"], [r`$(0\,;\pm\sqrt{34})$`, "K-ABC"], [r`$(0\,;\pm 5)$`, "K-CALCUL"]],
      r`Le plus grand dénominateur est sous $y^2$ : axe focal $(Oy)$, $a = 5$, $b = 3$, $c = 4$.`),
    q("con-2-02", 2, r`Quelles sont les directrices de l'ellipse $\dfrac{x^2}{25} + \dfrac{y^2}{9} = 1$ ?`, r`$x = \pm\dfrac{25}{4}$`, [[r`$x = \pm\dfrac{9}{4}$`, "K-DIRECTRICE"], [r`$x = \pm 4$`, "K-DIRECTRICE"], [r`$y = \pm\dfrac{25}{4}$`, "K-AXE"]],
      r`Perpendiculaires à l'axe focal, à la distance $\dfrac{a^2}{c} = \dfrac{25}{4}$ du centre.`),
    q("con-2-03", 2, r`Le point $G$ a pour coordonnées $x = 2 + 3\cos t$, $y = 4\sin t$. Sur quelle courbe se trouve-t-il ?`, r`$\dfrac{(x - 2)^2}{9} + \dfrac{y^2}{16} = 1$`, [[r`$\dfrac{(x + 2)^2}{9} + \dfrac{y^2}{16} = 1$`, "K-CENTRE"], [r`$\dfrac{(x - 2)^2}{3} + \dfrac{y^2}{4} = 1$`, "K-RACINE"], [r`$\dfrac{(x - 2)^2}{9} - \dfrac{y^2}{16} = 1$`, "K-PARAMETRAGE"]],
      r`$\cos t = \frac{x - 2}{3}$, $\sin t = \frac y4$ et $\cos^2 t + \sin^2 t = 1$.`),
    q("con-2-04", 2, r`$\mathcal{P}$ a pour foyer $F(1\,;0)$ et pour directrice la droite $x = 0$. Quelle est son équation ?`, r`$y^2 = 2x - 1$`, [[r`$y^2 = 4x$`, "K-PARABOLE"], [r`$y^2 = 2x$`, "K-PARABOLE"], [r`$y^2 = 1 - 2x$`, "K-CALCUL"]],
      r`$MF = d(M, \Delta) \iff (x - 1)^2 + y^2 = x^2 \iff y^2 = 2x - 1$.`),
    q("con-2-05", 2, r`Quelle est la pente de la tangente à $y^2 = 2x - 1$ au point $C(1\,;-1)$ ?`, r`$-1$`, [[r`$1$`, "K-TANGENTE"], [r`$2$`, "K-TANGENTE"], [r`$-2$`, "K-CALCUL"]],
      r`$2yy' = 2$, donc $y' = \dfrac1y = -1$ en $C$.`),

    // ─── Niveau 3 : exemple corrigé ─────────────────────────────────────
    q("con-3-01", 3, r`Pour l'hyperbole $\dfrac{x^2}{16} - \dfrac{y^2}{9} = 1$, un élève écrit $c = \sqrt{16 - 9} = \sqrt7$. Quelle est la bonne valeur ?`, r`$c = 5$`, [[r`$c = \sqrt7$`, "K-ABC"], [r`$c = 25$`, "K-RACINE"], [r`$c = 7$`, "K-CALCUL"]],
      r`Pour l'hyperbole, $c^2 = a^2 + b^2 = 25$.`),
    q("con-3-02", 3, r`Ellipse de centre $\Omega(2\,;0)$, grand axe vertical, $a = 5$, $b = 4$. Quelle est son équation ?`, r`$\dfrac{(x - 2)^2}{16} + \dfrac{y^2}{25} = 1$`, [[r`$\dfrac{(x - 2)^2}{25} + \dfrac{y^2}{16} = 1$`, "K-AXE"], [r`$\dfrac{x^2}{16} + \dfrac{y^2}{25} = 1$`, "K-CENTRE"], [r`$\dfrac{(x - 2)^2}{4} + \dfrac{y^2}{5} = 1$`, "K-RACINE"]],
      r`Grand axe vertical : $a^2 = 25$ sous $y^2$ ; centre $(2\,;0)$ : $x - 2$.`),
    q("con-3-03", 3, r`Hyperbole de centre $I(1\,;1)$, $a = 1$, $c = 2$, axe focal horizontal. Quelles sont ses asymptotes ?`, r`$y - 1 = \pm\sqrt3(x - 1)$`, [[r`$y = \pm\sqrt3 x$`, "K-CENTRE"], [r`$y - 1 = \pm\dfrac{\sqrt3}{3}(x - 1)$`, "K-ASYMPTOTES"], [r`$y - 1 = \pm 2(x - 1)$`, "K-ABC"]],
      r`$b^2 = c^2 - a^2 = 3$, pentes $\pm\dfrac ba = \pm\sqrt3$, droites passant par le centre.`),
    q("con-3-04", 3, r`Un élève lit sur $\dfrac{x^2}{25} + \dfrac{y^2}{9} = 1$ : « $a = 25$, $b = 9$, $c = 16$ ». Quels sont les bons sommets du grand axe ?`, r`$(\pm 5\,;0)$`, [[r`$(\pm 25\,;0)$`, "K-RACINE"], [r`$(0\,;\pm 5)$`, "K-AXE"], [r`$(\pm 4\,;0)$`, "K-ABC"]],
      r`Les dénominateurs sont $a^2$ et $b^2$ : $a = 5$, $b = 3$, $c = 4$. $(\pm 4\,;0)$ sont les foyers.`),
    q("con-3-05", 3, r`Parabole de foyer $F(1\,;0)$ et de directrice $x = 0$. Un élève place le sommet en $O$. Où est le sommet ?`, r`$\left(\dfrac12\,;0\right)$`, [[r`$(1\,;0)$`, "K-PARABOLE"], [r`$(0\,;0)$`, "K-PARABOLE"], [r`$(2\,;0)$`, "K-CALCUL"]],
      r`Le sommet est à égale distance du foyer et de la directrice : au milieu de $[OF]$.`),

    // ─── Niveau 4 : bac C, début d'exercice ─────────────────────────────
    q("con-4-01", 4, r`$\mathcal{E} : \dfrac{(x - 2)^2}{16} + \dfrac{y^2}{25} = 1$. Quels sont ses foyers ?`, r`$(2\,;3)$ et $(2\,;-3)$`, [[r`$(5\,;0)$ et $(-1\,;0)$`, "K-AXE"], [r`$(2\,;\sqrt{41})$ et $(2\,;-\sqrt{41})$`, "K-ABC"], [r`$(0\,;3)$ et $(0\,;-3)$`, "K-CENTRE"]],
      r`Centre $(2\,;0)$, grand axe vertical ($25 > 16$), $c = \sqrt{25 - 16} = 3$.`, "bac-c-2024-sn-math-ex3, question 3.c"),
    q("con-4-02", 4, r`Quelle est l'excentricité de $\mathcal{E} : \dfrac{(x - 2)^2}{16} + \dfrac{y^2}{25} = 1$ ?`, r`$\dfrac35$`, [[r`$\dfrac34$`, "K-EXCENTRICITE"], [r`$\dfrac45$`, "K-EXCENTRICITE"], [r`$\dfrac53$`, "K-EXCENTRICITE"]],
      r`$e = \dfrac ca = \dfrac35$ avec $a = 5$ (demi-grand axe).`, "bac-c-2024-sn-math-ex3, question 3.c"),
    q("con-4-03", 4, r`$H : (x - 1)^2 - \dfrac{(y - 1)^2}{3} = 1$. Quelle est son excentricité ?`, r`$2$`, [[r`$\dfrac12$`, "K-EXCENTRICITE"], [r`$\sqrt2$`, "K-ABC"], [r`$\sqrt3$`, "K-EXCENTRICITE"]],
      r`$a = 1$, $b^2 = 3$, $c^2 = a^2 + b^2 = 4$, $e = \dfrac ca = 2$.`, "bac-c-2022-sn-math-ex2, question 3.a"),
    q("con-4-04", 4, r`Quelles sont les directrices de $H : (x - 1)^2 - \dfrac{(y - 1)^2}{3} = 1$ ?`, r`$x = \dfrac12$ et $x = \dfrac32$`, [[r`$x = -\dfrac12$ et $x = \dfrac12$`, "K-CENTRE"], [r`$x = 0$ et $x = 2$`, "K-DIRECTRICE"], [r`$x = -1$ et $x = 3$`, "K-DIRECTRICE"]],
      r`$x = 1 \pm \dfrac{a^2}{c} = 1 \pm \dfrac12$. $x = 0$ et $x = 2$ passent par les sommets, $x = -1$ et $x = 3$ par les foyers.`, "bac-c-2022-sn-math-ex2, question 3.c"),
    q("con-4-05", 4, r`$\mathcal{P}$ a pour foyer $A(1\,;0)$ et pour directrice $(Oy)$. Quels sont son paramètre et son sommet ?`, r`$p = 1$ et $S\left(\dfrac12\,;0\right)$`, [[r`$p = 2$ et $S(1\,;0)$`, "K-PARABOLE"], [r`$p = \dfrac12$ et $S\left(\dfrac12\,;0\right)$`, "K-PARABOLE"], [r`$p = 1$ et $S(0\,;0)$`, "K-PARABOLE"]],
      r`$p = d(A, (Oy)) = 1$ et le sommet est le milieu de $[OA]$.`, "bac-c-2023-sn-math-ex3, question II.4.a"),

    // ─── Niveau 5 : bac C, fin d'exercice ───────────────────────────────
    q("con-5-01", 5, r`Ellipse de sommets $A(2\,;5)$ et $B(-2\,;0)$, de foyer $C(2\,;-3)$. Quelle est son équation ?`, r`$\dfrac{(x - 2)^2}{16} + \dfrac{y^2}{25} = 1$`, [[r`$\dfrac{(x + 2)^2}{16} + \dfrac{y^2}{25} = 1$`, "K-CENTRE"], [r`$\dfrac{(x - 2)^2}{25} + \dfrac{y^2}{16} = 1$`, "K-AXE"], [r`$\dfrac{(x - 2)^2}{16} + \dfrac{y^2}{9} = 1$`, "K-ABC"]],
      r`Axe focal $x = 2$ (il contient $A$ et le foyer $C$), centre $(2\,;0)$ projeté de $B$, $a = 5$, $b = 4$.`, "bac-c-2024-sn-math-ex3, question 3.c"),
    q("con-5-02", 5, r`$G$ a pour affixe $z_G = 2 + 3\cos\alpha + 4i\sin\alpha$. Quelle est l'excentricité de l'ellipse décrite par $G$ ?`, r`$\dfrac{\sqrt7}{4}$`, [[r`$\dfrac{\sqrt7}{3}$`, "K-EXCENTRICITE"], [r`$\dfrac54$`, "K-ABC"], [r`$\dfrac34$`, "K-EXCENTRICITE"]],
      r`$\dfrac{(x - 2)^2}{9} + \dfrac{y^2}{16} = 1$ : $a = 4$, $b = 3$, $c = \sqrt7$, $e = \dfrac{\sqrt7}{4}$.`, "bac-c-2025-sn-math-ex2, question 2.e"),
    q("con-5-03", 5, r`Hyperbole de foyers $A(-1\,;1)$ et $B(3\,;1)$, de sommet $D(0\,;1)$. Quelle est son équation ?`, r`$(x - 1)^2 - \dfrac{(y - 1)^2}{3} = 1$`, [[r`$(x - 1)^2 - \dfrac{(y - 1)^2}{5} = 1$`, "K-ABC"], [r`$x^2 - \dfrac{y^2}{3} = 1$`, "K-CENTRE"], [r`$\dfrac{(x - 1)^2}{4} - \dfrac{(y - 1)^2}{3} = 1$`, "K-RACINE"]],
      r`Centre $I(1\,;1)$, $c = 2$, $a = ID = 1$, $b^2 = c^2 - a^2 = 3$.`, "bac-c-2022-sn-math-ex2, question 3.b"),
    q("con-5-04", 5, r`Quelle est la tangente à $\mathcal{P} : y^2 = 2x - 1$ au point $C(1\,;-1)$ ?`, r`$y = -x$`, [[r`$y = x - 2$`, "K-TANGENTE"], [r`$y = -2x + 1$`, "K-TANGENTE"], [r`$x = 1$`, "K-TANGENTE"]],
      r`Pente $\dfrac{1}{y_C} = -1$ : $y + 1 = -(x - 1)$, soit $y = -x$.`, "bac-c-2023-sn-math-ex3, question II.4.c"),
    q("con-5-05", 5, r`Pour $H : (x - 1)^2 - \dfrac{(y - 1)^2}{3} = 1$, quelles sont les asymptotes ?`, r`$y - 1 = \pm\sqrt3(x - 1)$`, [[r`$y - 1 = \pm 3(x - 1)$`, "K-RACINE"], [r`$y - 1 = \pm\dfrac{1}{\sqrt3}(x - 1)$`, "K-ASYMPTOTES"], [r`$y = \pm\sqrt3 x$`, "K-CENTRE"]],
      r`Pentes $\pm\dfrac ba = \pm\sqrt3$, droites passant par le centre $(1\,;1)$.`, "bac-c-2022-sn-math-ex2, question 3.c"),
  ],
  exercices,
};
