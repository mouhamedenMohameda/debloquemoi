/**
 * Banque « bac blanc quotidien » : Équations différentielles (bac C et D).
 *
 * Banque DE DÉPART (voir complexes.ts). Niveau 4 : annales de bac D ;
 * niveau 5 : annales de bac C. Réponses recalculées par
 * scripts/qcm_checks/equations_differentielles.py.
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
    id: "ed-ecrit-01",
    titre: "Concentration d'un médicament",
    source: "bac-d-2024-sn-math-ex2",
    difficulte: 1,
    enonce: r`La concentration $Q(t)$ (en mg/ℓ) d'un médicament dans le sang vérifie $(E) : y' + 0{,}4y = 0$, avec $Q(0) = 2$ ($t$ en heures). Le médicament devient inefficace quand $Q(t) \le 0{,}1$.

**1.** Donner la solution générale de $(E)$.

**2.** En déduire $Q(t)$.

**3.** Calculer la concentration au bout de $5$ heures.

**4.** Au bout de combien de temps le médicament devient-il inefficace ?`,
    corrige: r`**1.** $(E)$ s'écrit $y' = -0{,}4y$ : $y(t) = Ae^{-0{,}4t}$, $A \in \mathbb{R}$.

**2.** $Q(0) = A = 2$, donc $Q(t) = 2e^{-0{,}4t}$.

**3.** $Q(5) = 2e^{-2} \approx 0{,}27$ mg/ℓ.

**4.** $2e^{-0{,}4t} \le 0{,}1 \iff e^{-0{,}4t} \le 0{,}05 \iff -0{,}4t \le -\ln 20 \iff t \ge 2{,}5\ln 20 \approx 7{,}49$ h (on change le sens en divisant par $-0{,}4$).`,
    bareme: [
      { question: "1", critere: "Forme y = Ae^{−0,4t} justifiée", points: 1 },
      { question: "2", critere: "Constante fixée par Q(0) = 2", points: 0.5 },
      { question: "3", critere: "Q(5) = 2e^{−2} ≈ 0,27", points: 0.5 },
      { question: "4", critere: "Inéquation résolue avec ln, sens de l'inégalité correct", points: 2 },
    ],
    relu: false,
  },
  {
    id: "ed-ecrit-02",
    titre: "Second ordre, racine double et étude de fonction",
    source: "bac-d-2022-sn-math-ex4",
    difficulte: 2,
    enonce: r`**1.** Déterminer la solution générale de $(E) : y'' + 2y' + y = 0$.

**2.** Déterminer la solution $h$ de $(E)$ telle que $h(0) = -1$ et $h(-1) = 0$.

**3.** On pose $f(x) = h(x) - 1$. Montrer que $f'(x) = xe^{-x}$ et dresser le tableau de variations de $f$ (limites comprises).`,
    corrige: r`**1.** $r^2 + 2r + 1 = (r + 1)^2 = 0$ : racine double $-1$, donc $y(x) = (Ax + B)e^{-x}$.

**2.** $h(0) = B = -1$ ; $h(-1) = (-A + B)e = 0$ donne $A = B = -1$ : $h(x) = -(x + 1)e^{-x}$.

**3.** $f(x) = -(x + 1)e^{-x} - 1$, $f'(x) = -e^{-x} + (x + 1)e^{-x} = xe^{-x}$, du signe de $x$. $f$ décroît sur $]-\infty;0]$ de $+\infty$ à $f(0) = -2$, puis croît sur $[0;+\infty[$ vers $-1$ (croissance comparée : $xe^{-x} \to 0$).`,
    bareme: [
      { question: "1", critere: "Équation caractéristique, racine double, forme (Ax + B)e^{−x}", points: 1.5 },
      { question: "2", critere: "Système en A et B résolu", points: 1 },
      { question: "3", critere: "Dérivée, signe, valeurs et limites du tableau", points: 1.5 },
    ],
    relu: false,
  },
  {
    id: "ed-ecrit-03",
    titre: "Deux racines réelles, conditions initiales et bijection",
    source: "bac-c-2018-sn-math-ex4",
    difficulte: 3,
    enonce: r`**1. a)** Résoudre $(E) : y'' - 6y' + 8y = 0$.

**b)** Déterminer la solution $y_0$ de $(E)$ dont la courbe passe par $A(0;-1)$ avec une tangente horizontale en ce point.

**2.** Soit $f(x) = e^{4x} - 2e^{2x}$. Calculer les limites de $f$ en $-\infty$ et $+\infty$ et dresser son tableau de variations.

**3.** Montrer que la restriction $g$ de $f$ à $]-\infty;0]$ est une bijection sur un intervalle $J$ à préciser, et donner l'expression de $g^{-1}(x)$.`,
    corrige: r`**1. a)** $r^2 - 6r + 8 = 0$ : $r = 2$ ou $r = 4$, donc $y = ae^{2x} + be^{4x}$.

**b)** $y(0) = a + b = -1$ et $y'(0) = 2a + 4b = 0$ : $b = 1$, $a = -2$, $y_0(x) = e^{4x} - 2e^{2x} = f(x)$.

**2.** $f \to 0$ en $-\infty$ ; $f(x) = e^{4x}(1 - 2e^{-2x}) \to +\infty$ en $+\infty$. $f'(x) = 4e^{2x}(e^{2x} - 1)$, du signe de $x$ : décroissante jusqu'à $f(0) = -1$, puis croissante.

**3.** $g$ continue, strictement décroissante sur $]-\infty;0]$ : bijection sur $J = [-1;0[$. En posant $X = e^{2x}$ : $X^2 - 2X - y = 0$, $X = 1 - \sqrt{1 + y}$ (car $X \le 1$), d'où $g^{-1}(y) = \frac12\ln\left(1 - \sqrt{1 + y}\right)$.`,
    bareme: [
      { question: "1.a", critere: "Racines 2 et 4, solution générale", points: 1 },
      { question: "1.b", critere: "y(0) = −1 et y'(0) = 0 traduits, y₀ trouvée", points: 1 },
      { question: "2", critere: "Limites (forme indéterminée levée) et variations", points: 1.5 },
      { question: "3", critere: "Bijection justifiée, J = [−1 ; 0[, expression de g⁻¹ avec le bon signe", points: 1.5 },
    ],
    relu: false,
  },
];

export const EQUATIONS_DIFFERENTIELLES: ChapitreBanque = {
  id: "equations-differentielles",
  nom: "Équations différentielles",
  matiere: "maths",
  series: "C et D",
  filieres: ["C", "D"],
  niveaux: {
    1: { titre: "Cours", description: "y' = ay, y' = ay + b, y'' + ay' + by = 0 : les formes de solutions." },
    2: { titre: "Méthode", description: "Équation caractéristique, conditions initiales, vérifier une solution." },
    3: { titre: "Exemple corrigé", description: "Trouver l'étape fausse ou compléter une correction." },
    4: { titre: "Type bac D", description: "Vraies questions d'annales de bac D découpées en QCM." },
    5: { titre: "Type bac C", description: "Vraies questions d'annales de bac C découpées en QCM." },
  },
  erreurs: [
    { id: "ED-SIGNE-A", nom: "Signe de a mal lu", conseil: r`Mettre l'équation sous la forme $y' = ay$ avant de lire $a$ : $y' + 0{,}4y = 0$ donne $a = -0{,}4$.` },
    { id: "ED-PARTICULIERE", nom: "Solution particulière oubliée ou fausse", conseil: r`$y' = ay + b$ : solutions $Ce^{ax} - \dfrac ba$ ; la constante $-\dfrac ba$ annule $ay + b$.` },
    { id: "ED-CARACTERISTIQUE", nom: "Équation caractéristique fausse", conseil: r`À $y'' + py' + qy = 0$ on associe $r^2 + pr + q = 0$ (mêmes coefficients, mêmes signes).` },
    { id: "ED-RACINE-DOUBLE", nom: "Forme de la racine double oubliée", conseil: r`Racine double $r_0$ : $(Ax + B)e^{r_0x}$, pas $Ae^{r_0x}$ seul.` },
    { id: "ED-COMPLEXES", nom: "Racines complexes mal traduites", conseil: r`Racines $\alpha \pm i\beta$ : $e^{\alpha x}(A\cos\beta x + B\sin\beta x)$. Pour $y'' + \omega^2y = 0$ : $A\cos\omega x + B\sin\omega x$.` },
    { id: "ED-CONDITIONS", nom: "Conditions initiales mal traduites", conseil: r`« Passe par $(x_0;y_0)$ » : $y(x_0) = y_0$. « Tangente horizontale » : $y'(x_0) = 0$.` },
    { id: "ED-DERIVEE", nom: "Dérivée fausse", conseil: r`$(u e^{kx})' = (u' + ku)e^{kx}$ : ne pas oublier le facteur $k$.` },
    { id: "ED-VERIFIER", nom: "Vérification incomplète", conseil: "Pour vérifier qu'une fonction est solution, calculer y, y' (et y''), remplacer dans l'équation et simplifier jusqu'au bout." },
    { id: "ED-INEQUATION", nom: "Sens de l'inégalité perdu", conseil: "En divisant par un nombre négatif, on change le sens de l'inégalité." },
    { id: "ED-LN", nom: "Logarithme mal appliqué", conseil: r`$e^{u} = k \iff u = \ln k$ (pour $k > 0$) et $\ln\frac1k = -\ln k$.` },
    { id: "ED-PRIMITIVE", nom: "Primitive fausse", conseil: "Dériver la primitive trouvée pour la vérifier." },
    { id: "ED-METHODE", nom: "Méthode inadaptée", conseil: "Identifier d'abord l'ordre de l'équation et sa forme avant de choisir la formule." },
    { id: "ED-CALCUL", nom: "Erreur de calcul", conseil: "Refaire le calcul ligne par ligne." },
  ],
  qcm: [
    // ─── Niveau 1 : cours ────────────────────────────────────────────────
    q("ed-1-01", 1, r`Quelles sont les solutions sur $\mathbb{R}$ de $y' = 3y$ ?`, r`$y = Ce^{3x}$, $C \in \mathbb{R}$`, [[r`$y = 3e^{x} + C$`, "ED-METHODE"], [r`$y = Ce^{-3x}$`, "ED-SIGNE-A"], [r`$y = e^{3x} + C$`, "ED-METHODE"]],
      r`Les solutions de $y' = ay$ sont $Ce^{ax}$. Ajouter une constante ne donne plus une solution : $(e^{3x} + C)' \ne 3(e^{3x} + C)$.`),
    q("ed-1-02", 1, r`Quelles sont les solutions de $y' = 2y - 6$ ?`, r`$y = Ce^{2x} + 3$`, [[r`$y = Ce^{2x} - 3$`, "ED-PARTICULIERE"], [r`$y = Ce^{2x}$`, "ED-PARTICULIERE"], [r`$y = Ce^{2x} - 6$`, "ED-PARTICULIERE"]],
      r`La constante solution vérifie $0 = 2y - 6$, soit $y = 3$. On ajoute les solutions de $y' = 2y$.`),
    q("ed-1-03", 1, r`Quelle est l'équation caractéristique de $y'' - 5y' + 6y = 0$ ?`, r`$r^2 - 5r + 6 = 0$`, [[r`$r^2 + 5r + 6 = 0$`, "ED-CARACTERISTIQUE"], [r`$r^2 - 5r = 6$`, "ED-CARACTERISTIQUE"], [r`$-5r + 6 = 0$`, "ED-CARACTERISTIQUE"]],
      r`On remplace $y''$ par $r^2$, $y'$ par $r$ et $y$ par $1$, en gardant les signes.`),
    q("ed-1-04", 1, r`L'équation caractéristique a une racine double $r_0 = 2$. Quelles sont les solutions ?`, r`$(Ax + B)e^{2x}$`, [[r`$Ae^{2x}$`, "ED-RACINE-DOUBLE"], [r`$Ae^{2x} + Be^{-2x}$`, "ED-RACINE-DOUBLE"], [r`$A\cos 2x + B\sin 2x$`, "ED-COMPLEXES"]],
      r`Racine double : $(Ax + B)e^{r_0x}$. $Ae^{2x}$ seul ne laisse qu'une constante, alors qu'il en faut deux pour une équation du second ordre.`),
    q("ed-1-05", 1, r`Quelles sont les solutions de $y'' + 4y = 0$ ?`, r`$A\cos 2x + B\sin 2x$`, [[r`$Ae^{2x} + Be^{-2x}$`, "ED-COMPLEXES"], [r`$A\cos 4x + B\sin 4x$`, "ED-COMPLEXES"], [r`$(Ax + B)e^{2x}$`, "ED-RACINE-DOUBLE"]],
      r`$r^2 + 4 = 0$ donne $r = \pm 2i$, donc $\omega = 2$ (et non $4$) : $A\cos 2x + B\sin 2x$.`),

    // ─── Niveau 2 : méthode ─────────────────────────────────────────────
    q("ed-2-01", 2, r`Quelles sont les solutions de $y'' - 3y' + 2y = 0$ ?`, r`$Ae^{x} + Be^{2x}$`, [[r`$Ae^{-x} + Be^{-2x}$`, "ED-CARACTERISTIQUE"], [r`$(Ax + B)e^{x}$`, "ED-RACINE-DOUBLE"], [r`$Ae^{x} + Be^{-2x}$`, "ED-CALCUL"]],
      r`$r^2 - 3r + 2 = (r - 1)(r - 2) = 0$ : racines $1$ et $2$.`),
    q("ed-2-02", 2, r`Quelles sont les solutions de $y'' + 2y' + 5y = 0$ ?`, r`$e^{-x}(A\cos 2x + B\sin 2x)$`, [[r`$e^{x}(A\cos 2x + B\sin 2x)$`, "ED-COMPLEXES"], [r`$e^{-x}(A\cos 4x + B\sin 4x)$`, "ED-COMPLEXES"], [r`$Ae^{-x} + Be^{2x}$`, "ED-CALCUL"]],
      r`$\Delta = 4 - 20 = -16$, racines $-1 \pm 2i$ : partie réelle $-1$ dans l'exponentielle, partie imaginaire $2$ dans le cosinus et le sinus.`),
    q("ed-2-03", 2, r`$y = Ce^{-2x}$ et la courbe passe par $(0\,;5)$. Combien vaut $C$ ?`, r`$5$`, [[r`$5e^{2}$`, "ED-CONDITIONS"], [r`$-\dfrac52$`, "ED-CONDITIONS"], [r`$\dfrac{5}{e^{-2}}$`, "ED-CALCUL"]],
      r`$y(0) = Ce^{0} = C = 5$.`),
    q("ed-2-04", 2, r`$y = Ae^{x} + Be^{3x}$ avec $y(0) = 0$ et $y'(0) = 2$. Que valent $A$ et $B$ ?`, r`$A = -1$, $B = 1$`, [[r`$A = 1$, $B = -1$`, "ED-SIGNE-A"], [r`$A = 0$, $B = 2$`, "ED-CONDITIONS"], [r`$A = -2$, $B = 2$`, "ED-DERIVEE"]],
      r`$A + B = 0$ et $A + 3B = 2$ (la dérivée de $e^{3x}$ est $3e^{3x}$) : $2B = 2$, $B = 1$, $A = -1$.`),
    q("ed-2-05", 2, r`Pour montrer que $f(x) = xe^{x}$ est solution de $y'' - 2y' + y = 0$, que faut-il faire ?`, r`Calculer $f'$ et $f''$, puis vérifier que $f'' - 2f' + f = 0$ pour tout $x$`, [[r`Vérifier que $f(0) = 0$`, "ED-VERIFIER"], [r`Résoudre $r^2 - 2r + 1 = 0$ et conclure`, "ED-VERIFIER"], [r`Vérifier l'égalité pour $x = 0$ et $x = 1$`, "ED-VERIFIER"]],
      r`Une vérification se fait pour tout $x$. Ici $f' = (x + 1)e^x$, $f'' = (x + 2)e^x$, et $(x + 2) - 2(x + 1) + x = 0$.`),

    // ─── Niveau 3 : exemple corrigé ─────────────────────────────────────
    q("ed-3-01", 3, r`Un élève résout $y' + 0{,}4y = 0$ et écrit $y = Ae^{0{,}4t}$. Quelle est la bonne solution générale ?`, r`$y = Ae^{-0{,}4t}$`, [[r`$y = Ae^{0{,}4t}$`, "ED-SIGNE-A"], [r`$y = -0{,}4Ae^{t}$`, "ED-METHODE"], [r`$y = Ae^{-0{,}4t} + 0{,}4$`, "ED-PARTICULIERE"]],
      r`On écrit d'abord $y' = -0{,}4y$ : $a = -0{,}4$.`),
    q("ed-3-02", 3, r`$Q(t) = 2e^{-0{,}4t}$. On résout $Q(t) \le 0{,}1$. Quelle est la bonne conclusion ?`, r`$t \ge 2{,}5\ln 20$`, [[r`$t \le 2{,}5\ln 20$`, "ED-INEQUATION"], [r`$t \ge -2{,}5\ln 20$`, "ED-LN"], [r`$t \ge 0{,}4\ln 20$`, "ED-CALCUL"]],
      r`$e^{-0{,}4t} \le 0{,}05 \iff -0{,}4t \le \ln 0{,}05 = -\ln 20 \iff t \ge \dfrac{\ln 20}{0{,}4}$ : diviser par $-0{,}4$ change le sens.`),
    q("ed-3-03", 3, r`Un élève écrit : « $r^2 + 2r + 1 = 0$ a pour racine $-1$, donc $y = Ae^{-x}$. » Quelle est la solution générale ?`, r`$(Ax + B)e^{-x}$`, [[r`$Ae^{-x}$`, "ED-RACINE-DOUBLE"], [r`$Ae^{-x} + Be^{x}$`, "ED-CARACTERISTIQUE"], [r`$(Ax + B)e^{x}$`, "ED-SIGNE-A"]],
      r`$-1$ est racine double : il manque le facteur $x$.`),
    q("ed-3-04", 3, r`$y = (Ax + B)e^{2x}$. Quelle est l'expression de $y'$ ?`, r`$(2Ax + A + 2B)e^{2x}$`, [[r`$Ae^{2x}$`, "ED-DERIVEE"], [r`$2(Ax + B)e^{2x}$`, "ED-DERIVEE"], [r`$(2Ax + 2B + 2A)e^{2x}$`, "ED-CALCUL"]],
      r`Produit : $Ae^{2x} + (Ax + B) \times 2e^{2x} = (2Ax + A + 2B)e^{2x}$.`),
    q("ed-3-05", 3, r`$f(x) = (3 - x)e^x$. Combien vaut $f'(x) - f(x)$ ?`, r`$-e^x$`, [[r`$0$`, "ED-DERIVEE"], [r`$e^x$`, "ED-SIGNE-A"], [r`$-2e^x$`, "ED-CALCUL"]],
      r`$f'(x) = -e^x + (3 - x)e^x = (2 - x)e^x$, donc $f'(x) - f(x) = (2 - x - 3 + x)e^x = -e^x$.`),

    // ─── Niveau 4 : bac D ───────────────────────────────────────────────
    q("ed-4-01", 4, r`$Q$ vérifie $y' + 0{,}4y = 0$ et $Q(0) = 2$. Quelle est la concentration au bout de $5$ heures ?`, r`$2e^{-2} \approx 0{,}27$`, [[r`$2e^{2} \approx 14{,}8$`, "ED-SIGNE-A"], [r`$e^{-2} \approx 0{,}14$`, "ED-CONDITIONS"], [r`$2e^{-0{,}4} \approx 1{,}34$`, "ED-CALCUL"]],
      r`$Q(t) = 2e^{-0{,}4t}$ et $-0{,}4 \times 5 = -2$.`, "bac-d-2024-sn-math-ex2, question 3"),
    q("ed-4-02", 4, r`Avec $Q(t) = 2e^{-0{,}4t}$, au bout de combien d'heures a-t-on $Q(t) \le 0{,}1$ ?`, r`$t \ge 2{,}5\ln 20 \approx 7{,}49$`, [[r`$t \ge 2{,}5\ln 2 \approx 1{,}73$`, "ED-LN"], [r`$t \le 2{,}5\ln 20$`, "ED-INEQUATION"], [r`$t \ge 0{,}4\ln 20 \approx 1{,}2$`, "ED-CALCUL"]],
      r`$e^{-0{,}4t} \le 0{,}05$, $-0{,}4t \le -\ln 20$, $t \ge \frac{\ln 20}{0{,}4}$.`, "bac-d-2024-sn-math-ex2, question 4"),
    q("ed-4-03", 4, r`Quelle est la solution générale de $y'' + 2y' + y = 0$ ?`, r`$(Ax + B)e^{-x}$`, [[r`$Ae^{-x}$`, "ED-RACINE-DOUBLE"], [r`$(Ax + B)e^{x}$`, "ED-CARACTERISTIQUE"], [r`$A\cos x + B\sin x$`, "ED-COMPLEXES"]],
      r`$(r + 1)^2 = 0$ : racine double $-1$.`, "bac-d-2022-sn-math-ex4, question I.1"),
    q("ed-4-04", 4, r`La solution $h$ de $y'' + 2y' + y = 0$ vérifie $h(0) = -1$ et $h(-1) = 0$. Que vaut $h(x)$ ?`, r`$-(x + 1)e^{-x}$`, [[r`$(x - 1)e^{-x}$`, "ED-CONDITIONS"], [r`$-e^{-x}$`, "ED-RACINE-DOUBLE"], [r`$(x + 1)e^{-x}$`, "ED-CALCUL"]],
      r`$h(0) = B = -1$ et $h(-1) = (-A + B)e = 0$, donc $A = B = -1$.`, "bac-d-2022-sn-math-ex4, question I.2"),
    q("ed-4-05", 4, r`La solution $h$ de $y'' - 4y' + 4y = 0$ vérifie $h(0) = -1$ et $h'(0) = -1$. Que vaut $h(x)$ ?`, r`$(x - 1)e^{2x}$`, [[r`$-e^{2x}$`, "ED-DERIVEE"], [r`$(x - 1)e^{-2x}$`, "ED-CARACTERISTIQUE"], [r`$(-x - 1)e^{2x}$`, "ED-CALCUL"]],
      r`$h = (Ax + B)e^{2x}$, $h(0) = B = -1$, $h'(0) = A + 2B = -1$ donc $A = 1$. Oublier le facteur $2$ de la dérivée de $e^{2x}$ donne $A + B = -1$, soit $A = 0$.`, "bac-d-2019-sn-math-ex3, question A.2"),

    // ─── Niveau 5 : bac C ───────────────────────────────────────────────
    q("ed-5-01", 5, r`Quelle est la solution générale de $y'' - 6y' + 8y = 0$ ?`, r`$ae^{2x} + be^{4x}$`, [[r`$ae^{-2x} + be^{-4x}$`, "ED-CARACTERISTIQUE"], [r`$(ax + b)e^{3x}$`, "ED-RACINE-DOUBLE"], [r`$ae^{2x} + be^{-4x}$`, "ED-CALCUL"]],
      r`$r^2 - 6r + 8 = (r - 2)(r - 4)$.`, "bac-c-2018-sn-math-ex4, question 1.a"),
    q("ed-5-02", 5, r`La solution $y_0$ de $y'' - 6y' + 8y = 0$ passe par $A(0\,;-1)$ avec une tangente horizontale en $A$. Que vaut $y_0(x)$ ?`, r`$e^{4x} - 2e^{2x}$`, [[r`$2e^{4x} - 3e^{2x}$`, "ED-CONDITIONS"], [r`$-e^{2x}$`, "ED-CONDITIONS"], [r`$2e^{2x} - e^{4x}$`, "ED-SIGNE-A"]],
      r`$a + b = -1$ et $2a + 4b = 0$ : $b = 1$, $a = -2$. « Tangente horizontale » se traduit par $y'(0) = 0$.`, "bac-c-2018-sn-math-ex4, question 1.b"),
    q("ed-5-03", 5, r`$f(x) = xe^x$ est solution de laquelle de ces équations ?`, r`$y'' - 2y' + y = 0$`, [[r`$y'' + 2y' + y = 0$`, "ED-CARACTERISTIQUE"], [r`$y' - y = 0$`, "ED-VERIFIER"], [r`$y'' - y = 0$`, "ED-VERIFIER"]],
      r`$f' = (x + 1)e^x$, $f'' = (x + 2)e^x$ et $(x + 2) - 2(x + 1) + x = 0$. En effet $1$ est racine double de $r^2 - 2r + 1$.`, "bac-c-2014-sn-math-ex2, question 1.c"),
    q("ed-5-04", 5, r`$f(x) = (3 - x)e^x$ est solution de $y' - y = -e^x$. Combien vaut l'aire $\displaystyle\int_0^3 (3 - x)e^x\,dx$ ?`, r`$e^3 - 4$`, [[r`$e^3 - 3$`, "ED-PRIMITIVE"], [r`$4 - e^3$`, "ED-SIGNE-A"], [r`$e^3$`, "ED-CALCUL"]],
      r`Une primitive est $(4 - x)e^x$ (on vérifie en dérivant) : $[(4 - x)e^x]_0^3 = e^3 - 4$.`, "bac-c-2013-sn-math-ex3, question 1.d"),
    q("ed-5-05", 5, r`$g$ est la restriction de $f(x) = e^{4x} - 2e^{2x}$ à $]-\infty\,;0]$, bijective sur $[-1\,;0[$. Que vaut $g^{-1}(x)$ ?`, r`$\dfrac12\ln\left(1 - \sqrt{1 + x}\right)$`, [[r`$\dfrac12\ln\left(1 + \sqrt{1 + x}\right)$`, "ED-SIGNE-A"], [r`$\ln\left(1 - \sqrt{1 + x}\right)$`, "ED-LN"], [r`$\dfrac14\ln(x + 2)$`, "ED-CALCUL"]],
      r`Avec $X = e^{2x} \in ]0\,;1]$ : $X^2 - 2X - y = 0$, $X = 1 \pm \sqrt{1 + y}$ et seul $1 - \sqrt{1 + y} \le 1$ convient. Puis $x = \frac12\ln X$.`, "bac-c-2018-sn-math-ex4, question 3.e"),
  ],
  exercices,
};
