/**
 * Banque « bac blanc quotidien » : Fonctions logarithme et exponentielle (bac C et D).
 *
 * Banque DE DÉPART (voir complexes.ts) : le premier choix de chaque QCM est le
 * bon, l'ordre est mélangé à l'affichage ; chaque mauvais choix nomme l'erreur
 * qu'il piège. Niveau 4 : annales de bac D ; niveau 5 : annales de bac C.
 * Réponses recalculées par scripts/qcm_checks/ln_exp.py.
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
    id: "lnexp-ecrit-01",
    titre: "Étude de e^{3x} − 3e^x et de sa réciproque",
    source: "bac-d-2026-sn-math-ex3",
    difficulte: 2,
    enonce: r`Soit $f$ la fonction définie sur $\mathbb{R}$ par $f(x) = e^{3x} - 3e^x$, de courbe $\Gamma$.

**1. a)** Justifier que $\lim\limits_{x \to -\infty} f(x) = 0$. Interpréter graphiquement.

**b)** Vérifier que $\lim\limits_{x \to +\infty} f(x) = +\infty$, puis calculer et interpréter $\lim\limits_{x \to +\infty} \dfrac{f(x)}{x}$.

**2.** Montrer que $f'(x) = 3e^x(e^{2x} - 1)$ et dresser le tableau de variation de $f$.

**3. a)** Déterminer les points d'intersection de $\Gamma$ avec les axes.

**b)** Déterminer le point de $\Gamma$ où la tangente est parallèle à $(Ox)$.

**4.** Soit $g$ la restriction de $f$ à $I = [0;+\infty[$. Montrer que $g$ réalise une bijection de $I$ sur un intervalle $J$ à déterminer.`,
    corrige: r`**1. a)** $e^{3x} \to 0$ et $e^x \to 0$ : $f(x) \to 0$. La droite $y = 0$ est asymptote horizontale en $-\infty$.

**b)** $f(x) = e^{3x}(1 - 3e^{-2x}) \to +\infty$. $\dfrac{f(x)}{x} = \dfrac{e^x}{x}(e^{2x} - 3) \to +\infty$ : branche parabolique de direction $(Oy)$.

**2.** $f'(x) = 3e^{3x} - 3e^x = 3e^x(e^{2x} - 1)$, du signe de $e^{2x} - 1$ : négatif sur $]-\infty;0[$, positif sur $]0;+\infty[$. Minimum $f(0) = 1 - 3 = -2$. $f$ décroît de $0$ à $-2$ puis croît de $-2$ à $+\infty$.

**3. a)** Avec $(Oy)$ : $(0;-2)$. Avec $(Ox)$ : $e^x(e^{2x} - 3) = 0 \iff x = \frac{\ln 3}{2}$, point $\left(\frac{\ln 3}{2};0\right)$.

**b)** $f'(x) = 0 \iff x = 0$ : le point $(0;-2)$.

**4.** $g$ est continue et strictement croissante sur $[0;+\infty[$ : bijection de $I$ sur $J = [-2;+\infty[$.`,
    bareme: [
      { question: "1.a", critere: "Limite 0 et asymptote y = 0", points: 0.5 },
      { question: "1.b", critere: "Factorisation, limite +∞ et branche parabolique de direction (Oy)", points: 1 },
      { question: "2", critere: "Dérivée factorisée et signe de e^{2x} − 1", points: 1 },
      { question: "2", critere: "Tableau complet avec le minimum −2", points: 0.5 },
      { question: "3", critere: "Points (0 ; −2) et (ln 3 / 2 ; 0), tangente horizontale en (0 ; −2)", points: 1 },
      { question: "4", critere: "Continuité, stricte croissance et J = [−2 ; +∞[", points: 1 },
    ],
    relu: false,
  },
  {
    id: "lnexp-ecrit-02",
    titre: "f(x) = 1 − (x + 2)e^{−x} : variations et aire",
    source: "bac-d-2025-sn-math-ex3",
    difficulte: 2,
    enonce: r`Soit $f$ définie sur $\mathbb{R}$ par $f(x) = (e^x - x - 2)e^{-x}$, de courbe $\Gamma$.

**1. a)** Montrer que $f(x) = 1 - \dfrac{x + 2}{e^x}$.

**b)** Calculer $\lim\limits_{x \to +\infty} f(x)$ et en déduire une asymptote $D$.

**2.** Montrer que $f'(x) = (x + 1)e^{-x}$ et dresser le tableau de variation de $f$.

**3. a)** Par une intégration par parties, calculer $\displaystyle\int_0^1 xe^{-x}\,dx$.

**b)** Calculer l'aire du domaine délimité par $\Gamma$, $D$ et les droites $x = 0$ et $x = 1$.`,
    corrige: r`**1. a)** $(e^x - x - 2)e^{-x} = 1 - (x + 2)e^{-x} = 1 - \dfrac{x + 2}{e^x}$.

**b)** $\dfrac{x}{e^x} \to 0$ (croissances comparées) et $\dfrac{2}{e^x} \to 0$ : $f(x) \to 1$. $D : y = 1$ est asymptote horizontale en $+\infty$.

**2.** $\big((x + 2)e^{-x}\big)' = e^{-x} - (x + 2)e^{-x} = -(x + 1)e^{-x}$, donc $f'(x) = (x + 1)e^{-x}$, du signe de $x + 1$. Minimum $f(-1) = 1 - e$. En $-\infty$, $f(x) \to +\infty$.

**3. a)** $u = x$, $v' = e^{-x}$ : $\displaystyle\int_0^1 xe^{-x}\,dx = \big[-xe^{-x}\big]_0^1 + \int_0^1 e^{-x}\,dx = -\frac1e + 1 - \frac1e = 1 - \frac2e$.

**b)** Sur $[0;1]$, $f(x) - 1 = -(x + 2)e^{-x} < 0$ : $\Gamma$ est sous $D$. $\mathcal{A} = \displaystyle\int_0^1 (x + 2)e^{-x}\,dx = \left(1 - \frac2e\right) + 2\left(1 - \frac1e\right) = 3 - \frac4e$ unités d'aire.`,
    bareme: [
      { question: "1", critere: "Réécriture de f et asymptote y = 1 par croissances comparées", points: 1 },
      { question: "2", critere: "Dérivée (x + 1)e^{−x} et tableau avec f(−1) = 1 − e", points: 1.5 },
      { question: "3.a", critere: "Intégration par parties juste : 1 − 2/e", points: 1 },
      { question: "3.b", critere: "Position de Γ par rapport à D et aire 3 − 4/e", points: 1 },
    ],
    relu: false,
  },
  {
    id: "lnexp-ecrit-03",
    titre: "f(x) = (1 + ln(x + 1))/(x + 1) et suite d'intégrales",
    source: "bac-c-2025-sn-math-ex4",
    difficulte: 3,
    enonce: r`Soit $f$ définie sur $]-1;+\infty[$ par $f(x) = \dfrac{1 + \ln(x + 1)}{x + 1}$, de courbe $C$.

**1. a)** Calculer $\lim\limits_{x \to -1^+} f(x)$ et $\lim\limits_{x \to +\infty} f(x)$ ; interpréter.

**b)** Montrer que $f'(x) = \dfrac{-\ln(x + 1)}{(x + 1)^2}$ et dresser le tableau de variation de $f$.

**2.** Déterminer l'aire de la partie du plan délimitée par $C$, l'axe des abscisses et les droites $x = 0$ et $x = 1$.

**3.** Pour $n \in \mathbb{N}^*$, on pose $I_n = \displaystyle\int_0^1 t^n f(t)\,dt$.

**a)** Montrer que $(I_n)$ est décroissante et convergente.

**b)** Montrer que $\dfrac{1 + \ln 2}{2} \times \dfrac{1}{n + 1} \le I_n \le \dfrac{1}{n + 1}$ et en déduire la limite de $(I_n)$.`,
    corrige: r`**1. a)** En $-1^+$ : $1 + \ln(x + 1) \to -\infty$ et $x + 1 \to 0^+$, donc $f(x) \to -\infty$ : asymptote verticale $x = -1$. En $+\infty$ : $f(x) = \dfrac{1}{x + 1} + \dfrac{\ln(x + 1)}{x + 1} \to 0$ : asymptote horizontale $y = 0$.

**b)** $f'(x) = \dfrac{\frac{1}{x + 1}(x + 1) - (1 + \ln(x + 1))}{(x + 1)^2} = \dfrac{-\ln(x + 1)}{(x + 1)^2}$ : positive sur $]-1;0[$, négative sur $]0;+\infty[$. Maximum $f(0) = 1$.

**2.** Sur $[0;1]$, $f \ge 0$. Avec $u = \ln(x + 1)$ : $f = u' + u'u$, primitive $F(x) = \ln(x + 1) + \frac12\ln^2(x + 1)$. Aire : $\ln 2 + \dfrac{(\ln 2)^2}{2}$ unités d'aire.

**3. a)** $I_{n+1} - I_n = \displaystyle\int_0^1 t^n(t - 1)f(t)\,dt \le 0$ car $t - 1 \le 0$ et $f(t) \ge 0$ sur $[0;1]$. Décroissante et minorée par $0$ : convergente.

**b)** $f$ décroît sur $[0;1]$ : $\dfrac{1 + \ln 2}{2} = f(1) \le f(t) \le f(0) = 1$. On multiplie par $t^n \ge 0$ et on intègre, avec $\displaystyle\int_0^1 t^n\,dt = \frac{1}{n + 1}$. Par encadrement, $\lim I_n = 0$.`,
    bareme: [
      { question: "1.a", critere: "Deux limites justifiées et deux asymptotes", points: 1 },
      { question: "1.b", critere: "Dérivée du quotient et tableau avec le maximum 1", points: 1 },
      { question: "2", critere: "Primitive u' + u'u et aire ln 2 + (ln 2)²/2", points: 1 },
      { question: "3.a", critere: "Signe de I_{n+1} − I_n et convergence", points: 0.75 },
      { question: "3.b", critere: "Encadrement de f, intégration et limite 0", points: 1.25 },
    ],
    relu: false,
  },
];

export const LN_EXP: ChapitreBanque = {
  id: "ln-exp",
  nom: "Fonctions ln et exp",
  matiere: "maths",
  series: "C et D",
  filieres: ["C", "D"],
  niveaux: {
    1: { titre: "Cours", description: "Règles de calcul, dérivées, limites et croissances comparées." },
    2: { titre: "Méthode", description: "Choisir la bonne méthode : factoriser, changer de variable, interpréter." },
    3: { titre: "Exemple corrigé", description: "Trouver l'étape fausse ou compléter une correction." },
    4: { titre: "Type bac D", description: "Vraies questions d'annales de bac D découpées en QCM." },
    5: { titre: "Type bac C", description: "Vraies questions d'annales de bac C, les plus difficiles." },
  },
  erreurs: [
    { id: "LE-REGLES", nom: "Règles du logarithme inventées", conseil: r`Seules règles : $\ln(ab) = \ln a + \ln b$, $\ln\frac ab = \ln a - \ln b$, $\ln(a^n) = n\ln a$. Jamais $\ln(a + b) = \ln a + \ln b$.` },
    { id: "LE-DOMAINE", nom: "Domaine de définition oublié", conseil: r`$\ln u$ n'existe que si $u > 0$ (strictement) : chercher le domaine AVANT de résoudre, puis trier les solutions.` },
    { id: "LE-VALEUR-ABS", nom: "Oublier la valeur absolue", conseil: r`$\ln(x^2) = 2\ln|x|$ pour $x \neq 0$ : $x$ peut être négatif.` },
    { id: "LE-DERIVEE-COMPOSEE", nom: "Dérivée de ln u ou e^u sans le facteur u'", conseil: r`$(\ln u)' = \dfrac{u'}{u}$ et $(e^u)' = u'e^u$.` },
    { id: "LE-DERIVEE-EXP", nom: "Signe faux en dérivant e^{−x}", conseil: r`$(e^{-x})' = -e^{-x}$ : le facteur $-1$ vient de la dérivée de $-x$.` },
    { id: "LE-PRODUIT", nom: "Dérivée d'un produit mal faite", conseil: "(uv)' = u'v + uv' : deux termes, jamais u'v' seul." },
    { id: "LE-QUOTIENT", nom: "Dérivée d'un quotient mal faite", conseil: r`$\left(\dfrac uv\right)' = \dfrac{u'v - uv'}{v^2}$ : dans cet ordre, et le dénominateur au carré.` },
    { id: "LE-CROISSANCE", nom: "Croissances comparées mal appliquées", conseil: r`En $+\infty$, l'exponentielle l'emporte sur $x^n$, qui l'emporte sur $\ln x$ : $\frac{\ln x}{x} \to 0$, $\frac{e^x}{x} \to +\infty$, $xe^x \to 0$ en $-\infty$.` },
    { id: "LE-FI", nom: "Forme indéterminée « calculée » au lieu d'être levée", conseil: r`$\infty - \infty$, $0 \times \infty$, $\frac{\infty}{\infty}$ ne valent rien d'avance : factoriser par le terme dominant.` },
    { id: "LE-METHODE", nom: "Méthode inadaptée", conseil: "Regarder d'abord la forme : somme d'exponentielles → factoriser ; ln et puissance → croissances comparées." },
    { id: "LE-CHANGEMENT", nom: "Changement de variable non terminé", conseil: r`Après avoir posé $X = e^x$ et résolu en $X$, revenir à $x$ avec $x = \ln X$ (seulement si $X > 0$).` },
    { id: "LE-SIGNE", nom: "Erreur de signe", conseil: "Refaire le calcul en écrivant chaque signe moins ; vérifier sur une valeur." },
    { id: "LE-INTERPRETATION", nom: "Limite mal interprétée graphiquement", conseil: r`$f \to \ell$ en $\pm\infty$ : asymptote $y = \ell$ ; $f \to \pm\infty$ en $a$ : asymptote $x = a$ ; $\frac{f(x)}{x} \to \pm\infty$ : branche parabolique de direction $(Oy)$.` },
    { id: "LE-IPP", nom: "Intégration par parties incomplète", conseil: r`$\int_a^b uv' = [uv]_a^b - \int_a^b u'v$ : ne pas oublier le second terme.` },
    { id: "LE-AIRE", nom: "Aire négative ou mal posée", conseil: "L'aire est l'intégrale de (fonction du dessus − fonction du dessous) : toujours positive, en unités d'aire." },
    { id: "LE-PRIMITIVE", nom: "Primitive fausse", conseil: r`Vérifier en dérivant : une primitive de $u'u$ est $\frac{u^2}{2}$, de $\frac{u'}{u}$ est $\ln|u|$, de $u'e^u$ est $e^u$.` },
    { id: "LE-IDENTIFICATION", nom: "Identification des coefficients fausse", conseil: "Dériver la forme proposée, regrouper par puissances de x, puis égaler terme à terme." },
    { id: "LE-BIJECTION", nom: "Intervalle image mal trouvé", conseil: "J est formé des images des bornes de I (valeurs ou limites), rangées selon le sens de variation." },
    { id: "LE-TANGENTE", nom: "Confondre tangente horizontale et intersection avec (Ox)", conseil: "Tangente horizontale : f'(x) = 0. Intersection avec (Ox) : f(x) = 0." },
    { id: "LE-INFLEXION", nom: "Point d'inflexion cherché avec f'", conseil: "Un point d'inflexion se cherche où f'' s'annule en changeant de signe, pas où f' s'annule." },
    { id: "LE-CALCUL", nom: "Erreur de calcul", conseil: "Refaire le calcul ligne par ligne." },
  ],
  qcm: [
    // ─── Niveau 1 : cours ────────────────────────────────────────────────
    q("lnexp-1-01", 1, r`Combien vaut $\ln\left(e^2\sqrt{e}\right)$ ?`, r`$\dfrac52$`, [[r`$1$`, "LE-REGLES"], [r`$2 + \sqrt{e}$`, "LE-REGLES"], [r`$e^{5/2}$`, "LE-CALCUL"]],
      r`$e^2\sqrt e = e^{2 + 1/2} = e^{5/2}$, et $\ln(e^a) = a$. Le logarithme d'un produit est une somme : $\ln(e^2) + \ln(\sqrt e) = 2 + \frac12$.`),
    q("lnexp-1-02", 1, r`Quel est l'ensemble de définition de $f(x) = \ln(2 - x)$ ?`, r`$]-\infty;2[$`, [[r`$]2;+\infty[$`, "LE-DOMAINE"], [r`$]-\infty;2]$`, "LE-DOMAINE"], [r`$\mathbb{R}$`, "LE-DOMAINE"]],
      r`Il faut $2 - x > 0$, c'est-à-dire $x < 2$. L'inégalité est stricte : $\ln 0$ n'existe pas.`),
    q("lnexp-1-03", 1, r`Quelle est la dérivée de $f(x) = \ln(x^2 + 1)$ ?`, r`$\dfrac{2x}{x^2 + 1}$`, [[r`$\dfrac{1}{x^2 + 1}$`, "LE-DERIVEE-COMPOSEE"], [r`$2x\ln(x^2 + 1)$`, "LE-DERIVEE-COMPOSEE"], [r`$\dfrac{1}{2x}$`, "LE-DERIVEE-COMPOSEE"]],
      r`$(\ln u)' = \dfrac{u'}{u}$ avec $u = x^2 + 1$ et $u' = 2x$.`),
    q("lnexp-1-04", 1, r`Combien vaut $\lim\limits_{x \to +\infty} \dfrac{\ln x}{x}$ ?`, r`$0$`, [[r`$+\infty$`, "LE-CROISSANCE"], [r`$1$`, "LE-CROISSANCE"], [r`Elle n'existe pas : c'est une forme indéterminée`, "LE-FI"]],
      r`C'est une croissance comparée du cours : $x$ l'emporte sur $\ln x$ en $+\infty$. La forme $\frac{\infty}{\infty}$ est indéterminée au départ, mais le cours lève l'indétermination.`),
    q("lnexp-1-05", 1, r`Quelle est la dérivée de $f(x) = e^{-2x}$ ?`, r`$-2e^{-2x}$`, [[r`$e^{-2x}$`, "LE-DERIVEE-COMPOSEE"], [r`$2e^{-2x}$`, "LE-DERIVEE-EXP"], [r`$-2xe^{-2x - 1}$`, "LE-DERIVEE-COMPOSEE"]],
      r`$(e^u)' = u'e^u$ avec $u = -2x$ et $u' = -2$. L'exponentielle ne se dérive pas comme une puissance.`),

    // ─── Niveau 2 : méthode ─────────────────────────────────────────────
    q("lnexp-2-01", 2, r`Pour calculer $\lim\limits_{x \to +\infty} \left(e^{3x} - 3e^x\right)$, que faut-il faire ?`, r`Factoriser par $e^{3x}$ : $e^{3x}\left(1 - 3e^{-2x}\right)$`, [[r`Dire que $+\infty - \infty = 0$`, "LE-FI"], [r`Utiliser $\lim\limits_{x \to +\infty} \frac{\ln x}{x} = 0$`, "LE-METHODE"], [r`Remplacer $e^{3x}$ par $3e^x$`, "LE-REGLES"]],
      r`$\infty - \infty$ est une forme indéterminée : on factorise par le terme qui domine. $e^{-2x} \to 0$, donc la parenthèse tend vers $1$ et la limite est $+\infty$.`),
    q("lnexp-2-02", 2, r`Quelles sont les solutions de $\ln(x - 1) + \ln(x + 1) = \ln 3$ ?`, r`$x = 2$ seulement`, [[r`$x = 2$ et $x = -2$`, "LE-DOMAINE"], [r`$x = \dfrac32$`, "LE-REGLES"], [r`$x = \sqrt{3}$`, "LE-CALCUL"]],
      r`Domaine : $x > 1$. Ensuite $\ln\big((x - 1)(x + 1)\big) = \ln 3 \iff x^2 - 1 = 3 \iff x = \pm 2$, et seul $2$ est dans le domaine. Écrire $\ln(x - 1) + \ln(x + 1) = \ln(2x)$ est faux.`),
    q("lnexp-2-03", 2, r`Quel est l'ensemble des solutions de $e^{2x} - 3e^x + 2 < 0$ ?`, r`$]0;\ln 2[$`, [[r`$]1;2[$`, "LE-CHANGEMENT"], [r`$]-\infty;0[ \cup ]\ln 2;+\infty[$`, "LE-SIGNE"], [r`$]0;2[$`, "LE-CHANGEMENT"]],
      r`On pose $X = e^x > 0$ : $X^2 - 3X + 2 = (X - 1)(X - 2) < 0 \iff 1 < X < 2$. On revient à $x$ : $1 < e^x < 2 \iff 0 < x < \ln 2$.`),
    q("lnexp-2-04", 2, r`Combien vaut $\lim\limits_{x \to -\infty} xe^x$ ?`, r`$0$`, [[r`$-\infty$`, "LE-CROISSANCE"], [r`$+\infty$`, "LE-SIGNE"], [r`$-1$`, "LE-CALCUL"]],
      r`Forme $(-\infty) \times 0$ : la croissance comparée du cours dit que l'exponentielle l'emporte, donc $xe^x \to 0$.`),
    q("lnexp-2-05", 2, r`On sait que $\lim\limits_{x \to +\infty} f(x) = +\infty$ et $\lim\limits_{x \to +\infty} \dfrac{f(x)}{x} = +\infty$. Que peut-on dire de la courbe en $+\infty$ ?`, r`Elle a une branche parabolique de direction $(Oy)$`, [[r`Elle a une asymptote verticale`, "LE-INTERPRETATION"], [r`Elle a une asymptote oblique d'équation $y = x$`, "LE-INTERPRETATION"], [r`Elle a une branche parabolique de direction $(Ox)$`, "LE-INTERPRETATION"]],
      r`$\frac{f(x)}{x} \to \pm\infty$ : la courbe monte « comme une parabole couchée sur l'axe vertical ». Si le rapport tendait vers $0$, ce serait la direction $(Ox)$.`),

    // ─── Niveau 3 : exemple corrigé ─────────────────────────────────────
    q("lnexp-3-01", 3, r`Un élève résout $\ln(x^2) = 2$ ainsi : « $\ln(x^2) = 2\ln x$, donc $\ln x = 1$ et $x = e$. » Que faut-il corriger ?`, r`Écrire $\ln(x^2) = 2\ln|x|$ : les solutions sont $e$ et $-e$`, [[r`Rien, la seule solution est $e$`, "LE-VALEUR-ABS"], [r`Écrire $\ln(x^2) = (\ln x)^2$ : la solution est $e^{\sqrt2}$`, "LE-REGLES"], [r`Les solutions sont $e^2$ et $-e^2$`, "LE-CALCUL"]],
      r`$\ln(x^2)$ existe pour tout $x \neq 0$, négatif compris. $x^2 = e^2 \iff x = e$ ou $x = -e$.`),
    q("lnexp-3-02", 3, r`$f(x) = 1 - (x + 2)e^{-x}$ et $f'(x) = (x + 1)e^{-x}$. Un élève écrit dans le tableau « minimum $f(-1) = 1 + e$ ». Quelle est la bonne valeur ?`, r`$1 - e$`, [[r`$1 + e$`, "LE-SIGNE"], [r`$1 - \dfrac1e$`, "LE-DERIVEE-EXP"], [r`$0$`, "LE-CALCUL"]],
      r`$f(-1) = 1 - (-1 + 2)e^{1} = 1 - e$. Attention : $e^{-x}$ en $x = -1$ vaut $e^{1}$, pas $e^{-1}$.`, "bac-d-2025-sn-math-ex3"),
    q("lnexp-3-03", 3, r`Un élève résout $2e^{2x} = 6$. Quelle est la bonne solution ?`, r`$x = \dfrac{\ln 3}{2}$`, [[r`$x = \ln\dfrac32$`, "LE-REGLES"], [r`$x = \dfrac{\ln 6}{2}$`, "LE-CALCUL"], [r`$x = \dfrac{\ln 3}{\ln 2}$`, "LE-REGLES"]],
      r`On divise d'abord par $2$ : $e^{2x} = 3$, puis $2x = \ln 3$. Le $2$ de l'exposant n'entre pas dans le logarithme.`),
    q("lnexp-3-04", 3, r`On calcule $\displaystyle\int_1^e \ln x\,dx$ par parties avec $u = \ln x$ et $v' = 1$. Quel est le résultat ?`, r`$1$`, [[r`$e$`, "LE-IPP"], [r`$-1$`, "LE-SIGNE"], [r`$e - 1$`, "LE-PRIMITIVE"]],
      r`$\displaystyle\int_1^e \ln x\,dx = [x\ln x]_1^e - \int_1^e x \cdot \frac1x\,dx = e - (e - 1) = 1$. S'arrêter à $[x\ln x]_1^e = e$ oublie le second terme.`),
    q("lnexp-3-05", 3, r`Quelle est la dérivée de $g(x) = \dfrac{\ln x}{x}$ ?`, r`$\dfrac{1 - \ln x}{x^2}$`, [[r`$\dfrac{\ln x - 1}{x^2}$`, "LE-QUOTIENT"], [r`$\dfrac{1}{x^2}$`, "LE-QUOTIENT"], [r`$\dfrac{1 - \ln x}{x}$`, "LE-QUOTIENT"]],
      r`$\dfrac{u'v - uv'}{v^2} = \dfrac{\frac1x \cdot x - \ln x \cdot 1}{x^2}$. Inverser l'ordre du numérateur change le signe.`),

    // ─── Niveau 4 : bac D ───────────────────────────────────────────────
    q("lnexp-4-01", 4, r`$f(x) = 1 - \dfrac{x + 2}{e^x}$. Que dit la limite de $f$ en $+\infty$ ?`, r`La droite $y = 1$ est asymptote horizontale`, [[r`La droite $y = 0$ est asymptote horizontale`, "LE-INTERPRETATION"], [r`$f$ tend vers $-\infty$, pas d'asymptote`, "LE-CROISSANCE"], [r`La droite $y = -1$ est asymptote horizontale`, "LE-CALCUL"]],
      r`$\frac{x}{e^x} \to 0$ et $\frac{2}{e^x} \to 0$, donc $f(x) \to 1$.`, "bac-d-2025-sn-math-ex3, question 1.c"),
    q("lnexp-4-02", 4, r`$f(x) = 1 - (x + 2)e^{-x}$. Quelle est $f'(x)$ ?`, r`$(x + 1)e^{-x}$`, [[r`$-(x + 3)e^{-x}$`, "LE-DERIVEE-EXP"], [r`$(x + 3)e^{-x}$`, "LE-SIGNE"], [r`$e^{-x}$`, "LE-PRODUIT"]],
      r`$\big((x + 2)e^{-x}\big)' = e^{-x} - (x + 2)e^{-x} = -(x + 1)e^{-x}$, et le signe moins devant donne $f'(x) = (x + 1)e^{-x}$.`, "bac-d-2025-sn-math-ex3, question 2"),
    q("lnexp-4-03", 4, r`Avec $f(x) = 1 - (x + 2)e^{-x}$ et $\displaystyle\int_0^1 xe^{-x}\,dx = 1 - \frac2e$, quelle est l'aire (en unités d'aire) entre la courbe, la droite $y = 1$ et les droites $x = 0$, $x = 1$ ?`, r`$3 - \dfrac4e$`, [[r`$\dfrac4e - 3$`, "LE-AIRE"], [r`$1 - \dfrac2e$`, "LE-CALCUL"], [r`$3 + \dfrac4e$`, "LE-SIGNE"]],
      r`Sur $[0;1]$, $1 - f(x) = (x + 2)e^{-x} > 0$ : aire $= \displaystyle\int_0^1 xe^{-x}\,dx + 2\int_0^1 e^{-x}\,dx = 1 - \frac2e + 2 - \frac2e$.`, "bac-d-2025-sn-math-ex3, question 5.b"),
    q("lnexp-4-04", 4, r`$f(x) = e^{3x} - 3e^x$, $f'(x) = 3e^x(e^{2x} - 1)$. En quel point la tangente à la courbe est-elle parallèle à $(Ox)$ ?`, r`$(0;-2)$`, [[r`$\left(\dfrac{\ln 3}{2};0\right)$`, "LE-TANGENTE"], [r`$(0;-3)$`, "LE-CALCUL"], [r`$(1;e^3 - 3e)$`, "LE-TANGENTE"]],
      r`Tangente horizontale : $f'(x) = 0 \iff e^{2x} = 1 \iff x = 0$, et $f(0) = 1 - 3 = -2$. Le point $\left(\frac{\ln 3}{2};0\right)$ est l'intersection avec $(Ox)$.`, "bac-d-2026-sn-math-ex3, question 3.b"),
    q("lnexp-4-05", 4, r`$g$ est la restriction de $f(x) = e^{3x} - 3e^x$ à $I = [0;+\infty[$. Sur quel intervalle $J$ réalise-t-elle une bijection ?`, r`$[-2;+\infty[$`, [[r`$[0;+\infty[$`, "LE-BIJECTION"], [r`$]-\infty;-2]$`, "LE-BIJECTION"], [r`$[-3;+\infty[$`, "LE-CALCUL"]],
      r`$g$ est continue et strictement croissante sur $I$ : $J = [g(0);\lim_{+\infty} g[ = [-2;+\infty[$.`, "bac-d-2026-sn-math-ex3, question 4.a"),

    // ─── Niveau 5 : bac C ───────────────────────────────────────────────
    q("lnexp-5-01", 5, r`$f(x) = \dfrac{1 + \ln(x + 1)}{x + 1}$ sur $]-1;+\infty[$. Quelle est $f'(x)$ ?`, r`$\dfrac{-\ln(x + 1)}{(x + 1)^2}$`, [[r`$\dfrac{1 - \ln(x + 1)}{(x + 1)^2}$`, "LE-QUOTIENT"], [r`$\dfrac{\ln(x + 1)}{(x + 1)^2}$`, "LE-SIGNE"], [r`$\dfrac{-\ln(x + 1)}{x + 1}$`, "LE-QUOTIENT"]],
      r`$u'v - uv' = \frac{1}{x + 1}(x + 1) - \big(1 + \ln(x + 1)\big) = -\ln(x + 1)$, sur $(x + 1)^2$.`, "bac-c-2025-sn-math-ex4, question 1.b"),
    q("lnexp-5-02", 5, r`Avec la même $f$, quelle est l'aire (en unités d'aire) entre la courbe, l'axe des abscisses et les droites $x = 0$ et $x = 1$ ?`, r`$\ln 2 + \dfrac{(\ln 2)^2}{2}$`, [[r`$\dfrac{(\ln 2)^2}{2}$`, "LE-PRIMITIVE"], [r`$\ln 2 + (\ln 2)^2$`, "LE-PRIMITIVE"], [r`$\dfrac12$`, "LE-CALCUL"]],
      r`$f = \frac{1}{x + 1} + \frac{1}{x + 1}\ln(x + 1)$ est de la forme $u' + u'u$ avec $u = \ln(x + 1)$ : primitive $u + \frac{u^2}{2}$, entre $0$ et $1$.`, "bac-c-2025-sn-math-ex4, question 3.b"),
    q("lnexp-5-03", 5, r`$f(x) = \dfrac{1 + \ln(2x + 2)}{2(x + 1)}$ sur $]-1;+\infty[$. Quel est le point d'inflexion de sa courbe ?`, r`$A\left(\dfrac{\sqrt e}{2} - 1;\dfrac{3}{2\sqrt e}\right)$`, [[r`$\left(-\dfrac12;1\right)$`, "LE-INFLEXION"], [r`$\left(\sqrt e - 1;\dfrac{3}{2\sqrt e}\right)$`, "LE-CALCUL"], [r`$\left(\dfrac{\sqrt e}{2} - 1;-\dfrac1e\right)$`, "LE-CALCUL"]],
      r`$f'(x) = \dfrac{-\ln(2x + 2)}{2(x + 1)^2}$ et $f''(x) = \dfrac{2\ln(2x + 2) - 1}{2(x + 1)^3}$, qui s'annule en changeant de signe quand $2x + 2 = \sqrt e$. Le point $\left(-\frac12;1\right)$ est le maximum ($f' = 0$) ; $-\frac1e$ est la pente de la tangente en $A$.`, "bac-c-2023-sn-math-ex4, question 3.a"),
    q("lnexp-5-04", 5, r`$f(x) = (x^2 + 1)e^{-x}$. Quelle est $f'(x)$ ?`, r`$-(x - 1)^2e^{-x}$`, [[r`$(x + 1)^2e^{-x}$`, "LE-DERIVEE-EXP"], [r`$2xe^{-x}$`, "LE-PRODUIT"], [r`$-(x + 1)^2e^{-x}$`, "LE-SIGNE"]],
      r`$f'(x) = 2xe^{-x} - (x^2 + 1)e^{-x} = -(x^2 - 2x + 1)e^{-x} = -(x - 1)^2e^{-x} \le 0$ : $f$ est strictement décroissante (elle ne s'annule qu'en $1$).`, "bac-c-2022-sc-math-ex4, question 2.a"),
    q("lnexp-5-05", 5, r`On cherche une primitive de $f(x) = (x^2 + 1)e^{-x}$ de la forme $F(x) = (ax^2 + bx + c)e^{-x}$. Laquelle ?`, r`$F(x) = -(x^2 + 2x + 3)e^{-x}$`, [[r`$F(x) = (x^2 + 2x + 3)e^{-x}$`, "LE-SIGNE"], [r`$F(x) = -(x^2 + 1)e^{-x}$`, "LE-PRIMITIVE"], [r`$F(x) = -(x^2 + 2x + 1)e^{-x}$`, "LE-IDENTIFICATION"]],
      r`$F'(x) = \big(-ax^2 + (2a - b)x + b - c\big)e^{-x}$. Identification : $-a = 1$, $2a - b = 0$, $b - c = 1$, d'où $a = -1$, $b = -2$, $c = -3$.`, "bac-c-2022-sc-math-ex4, question 4.a"),
  ],
  exercices,
};
