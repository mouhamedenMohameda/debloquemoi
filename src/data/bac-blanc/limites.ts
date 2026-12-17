/**
 * Banque « bac blanc quotidien » : Limites, continuité et dérivabilité (bac C et D).
 *
 * Banque DE DÉPART (voir complexes.ts). Niveau 4 : lectures de tableaux et de
 * courbes des annales de bac D ; niveau 5 : études de fonctions des annales de
 * bac C. Réponses recalculées par scripts/qcm_checks/limites.py.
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

const TABLEAU = r`$f$ est définie et dérivable sur $\mathbb{R} \setminus \{3\}$. Son tableau de variation dit : sur $]-\infty\,;-3]$, $f$ croît de $-2$ (limite en $-\infty$) à $f(-3) = 3$ ; sur $[-3\,;0]$, elle décroît de $3$ à $f(0) = -1$ ; sur $[0\,;3[$, elle décroît de $-1$ à $-\infty$ ; sur $]3\,;+\infty[$, elle croît de $-3$ (limite en $3^+$) à $2$ (limite en $+\infty$).`;

const exercices: ExerciceEcrit[] = [
  {
    id: "lim-ecrit-01",
    titre: "Lire un tableau de variation",
    source: "bac-d-2019-sc-math-ex1",
    difficulte: 1,
    enonce: r`${TABLEAU}

**1.** Donner l'ensemble de définition de $f$ et dire si $f$ peut être paire ou impaire.

**2.** Donner les équations des asymptotes de la courbe $(C)$ de $f$.

**3.** Combien de tangentes horizontales $(C)$ admet-elle ?

**4.** Déterminer le nombre de solutions de l'équation $f(x) = 0$, puis de l'équation $f(x) = -2$.`,
    corrige: r`**1.** $D_f = \,]-\infty\,;3[\, \cup\, ]3\,;+\infty[$. $-3 \in D_f$ mais $3 \notin D_f$ : le domaine n'est pas symétrique par rapport à $0$, donc $f$ n'est ni paire ni impaire.

**2.** $\lim_{-\infty} f = -2$ : asymptote $y = -2$ en $-\infty$ ; $\lim_{+\infty} f = 2$ : asymptote $y = 2$ en $+\infty$ ; $\lim_{3^-} f = -\infty$ : asymptote verticale $x = 3$. Trois asymptotes.

**3.** $f'$ s'annule en $-3$ et en $0$ : deux tangentes horizontales.

**4.** Sur chaque intervalle, $f$ est continue et strictement monotone (théorème de la bijection).
- $f(x) = 0$ : une solution sur $]-\infty\,;-3]$ (de $-2$ à $3$), une sur $[-3\,;0]$ (de $3$ à $-1$), aucune sur $[0\,;3[$ ($f \le -1$), une sur $]3\,;+\infty[$ (de $-3$ à $2$). Trois solutions.
- $f(x) = -2$ : aucune sur $]-\infty\,;-3]$ ($-2$ est une limite, jamais atteinte), aucune sur $[-3\,;0]$ ($f \ge -1$), une sur $[0\,;3[$, une sur $]3\,;+\infty[$. Deux solutions.`,
    bareme: [
      { question: "1", critere: "Domaine lu sur la double barre ; domaine non symétrique, donc ni paire ni impaire", points: 1 },
      { question: "2", critere: "Trois asymptotes avec leurs équations", points: 1.5 },
      { question: "3", critere: "Deux tangentes horizontales (f' = 0 en −3 et 0)", points: 0.5 },
      { question: "4", critere: "Comptage intervalle par intervalle, limites non atteintes exclues", points: 2 },
    ],
    relu: false,
  },
  {
    id: "lim-ecrit-02",
    titre: "Famille de fonctions et suite de solutions",
    source: "bac-c-2013-sc-math-ex1",
    difficulte: 2,
    enonce: r`Pour tout entier naturel $n$, on pose $f_n(x) = x^3 + 2(n + 2)x + 1$ sur $\mathbb{R}$, de courbe $C_n$.

**1.** Dresser le tableau de variation de $f_0$ et montrer que $f_0(x) = 0$ a une unique solution $U_0$, avec $U_0 \in\, ]-1\,;0[$.

**2.** Montrer que toutes les courbes $C_n$ passent par un point fixe $A$, puis étudier la position de $C_{n+1}$ par rapport à $C_n$.

**3.** Montrer que $f_n(x) = 0$ a une unique solution $U_n \in\, ]-1\,;0[$, puis que la suite $(U_n)$ est croissante et convergente.`,
    corrige: r`**1.** $f_0'(x) = 3x^2 + 4 > 0$ : $f_0$ est strictement croissante, de $-\infty$ à $+\infty$ (limites du terme $x^3$). Continue et strictement croissante, elle réalise une bijection de $\mathbb{R}$ sur $\mathbb{R}$ : $0$ a un unique antécédent $U_0$. $f_0(-1) = -4 < 0 < 1 = f_0(0)$, donc $U_0 \in\, ]-1\,;0[$.

**2.** $f_n(x) = f_0(x) + 2nx$. $f_n(0) = 1$ pour tout $n$ : toutes les courbes passent par $A(0\,;1)$. $f_{n+1}(x) - f_n(x) = 2x$ : $C_{n+1}$ est au-dessus de $C_n$ pour $x > 0$, en dessous pour $x < 0$, et elles se coupent en $A$.

**3.** $f_n'(x) = 3x^2 + 2(n + 2) > 0$ et les limites sont $\mp\infty$ : même raisonnement qu'en 1. $f_n(-1) = -2n - 4 < 0$ et $f_n(0) = 1 > 0$, donc $U_n \in\, ]-1\,;0[$.
$f_{n+1}(U_n) = f_n(U_n) + 2U_n = 2U_n < 0 = f_{n+1}(U_{n+1})$. Comme $f_{n+1}$ est strictement croissante, $U_n < U_{n+1}$ : $(U_n)$ est croissante. Elle est majorée par $0$, donc elle converge.`,
    bareme: [
      { question: "1", critere: "Dérivée positive, limites, théorème de la bijection et encadrement par f(−1) et f(0)", points: 1.5 },
      { question: "2", critere: "Point fixe A(0 ; 1) ; signe de f(n+1) − f(n) = 2x", points: 1.5 },
      { question: "3", critere: "Existence et encadrement de Un ; comparaison via f(n+1)(Un) = 2Un < 0 ; croissante et majorée", points: 2 },
    ],
    relu: false,
  },
  {
    id: "lim-ecrit-03",
    titre: "Dérivabilité en 0 et asymptote oblique par encadrement",
    source: "bac-c-2018-sc-math-ex2",
    difficulte: 3,
    enonce: r`Soit $f$ définie sur $[0\,;+\infty[$ par $f(x) = (x + 1)e^{-\frac1x}$ pour $x > 0$ et $f(0) = 0$.

**1. a)** Étudier la continuité et la dérivabilité de $f$ à droite de $0$.

**b)** Dresser le tableau de variation de $f$.

**2. a)** Montrer que pour tout $t \ge 0$, $0 \le e^{-t} + t - 1 \le \dfrac{t^2}{2}$.

**b)** En déduire que pour tout $x > 0$, $-\dfrac1x \le f(x) - x \le \dfrac{1}{2x^2} - \dfrac{1}{2x}$.

**c)** En déduire que $(C)$ admet une asymptote oblique $\Delta$ dont on donnera une équation.`,
    corrige: r`**1. a)** Quand $x \to 0^+$, $-\frac1x \to -\infty$ et $e^{-\frac1x} \to 0$, donc $f(x) \to 0 = f(0)$ : $f$ est continue à droite en $0$.
$\dfrac{f(x) - f(0)}{x} = (x + 1)\dfrac{e^{-\frac1x}}{x}$. Avec $t = \frac1x \to +\infty$ : $\dfrac{e^{-\frac1x}}{x} = te^{-t} \to 0$. Donc $f$ est dérivable à droite en $0$, $f'_d(0) = 0$ : demi-tangente horizontale.

**b)** Pour $x > 0$ : $f'(x) = e^{-\frac1x} + \dfrac{x + 1}{x^2}e^{-\frac1x} = \dfrac{x^2 + x + 1}{x^2}e^{-\frac1x} > 0$. $f$ croît de $0$ à $+\infty$.

**2. a)** $g(t) = e^{-t} + t - 1$ : $g'(t) = 1 - e^{-t} \ge 0$ et $g(0) = 0$, donc $g \ge 0$. $h(t) = \frac{t^2}{2} - g(t)$ : $h'(t) = g(t) \ge 0$ et $h(0) = 0$, donc $h \ge 0$.

**b)** Avec $t = \frac1x$, puis en multipliant par $x + 1 > 0$ : $0 \le f(x) + \dfrac{x + 1}{x} - (x + 1) \le \dfrac{x + 1}{2x^2}$, soit $0 \le f(x) - x + \dfrac1x \le \dfrac{1}{2x} + \dfrac{1}{2x^2}$. On retranche $\frac1x$.

**c)** Les deux bornes tendent vers $0$ en $+\infty$ : par encadrement, $\lim_{+\infty}(f(x) - x) = 0$. $\Delta : y = x$ est asymptote oblique.`,
    bareme: [
      { question: "1a", critere: "Continuité ; taux d'accroissement ramené à t·e^(−t) → 0", points: 1.5 },
      { question: "1b", critere: "Dérivée factorisée et positive ; limite en +∞", points: 1 },
      { question: "2a", critere: "Deux études de fonctions auxiliaires", points: 1 },
      { question: "2b", critere: "Changement t = 1/x et multiplication par x + 1 > 0", points: 1 },
      { question: "2c", critere: "Théorème des gendarmes, Δ : y = x", points: 0.5 },
    ],
    relu: false,
  },
];

export const LIMITES: ChapitreBanque = {
  id: "limites",
  nom: "Limites, continuité et dérivabilité",
  matiere: "maths",
  series: "C et D",
  filieres: ["C", "D"],
  niveaux: {
    1: { titre: "Cours", description: "Limites usuelles, asymptotes, tangente, lien continuité et dérivabilité." },
    2: { titre: "Méthode", description: "Lever une forme indéterminée, chercher les asymptotes, théorème de la bijection." },
    3: { titre: "Exemple corrigé", description: "Trouver l'étape fausse dans une correction." },
    4: { titre: "Type bac D", description: "Lectures de tableaux et de courbes des annales de bac D." },
    5: { titre: "Type bac C", description: "Études de fonctions des annales de bac C." },
  },
  erreurs: [
    { id: "L-FI", nom: "Forme indéterminée mal levée", conseil: r`Devant $\infty - \infty$, $\frac\infty\infty$ ou $\frac00$ : factoriser par le terme dominant, multiplier par la quantité conjuguée ou simplifier.` },
    { id: "L-SIGNE", nom: "Signe oublié", conseil: r`Pour $\frac{a}{0}$, regarder le signe du dénominateur : $0^+$ donne $\pm\infty$ selon le signe de $a$.` },
    { id: "L-ASYMPTOTE", nom: "Asymptote mal identifiée", conseil: r`Limite finie en $\pm\infty$ : asymptote horizontale ; limite infinie en $a$ : verticale $x = a$ ; $f(x) - (ax + b) \to 0$ : oblique.` },
    { id: "L-DERIVEE", nom: "Dérivée ou nombre dérivé faux", conseil: r`Revenir au taux d'accroissement $\dfrac{f(x) - f(a)}{x - a}$ quand la formule ne s'applique pas.` },
    { id: "L-DERIVABILITE", nom: "Continuité et dérivabilité confondues", conseil: "Dérivable entraîne continue, mais une fonction continue peut ne pas être dérivable (|x| en 0, √x en 0)." },
    { id: "L-TANGENTE", nom: "Équation de tangente fausse", conseil: r`$y = f'(a)(x - a) + f(a)$ : ne pas oublier le $-a$, ni échanger $f(a)$ et $f'(a)$.` },
    { id: "L-BIJECTION", nom: "Théorème de la bijection mal appliqué", conseil: "Il faut continuité ET stricte monotonie sur l'intervalle, puis vérifier que la valeur est atteinte entre les bornes." },
    { id: "L-SYMETRIE", nom: "Symétrie mal identifiée", conseil: r`$f(2a - x) + f(x) = 2b$ : centre $\Omega(a\,;b)$ ; $f(2a - x) = f(x)$ : axe $x = a$.` },
    { id: "L-LECTURE", nom: "Lecture du tableau fausse", conseil: "Une limite aux bornes n'est pas une valeur atteinte ; compter intervalle par intervalle." },
    { id: "L-CALCUL", nom: "Erreur de calcul", conseil: "Refaire le calcul ligne par ligne." },
  ],
  qcm: [
    // ─── Niveau 1 : cours ────────────────────────────────────────────────
    q("lim-1-01", 1, r`Combien vaut $\displaystyle\lim_{x \to +\infty} \frac{2x^2 - x + 1}{x^2 + 3}$ ?`, r`$2$`, [[r`$+\infty$`, "L-FI"], [r`$0$`, "L-FI"], [r`$\dfrac13$`, "L-FI"]],
      r`En $\pm\infty$, une fraction rationnelle a la limite du quotient des termes de plus haut degré : $\dfrac{2x^2}{x^2} = 2$.`),
    q("lim-1-02", 1, r`Combien vaut $\displaystyle\lim_{x \to 1^+} \frac{1}{x - 1}$ ?`, r`$+\infty$`, [[r`$-\infty$`, "L-SIGNE"], [r`$0$`, "L-CALCUL"], [r`$1$`, "L-CALCUL"]],
      r`Pour $x > 1$, $x - 1 \to 0^+$ : $\frac{1}{0^+} = +\infty$. La courbe a une asymptote verticale $x = 1$.`),
    q("lim-1-03", 1, r`On sait que $\displaystyle\lim_{x \to +\infty} \left[f(x) - (2x + 1)\right] = 0$. Que peut-on dire ?`, r`La droite $y = 2x + 1$ est asymptote oblique à la courbe en $+\infty$`, [[r`La droite $y = 1$ est asymptote horizontale en $+\infty$`, "L-ASYMPTOTE"], [r`La droite $x = 2$ est asymptote verticale`, "L-ASYMPTOTE"], [r`$\displaystyle\lim_{x \to +\infty} f(x) = 1$`, "L-ASYMPTOTE"]],
      r`C'est la définition d'une asymptote oblique. Ici $f(x) \to +\infty$, il n'y a pas d'asymptote horizontale.`),
    q("lim-1-04", 1, r`$f(2) = 3$ et $f'(2) = -1$. Quelle est l'équation de la tangente à la courbe de $f$ au point d'abscisse $2$ ?`, r`$y = -x + 5$`, [[r`$y = 3x - 7$`, "L-TANGENTE"], [r`$y = -x + 3$`, "L-TANGENTE"], [r`$y = -x + 1$`, "L-TANGENTE"]],
      r`$y = f'(2)(x - 2) + f(2) = -(x - 2) + 3 = -x + 5$.`),
    q("lim-1-05", 1, r`Laquelle de ces affirmations est vraie ?`, r`Une fonction dérivable en $a$ est continue en $a$`, [[r`Une fonction continue en $a$ est dérivable en $a$`, "L-DERIVABILITE"], [r`Une fonction continue sur $[a\,;b]$ y est strictement monotone`, "L-BIJECTION"], [r`Si $f$ est continue et $f(a)f(b) < 0$, l'équation $f(x) = 0$ a une unique solution dans $]a\,;b[$`, "L-BIJECTION"]],
      r`La réciproque est fausse ($|x|$ en $0$). Sans stricte monotonie, le théorème des valeurs intermédiaires donne au moins une solution, pas une seule.`),

    // ─── Niveau 2 : méthode ─────────────────────────────────────────────
    q("lim-2-01", 2, r`Combien vaut $\displaystyle\lim_{x \to +\infty} \left(\sqrt{x^2 + x} - x\right)$ ?`, r`$\dfrac12$`, [[r`$0$`, "L-FI"], [r`$+\infty$`, "L-FI"], [r`$1$`, "L-CALCUL"]],
      r`Quantité conjuguée : $\sqrt{x^2 + x} - x = \dfrac{x}{\sqrt{x^2 + x} + x} = \dfrac{1}{\sqrt{1 + \frac1x} + 1} \to \dfrac12$.`),
    q("lim-2-02", 2, r`Combien vaut $\displaystyle\lim_{x \to 0} \frac{\sin(3x)}{x}$ ?`, r`$3$`, [[r`$1$`, "L-FI"], [r`$0$`, "L-FI"], [r`$\dfrac13$`, "L-CALCUL"]],
      r`$\dfrac{\sin(3x)}{x} = 3 \times \dfrac{\sin(3x)}{3x}$ et $\dfrac{\sin u}{u} \to 1$ quand $u \to 0$.`),
    q("lim-2-03", 2, r`Quelles sont les asymptotes de la courbe de $f(x) = x + 1 + \dfrac{2}{x - 1}$ ?`, r`$x = 1$ et $y = x + 1$`, [[r`$x = 1$ et $y = 1$`, "L-ASYMPTOTE"], [r`$x = -1$ et $y = x + 1$`, "L-CALCUL"], [r`Seulement $x = 1$`, "L-ASYMPTOTE"]],
      r`$\frac{2}{x - 1} \to \pm\infty$ en $1$ : asymptote verticale $x = 1$. $f(x) - (x + 1) = \frac{2}{x - 1} \to 0$ en $\pm\infty$ : asymptote oblique $y = x + 1$.`),
    q("lim-2-04", 2, r`La fonction $f(x) = \sqrt x$ est-elle dérivable à droite en $0$ ?`, r`Non : $\dfrac{\sqrt x}{x} \to +\infty$, la courbe a une tangente verticale en $O$`, [[r`Oui, car $f$ est continue en $0$`, "L-DERIVABILITE"], [r`Oui, et $f'(0) = 0$`, "L-DERIVEE"], [r`Non, car $f$ n'est pas continue en $0$`, "L-DERIVABILITE"]],
      r`Taux d'accroissement : $\dfrac{\sqrt x - 0}{x - 0} = \dfrac{1}{\sqrt x} \to +\infty$. $f$ est continue en $0$ mais pas dérivable.`),
    q("lim-2-05", 2, r`Soit $f(x) = x^3 + 4x + 1$. Que dire de l'équation $f(x) = 0$ ?`, r`Elle a une unique solution, située dans $]-1\,;0[$`, [[r`Elle a trois solutions`, "L-BIJECTION"], [r`Elle a une unique solution, située dans $]0\,;1[$`, "L-CALCUL"], [r`Elle n'a aucune solution`, "L-BIJECTION"]],
      r`$f'(x) = 3x^2 + 4 > 0$ : $f$ est continue et strictement croissante de $-\infty$ à $+\infty$. $f(-1) = -4 < 0 < 1 = f(0)$.`, "bac-c-2013-sc-math-ex1"),

    // ─── Niveau 3 : exemple corrigé ─────────────────────────────────────
    q("lim-3-01", 3, r`Un élève écrit : « $\displaystyle\lim_{x \to +\infty}(x - \sqrt x) = +\infty - \infty = 0$ ». Quelle est la bonne limite ?`, r`$+\infty$`, [[r`$0$`, "L-FI"], [r`$-\infty$`, "L-SIGNE"], [r`$1$`, "L-CALCUL"]],
      r`$\infty - \infty$ est indéterminé, ce n'est pas $0$. On factorise : $x - \sqrt x = \sqrt x(\sqrt x - 1) \to +\infty$.`),
    q("lim-3-02", 3, r`Un élève écrit : « $f(x) = |x|$ est continue en $0$, donc dérivable en $0$, et $f'(0) = 0$ ». Où est l'erreur ?`, r`Continue n'entraîne pas dérivable : les nombres dérivés à gauche ($-1$) et à droite ($1$) sont différents`, [[r`$|x|$ n'est pas continue en $0$`, "L-DERIVABILITE"], [r`$f'(0) = 1$`, "L-DERIVEE"], [r`Il n'y a pas d'erreur`, "L-DERIVABILITE"]],
      r`$\dfrac{|x|}{x} = 1$ pour $x > 0$ et $-1$ pour $x < 0$ : pas de limite commune, donc pas de nombre dérivé. La courbe a un point anguleux.`),
    q("lim-3-03", 3, r`Pour $f(x) = \dfrac{x^2 - 1}{x - 1}$, un élève conclut : « en $1$ on a $\frac00$, donc $f$ n'a pas de limite ». Quelle est la limite en $1$ ?`, r`$2$`, [[r`Il n'y a pas de limite`, "L-FI"], [r`$0$`, "L-FI"], [r`$+\infty$`, "L-SIGNE"]],
      r`$\frac00$ est une forme indéterminée : on simplifie. $\dfrac{(x - 1)(x + 1)}{x - 1} = x + 1 \to 2$.`),
    q("lim-3-04", 3, r`Pour $f(x) = x^2 - 3x$ en $a = 1$, un élève trouve $f(1) = -2$, $f'(1) = -1$, puis écrit la tangente $y = -x - 2$. Quelle est la bonne équation ?`, r`$y = -x - 1$`, [[r`$y = -x - 2$`, "L-TANGENTE"], [r`$y = -2x + 1$`, "L-TANGENTE"], [r`$y = -x + 3$`, "L-CALCUL"]],
      r`Il a oublié le $-a$ : $y = f'(1)(x - 1) + f(1) = -(x - 1) - 2 = -x - 1$.`),
    q("lim-3-05", 3, r`Pour tout réel $x$, $f(4 - x) + f(x) = 8$. Un élève en déduit que $\Omega(4\,;8)$ est centre de symétrie de la courbe. Quel est le bon centre ?`, r`$\Omega(2\,;4)$`, [[r`$\Omega(4\,;8)$`, "L-SYMETRIE"], [r`$\Omega(-2\,;4)$`, "L-SYMETRIE"], [r`Il n'y a pas de centre, mais un axe $x = 2$`, "L-SYMETRIE"]],
      r`$f(2a - x) + f(x) = 2b$ donne le centre $\Omega(a\,;b)$ : $2a = 4$ et $2b = 8$, d'où $\Omega(2\,;4)$.`, "bac-d-2011-sc-math-ex1"),

    // ─── Niveau 4 : type bac D ──────────────────────────────────────────
    q("lim-4-01", 4, r`${TABLEAU} En combien de points la courbe de $f$ coupe-t-elle l'axe des abscisses ?`, r`$3$`, [[r`$2$`, "L-LECTURE"], [r`$4$`, "L-LECTURE"], [r`$1$`, "L-BIJECTION"]],
      r`Sur chaque intervalle $f$ est continue et strictement monotone : $0$ est atteint une fois sur $]-\infty\,;-3]$, une fois sur $[-3\,;0]$, jamais sur $[0\,;3[$ (où $f \le -1$) et une fois sur $]3\,;+\infty[$.`, "bac-d-2019-sc-math-ex1"),
    q("lim-4-02", 4, r`${TABLEAU} Combien de solutions l'équation $f(x) = -2$ a-t-elle ?`, r`$2$`, [[r`$3$`, "L-LECTURE"], [r`$1$`, "L-LECTURE"], [r`$0$`, "L-BIJECTION"]],
      r`$-2$ n'est qu'une limite en $-\infty$, jamais atteinte sur $]-\infty\,;-3]$. Sur $[-3\,;0]$, $f \ge -1$. Une solution sur $[0\,;3[$ et une sur $]3\,;+\infty[$.`, "bac-d-2019-sc-math-ex1"),
    q("lim-4-03", 4, r`La courbe de $f$ admet en $+\infty$ l'asymptote $D : y = x - 2$. Combien vaut $\displaystyle\lim_{x \to +\infty} \frac{f(x)}{x}$ ?`, r`$1$`, [[r`$-2$`, "L-ASYMPTOTE"], [r`$0$`, "L-FI"], [r`$+\infty$`, "L-FI"]],
      r`Si $y = ax + b$ est asymptote en $+\infty$, alors $\dfrac{f(x)}{x} \to a$ : ici le coefficient directeur de $D$, $1$.`, "bac-d-2020-sc-math-ex1"),
    q("lim-4-04", 4, r`$f$ est continue sur $\mathbb{R}$, $f(4 - x) + f(x) = 8$ pour tout $x$ et $\displaystyle\lim_{x \to +\infty} f(x) = 5$. Combien vaut $\displaystyle\lim_{x \to -\infty} f(x)$ ?`, r`$3$`, [[r`$5$`, "L-SYMETRIE"], [r`$-5$`, "L-SYMETRIE"], [r`$-\infty$`, "L-LECTURE"]],
      r`$f(x) = 8 - f(4 - x)$. Quand $x \to -\infty$, $4 - x \to +\infty$, donc $f(x) \to 8 - 5 = 3$.`, "bac-d-2011-sc-math-ex1"),
    q("lim-4-05", 4, r`$f$ vérifie $f(4 - x) + f(x) = 8$ pour tout réel $x$ et elle est strictement croissante sur $[2\,;+\infty[$. Alors $f$ est :`, r`strictement croissante sur $\mathbb{R}$`, [[r`décroissante sur $]-\infty\,;2]$`, "L-SYMETRIE"], [r`non monotone sur $\mathbb{R}$`, "L-SYMETRIE"], [r`de sens de variation inconnu sur $]-\infty\,;2]$`, "L-LECTURE"]],
      r`Une symétrie centrale conserve le sens de variation : si $x < x' \le 2$, alors $4 - x > 4 - x' \ge 2$, donc $f(4 - x) > f(4 - x')$, et $f(x) = 8 - f(4 - x) < 8 - f(4 - x') = f(x')$. C'est un axe de symétrie qui inverserait le sens.`, "bac-d-2011-sc-math-ex1"),

    // ─── Niveau 5 : type bac C ──────────────────────────────────────────
    q("lim-5-01", 5, r`Pour $n \in \mathbb{N}$, $f_n(x) = x^3 + 2(n + 2)x + 1$. Par quel point passent toutes les courbes $C_n$ ?`, r`$A(0\,;1)$`, [[r`$A(1\,;0)$`, "L-CALCUL"], [r`$A(0\,;0)$`, "L-CALCUL"], [r`$A(-1\,;-4)$`, "L-CALCUL"]],
      r`$f_n(x) = f_0(x) + 2nx$ : le terme qui dépend de $n$ s'annule seulement en $x = 0$, et $f_n(0) = 1$ pour tout $n$.`, "bac-c-2013-sc-math-ex1"),
    q("lim-5-02", 5, r`Avec $f_n(x) = x^3 + 2(n + 2)x + 1$, où se trouve $C_{n+1}$ par rapport à $C_n$ ?`, r`Au-dessus pour $x > 0$, en dessous pour $x < 0$`, [[r`Toujours au-dessus`, "L-SIGNE"], [r`Au-dessus pour $x < 0$, en dessous pour $x > 0$`, "L-SIGNE"], [r`Les deux courbes sont confondues`, "L-CALCUL"]],
      r`$f_{n+1}(x) - f_n(x) = 2(n + 3)x - 2(n + 2)x = 2x$, du signe de $x$.`, "bac-c-2013-sc-math-ex1"),
    q("lim-5-03", 5, r`Avec $f_n(x) = x^3 + 2(n + 2)x + 1$, combien vaut $f_n(-1)$ (qui sert à placer la solution $U_n$ de $f_n(x) = 0$ dans $]-1\,;0[$) ?`, r`$-2n - 4$`, [[r`$-2n$`, "L-CALCUL"], [r`$2n + 4$`, "L-SIGNE"], [r`$-2n - 2$`, "L-CALCUL"]],
      r`$f_n(-1) = -1 - 2(n + 2) + 1 = -2n - 4 < 0$, et $f_n(0) = 1 > 0$.`, "bac-c-2013-sc-math-ex1"),
    q("lim-5-04", 5, r`$f(x) = (x + 1)e^{-\frac1x}$ pour $x > 0$ et $f(0) = 0$. Combien vaut $\displaystyle\lim_{x \to 0^+} \frac{f(x) - f(0)}{x}$ ?`, r`$0$ : $f$ est dérivable à droite en $0$, avec une demi-tangente horizontale`, [[r`$+\infty$ : demi-tangente verticale`, "L-FI"], [r`$1$`, "L-DERIVEE"], [r`Pas de limite, car $f$ n'est pas continue en $0$`, "L-DERIVABILITE"]],
      r`$\dfrac{f(x)}{x} = (x + 1)\dfrac{e^{-\frac1x}}{x}$. Avec $t = \frac1x \to +\infty$ : $\dfrac{e^{-\frac1x}}{x} = te^{-t} \to 0$.`, "bac-c-2018-sc-math-ex2"),
    q("lim-5-05", 5, r`$f(x) = (x + 1)e^{-\frac1x}$ sur $]0\,;+\infty[$ vérifie $-\dfrac1x \le f(x) - x \le \dfrac{1}{2x^2} - \dfrac{1}{2x}$. Quelle est l'asymptote oblique de sa courbe en $+\infty$ ?`, r`$y = x$`, [[r`$y = x + 1$`, "L-ASYMPTOTE"], [r`$y = 1$`, "L-ASYMPTOTE"], [r`Il n'y en a pas`, "L-FI"]],
      r`Les deux bornes tendent vers $0$ : par encadrement, $f(x) - x \to 0$. Le facteur $x + 1$ trompe : $e^{-\frac1x} \approx 1 - \frac1x$ retire $1$.`, "bac-c-2018-sc-math-ex2"),
  ],
  exercices,
};
