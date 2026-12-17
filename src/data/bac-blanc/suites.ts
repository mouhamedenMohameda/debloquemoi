/**
 * Banque « bac blanc quotidien » : Suites numériques (bac C et D).
 *
 * Banque DE DÉPART (voir complexes.ts) : le premier choix de chaque QCM est le
 * bon, l'ordre est mélangé à l'affichage ; chaque mauvais choix nomme l'erreur
 * qu'il piège. Niveau 4 : annales de bac D ; niveau 5 : annales de bac C.
 * Réponses recalculées par scripts/qcm_checks/suites.py.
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
    id: "suites-ecrit-01",
    titre: "Suite définie par récurrence et suite auxiliaire",
    difficulte: 1,
    enonce: r`On considère la suite $(u_n)$ définie par $u_0 = 6$ et $u_{n+1} = \dfrac12 u_n + 1$ pour tout $n \in \mathbb{N}$.

**1.** Calculer $u_1$ et $u_2$.

**2.** On pose $v_n = u_n - 2$. Montrer que $(v_n)$ est géométrique ; préciser sa raison et son premier terme.

**3.** Exprimer $v_n$, puis $u_n$, en fonction de $n$. En déduire la limite de $(u_n)$.

**4.** Calculer $S_n = v_0 + v_1 + \dots + v_n$ puis $T_n = u_0 + u_1 + \dots + u_n$ en fonction de $n$.`,
    corrige: r`**1.** $u_1 = 3 + 1 = 4$, $u_2 = 2 + 1 = 3$.

**2.** $v_{n+1} = u_{n+1} - 2 = \frac12 u_n - 1 = \frac12(u_n - 2) = \frac12 v_n$ : géométrique de raison $\frac12$, de premier terme $v_0 = 4$.

**3.** $v_n = 4\left(\frac12\right)^n$ et $u_n = 2 + 4\left(\frac12\right)^n$. Comme $0 < \frac12 < 1$, $\left(\frac12\right)^n \to 0$ et $u_n \to 2$.

**4.** $S_n = 4 \times \dfrac{1 - \left(\frac12\right)^{n+1}}{1 - \frac12} = 8\left(1 - \left(\frac12\right)^{n+1}\right)$ ; $T_n = S_n + 2(n + 1)$.`,
    bareme: [
      { question: "1", critere: "u₁ = 4 et u₂ = 3", points: 0.5 },
      { question: "2", critere: "v_{n+1} = ½ v_n démontré, raison et premier terme", points: 1 },
      { question: "3", critere: "v_n, puis u_n = 2 + 4(½)ⁿ, limite 2 justifiée", points: 1.5 },
      { question: "4", critere: "Somme géométrique avec n + 1 termes, puis T_n", points: 1 },
    ],
    relu: false,
  },
  {
    id: "suites-ecrit-02",
    titre: "Suite géométrique, logarithme et somme télescopique",
    source: "bac-d-2024-sc-math-ex1",
    difficulte: 2,
    enonce: r`Pour tout $n \in \mathbb{N}$ : $U_n = \left(\dfrac23\right)^n$, $V_n = \ln(U_n)$ et $W_n = U_{n+1} - U_n$.

**1.** Justifier que $(U_n)$ est positive et décroissante, et donner sa limite.

**2.** Montrer que $(V_n)$ est arithmétique ; préciser sa raison. Calculer $V_0 + V_1 + \dots + V_n$.

**3.** Montrer que $W_n = -\dfrac13 U_n$.

**4.** Calculer $W_0 + W_1 + \dots + W_n$ de deux façons et vérifier que les résultats concordent.`,
    corrige: r`**1.** Géométrique de premier terme $1$ et de raison $\frac23 \in ]0;1[$ : termes strictement positifs, suite décroissante, de limite $0$.

**2.** $V_n = n\ln\frac23$, donc $V_{n+1} - V_n = \ln\frac23$ : arithmétique de raison $\ln\frac23$. Somme : $\ln\frac23 \times \dfrac{n(n + 1)}{2}$ ($n + 1$ termes, de $V_0 = 0$ à $V_n$).

**3.** $W_n = \frac23 U_n - U_n = -\frac13 U_n$.

**4.** Somme télescopique : $W_0 + \dots + W_n = U_{n+1} - U_0 = \left(\frac23\right)^{n+1} - 1$. Avec la question 3 : $-\frac13 \times \dfrac{1 - \left(\frac23\right)^{n+1}}{1 - \frac23} = \left(\frac23\right)^{n+1} - 1$.`,
    bareme: [
      { question: "1", critere: "Positivité, décroissance et limite 0 justifiées par la raison", points: 1 },
      { question: "2", critere: "Raison ln(2/3) et somme avec n + 1 termes", points: 1.5 },
      { question: "3", critere: "W_n = −⅓ U_n", points: 0.5 },
      { question: "4", critere: "Somme télescopique et vérification par la somme géométrique", points: 1 },
    ],
    relu: false,
  },
  {
    id: "suites-ecrit-03",
    titre: "Intégrales I_n, relation de récurrence et somme des 1/k!",
    source: "bac-c-2015-sc-math-ex4",
    difficulte: 3,
    enonce: r`Pour $n \in \mathbb{N}^*$, on pose $I_n = \displaystyle\int_{-1}^{0} (1 + t)^n e^{-t}\,dt$.

**1.** Calculer $I_1$.

**2.** À l'aide d'une intégration par parties, montrer que $I_{n+1} = (n + 1)I_n - 1$.

**3. a)** Montrer que $(I_n)$ est positive et décroissante.

**b)** En déduire que $\dfrac{1}{n + 1} \le I_n \le \dfrac1n$, puis la limite de $(I_n)$.

**4.** On pose $U_n = \dfrac{I_n}{n!}$. Montrer que $U_{n+1} = U_n - \dfrac{1}{(n + 1)!}$, puis que $U_n = e - \displaystyle\sum_{k=0}^{n} \frac{1}{k!}$. En déduire $\lim\limits_{n \to +\infty} \displaystyle\sum_{k=0}^{n} \frac{1}{k!}$.`,
    corrige: r`**1.** Par parties : $I_1 = \big[-(1 + t)e^{-t}\big]_{-1}^{0} + \displaystyle\int_{-1}^0 e^{-t}\,dt = -1 + (e - 1) = e - 2$.

**2.** $u = (1 + t)^{n+1}$, $v' = e^{-t}$ : $I_{n+1} = \big[-(1 + t)^{n+1}e^{-t}\big]_{-1}^{0} + (n + 1)\displaystyle\int_{-1}^0 (1 + t)^n e^{-t}\,dt = -1 + (n + 1)I_n$.

**3. a)** Sur $[-1;0]$, $0 \le 1 + t \le 1$ : l'intégrande est positive et $(1 + t)^{n+1} \le (1 + t)^n$, donc $I_n \ge 0$ et $I_{n+1} \le I_n$.

**b)** $I_{n+1} \ge 0$ donne $(n + 1)I_n \ge 1$ ; $I_{n+1} \le I_n$ donne $nI_n \le 1$. Par encadrement, $I_n \to 0$.

**4.** $U_{n+1} = \dfrac{(n + 1)I_n - 1}{(n + 1)!} = U_n - \dfrac{1}{(n + 1)!}$. Par récurrence, avec $U_1 = e - 2 = e - \left(\frac{1}{0!} + \frac{1}{1!}\right)$. Comme $0 \le U_n \le \frac1n$, $U_n \to 0$ et $\displaystyle\sum_{k=0}^{n} \frac{1}{k!} \to e$.`,
    bareme: [
      { question: "1", critere: "I₁ = e − 2", points: 0.5 },
      { question: "2", critere: "Intégration par parties complète", points: 1 },
      { question: "3.a", critere: "Positivité et décroissance justifiées sur [−1 ; 0]", points: 1 },
      { question: "3.b", critere: "Encadrement tiré de la relation et limite 0", points: 1 },
      { question: "4", critere: "Relation sur U_n, récurrence et limite e", points: 1.5 },
    ],
    relu: false,
  },
];

export const SUITES: ChapitreBanque = {
  id: "suites",
  nom: "Suites numériques",
  matiere: "maths",
  series: "C et D",
  filieres: ["C", "D"],
  niveaux: {
    1: { titre: "Cours", description: "Suites arithmétiques et géométriques, sommes, limites, convergence." },
    2: { titre: "Méthode", description: "Montrer la nature d'une suite, récurrence, point fixe, encadrement." },
    3: { titre: "Exemple corrigé", description: "Trouver l'étape fausse ou compléter une correction." },
    4: { titre: "Type bac D", description: "Vraies questions d'annales de bac D découpées en QCM." },
    5: { titre: "Type bac C", description: "Suites d'intégrales et relations de récurrence des annales de bac C." },
  },
  erreurs: [
    { id: "U-INDICE", nom: "Décalage d'indice", conseil: r`Partir de $u_0$ : $u_n = u_0 + nr$ ou $u_0q^n$ ; de $u_0$ à $u_n$ il y a $n + 1$ termes.` },
    { id: "U-NATURE", nom: "Confondre arithmétique et géométrique", conseil: r`Arithmétique : on AJOUTE $r$ ($u_{n+1} - u_n$ constant). Géométrique : on MULTIPLIE par $q$ ($u_{n+1}/u_n$ constant).` },
    { id: "U-SOMME", nom: "Formule de somme mal appliquée", conseil: r`Arithmétique : nombre de termes $\times \dfrac{\text{premier} + \text{dernier}}{2}$. Géométrique : premier $\times \dfrac{1 - q^{\text{nombre de termes}}}{1 - q}$.` },
    { id: "U-LIMITE-GEO", nom: "Limite de qⁿ fausse", conseil: r`$q^n \to 0$ si $-1 < q < 1$, $q^n \to +\infty$ si $q > 1$.` },
    { id: "U-CONVERGENCE", nom: "Théorème de convergence mal cité", conseil: "Croissante et majorée ⟹ convergente ; la limite est inférieure ou égale au majorant, pas forcément égale." },
    { id: "U-METHODE", nom: "Méthode qui ne démontre rien", conseil: "Calculer quelques termes donne une idée, pas une preuve : il faut un calcul valable pour tout n." },
    { id: "U-RECURRENCE", nom: "Récurrence mal rédigée", conseil: "Initialisation au premier rang, puis hérédité : on SUPPOSE la propriété vraie pour UN n et on la montre au rang n + 1." },
    { id: "U-POINT-FIXE", nom: "Équation de la limite fausse", conseil: "Si u_{n+1} = f(u_n), u converge vers ℓ et f est continue en ℓ, alors f(ℓ) = ℓ." },
    { id: "U-RETOUR", nom: "Oubli du retour à la suite de départ", conseil: r`Après avoir trouvé $v_n$, revenir à $u_n$ : si $v_n = u_n - 2$, alors $u_n = v_n + 2$.` },
    { id: "U-RELATION", nom: "Relation de récurrence mal utilisée", conseil: r`Remplacer $n$ par la bonne valeur partout : avec $I_{n+1} = (n + 1)I_n - 1$, $I_2 = 2I_1 - 1$.` },
    { id: "U-BORNES", nom: "Borne de l'intégrale oubliée", conseil: "Toujours calculer F(b) − F(a), même quand F(a) semble nul." },
    { id: "U-LN", nom: "Règle du logarithme fausse", conseil: r`$\ln(a^n) = n\ln a$ et $\ln\frac ab = \ln a - \ln b$.` },
    { id: "U-SIGNE", nom: "Erreur de signe", conseil: "Refaire le calcul en écrivant chaque signe moins." },
    { id: "U-FI", nom: "Forme indéterminée mal levée", conseil: r`Pour $\frac{a^n + b^n}{c^n + d^n}$, factoriser par la plus grande puissance en haut et en bas.` },
    { id: "U-CALCUL", nom: "Erreur de calcul", conseil: "Refaire le calcul ligne par ligne." },
  ],
  qcm: [
    // ─── Niveau 1 : cours ────────────────────────────────────────────────
    q("suites-1-01", 1, r`$(u_n)$ est arithmétique de premier terme $u_0 = 3$ et de raison $-2$. Combien vaut $u_{10}$ ?`, r`$-17$`, [[r`$-15$`, "U-INDICE"], [r`$3072$`, "U-NATURE"], [r`$-23$`, "U-CALCUL"]],
      r`$u_n = u_0 + nr$, donc $u_{10} = 3 + 10 \times (-2) = -17$. $3 \times (-2)^{10}$ serait une suite géométrique.`),
    q("suites-1-02", 1, r`$(u_n)$ est géométrique de premier terme $u_0 = 5$ et de raison $\frac12$. Quelle est l'expression de $u_n$ ?`, r`$u_n = 5\left(\dfrac12\right)^n$`, [[r`$u_n = 5 + \dfrac n2$`, "U-NATURE"], [r`$u_n = 5\left(\dfrac12\right)^{n-1}$`, "U-INDICE"], [r`$u_n = \left(\dfrac52\right)^n$`, "U-CALCUL"]],
      r`Une suite géométrique se multiplie par $q$ à chaque rang : $u_n = u_0q^n$. La puissance $n - 1$ ne vaut que si le premier terme est $u_1$.`),
    q("suites-1-03", 1, r`Combien vaut $1 + 2 + 3 + \dots + 100$ ?`, r`$5050$`, [[r`$10100$`, "U-SOMME"], [r`$4950$`, "U-INDICE"], [r`$5000$`, "U-CALCUL"]],
      r`$100$ termes, premier $1$, dernier $100$ : $100 \times \dfrac{1 + 100}{2} = 5050$. Sans diviser par $2$, on compte chaque terme deux fois.`),
    q("suites-1-04", 1, r`Quelle est la limite de $\left(\dfrac23\right)^n$ quand $n \to +\infty$ ?`, r`$0$`, [[r`$+\infty$`, "U-LIMITE-GEO"], [r`$\dfrac23$`, "U-LIMITE-GEO"], [r`$1$`, "U-LIMITE-GEO"]],
      r`$0 < \frac23 < 1$, donc $\left(\frac23\right)^n \to 0$ : chaque multiplication par $\frac23$ rapproche de $0$.`),
    q("suites-1-05", 1, r`Une suite $(u_n)$ est croissante et majorée par $5$. Que peut-on affirmer ?`, r`Elle converge vers une limite $\ell \le 5$`, [[r`Elle converge vers $5$`, "U-CONVERGENCE"], [r`Elle tend vers $+\infty$`, "U-CONVERGENCE"], [r`On ne peut rien dire sans calculer ses termes`, "U-METHODE"]],
      r`Théorème du cours : croissante et majorée ⟹ convergente. La limite ne dépasse pas le majorant, mais rien n'oblige qu'elle lui soit égale ($1 - \frac{1}{n + 1}$ est majorée par $5$ et tend vers $1$).`),

    // ─── Niveau 2 : méthode ─────────────────────────────────────────────
    q("suites-2-01", 2, r`Pour montrer que $(v_n)$ est géométrique, que faut-il établir ?`, r`Que $v_{n+1} = q\,v_n$ pour tout $n$, avec $q$ ne dépendant pas de $n$`, [[r`Que $v_{n+1} - v_n$ ne dépend pas de $n$`, "U-NATURE"], [r`Que $\dfrac{v_1}{v_0} = \dfrac{v_2}{v_1}$`, "U-METHODE"], [r`Que $(v_n)$ converge`, "U-METHODE"]],
      r`La définition doit être vérifiée pour TOUT $n$. Deux quotients égaux sur les premiers termes ne prouvent rien ; la différence constante caractérise une suite arithmétique.`),
    q("suites-2-02", 2, r`$(u_n)$ est géométrique de raison $q \neq 1$. Combien vaut $u_0 + u_1 + \dots + u_n$ ?`, r`$u_0 \times \dfrac{1 - q^{n+1}}{1 - q}$`, [[r`$u_0 \times \dfrac{1 - q^n}{1 - q}$`, "U-INDICE"], [r`$(n + 1) \times \dfrac{u_0 + u_n}{2}$`, "U-NATURE"], [r`$u_0 \times q^{n+1}$`, "U-SOMME"]],
      r`Il y a $n + 1$ termes de $u_0$ à $u_n$, d'où l'exposant $n + 1$. La formule avec $\frac{\text{premier} + \text{dernier}}{2}$ est celle des suites arithmétiques.`),
    q("suites-2-03", 2, r`On veut montrer par récurrence que $0 < u_n < 2$ pour tout $n$. Que fait-on à l'hérédité ?`, r`On suppose $0 < u_n < 2$ pour un entier $n$ et on montre $0 < u_{n+1} < 2$`, [[r`On suppose $0 < u_n < 2$ pour tout $n$ et on conclut`, "U-RECURRENCE"], [r`On vérifie que $0 < u_0 < 2$, $0 < u_1 < 2$ et $0 < u_2 < 2$`, "U-RECURRENCE"], [r`On montre que $u_{n+1} > u_n$`, "U-METHODE"]],
      r`Supposer la propriété « pour tout $n$ », c'est supposer ce qu'on veut démontrer. Les premiers termes servent à l'initialisation, pas à l'hérédité.`),
    q("suites-2-04", 2, r`$u_{n+1} = f(u_n)$ avec $f$ continue, et $(u_n)$ converge vers $\ell$. Quelle équation vérifie $\ell$ ?`, r`$f(\ell) = \ell$`, [[r`$f(\ell) = 0$`, "U-POINT-FIXE"], [r`$\ell = f(u_0)$`, "U-POINT-FIXE"], [r`$f'(\ell) = 0$`, "U-POINT-FIXE"]],
      r`On passe à la limite des deux côtés de $u_{n+1} = f(u_n)$ : $u_{n+1} \to \ell$ et, par continuité, $f(u_n) \to f(\ell)$.`),
    q("suites-2-05", 2, r`Pour tout $n \ge 1$, $\dfrac{1}{n + 1} \le I_n \le \dfrac1n$. Que peut-on en conclure ?`, r`$(I_n)$ converge vers $0$ (théorème des gendarmes)`, [[r`$(I_n)$ converge vers $1$`, "U-CALCUL"], [r`$(I_n)$ est décroissante`, "U-METHODE"], [r`On ne peut pas conclure sans calculer $I_n$`, "U-METHODE"]],
      r`Les deux bornes tendent vers $0$, donc $I_n$ aussi. L'encadrement ne dit rien du sens de variation : les deux bornes décroissent, mais $I_n$ pourrait osciller entre elles.`),

    // ─── Niveau 3 : exemple corrigé ─────────────────────────────────────
    q("suites-3-01", 3, r`$u_0 = 6$, $u_{n+1} = \frac12 u_n + 1$ et $v_n = u_n - 2$ est géométrique de raison $\frac12$. Quelle est l'expression de $u_n$ ?`, r`$u_n = 2 + 4\left(\dfrac12\right)^n$`, [[r`$u_n = 4\left(\dfrac12\right)^n$`, "U-RETOUR"], [r`$u_n = 2 + 6\left(\dfrac12\right)^n$`, "U-CALCUL"], [r`$u_n = 6\left(\dfrac12\right)^n$`, "U-NATURE"]],
      r`$v_0 = u_0 - 2 = 4$, donc $v_n = 4\left(\frac12\right)^n$, et on revient à $u_n = v_n + 2$.`),
    q("suites-3-02", 3, r`$u_n = n^2 - 10n$. Un élève écrit : « $u_1 < u_0$, donc la suite est décroissante. » Quelle est la bonne valeur de $u_{n+1} - u_n$ ?`, r`$2n - 9$`, [[r`$2n - 10$`, "U-CALCUL"], [r`$-9$`, "U-METHODE"], [r`$2n + 1$`, "U-CALCUL"]],
      r`$(n + 1)^2 - 10(n + 1) - n^2 + 10n = 2n + 1 - 10 = 2n - 9$ : négatif pour $n \le 4$, positif ensuite. La suite n'est pas décroissante : comparer deux termes ne suffit pas.`),
    q("suites-3-03", 3, r`Quelle est la limite de $u_n = \dfrac{3^n - 2^n}{3^n + 2^n}$ ?`, r`$1$`, [[r`$0$`, "U-LIMITE-GEO"], [r`$-1$`, "U-FI"], [r`$\dfrac15$`, "U-FI"]],
      r`On divise en haut et en bas par $3^n$ : $\dfrac{1 - \left(\frac23\right)^n}{1 + \left(\frac23\right)^n}$, et $\left(\frac23\right)^n \to 0$.`),
    q("suites-3-04", 3, r`$u_0 = 0$ et $u_{n+1} = \sqrt{2 + u_n}$. Pour l'hérédité de « $u_n < 2$ », quel raisonnement est juste ?`, r`Si $u_n < 2$, alors $2 + u_n < 4$, donc $\sqrt{2 + u_n} < 2$`, [[r`$u_1 = \sqrt2 < 2$ et $u_2 = \sqrt{2 + \sqrt2} < 2$, donc c'est vrai pour tout $n$`, "U-RECURRENCE"], [r`Si $u_n < 2$ pour tout $n$, alors $u_{n+1} < 2$`, "U-RECURRENCE"], [r`Si $u_n < 2$, alors $u_{n+1} < u_n$`, "U-METHODE"]],
      r`L'hérédité part de l'hypothèse au rang $n$ et utilise la croissance de la racine carrée sur $[0;+\infty[$.`),
    q("suites-3-05", 3, r`Combien vaut $1 + 3 + 9 + \dots + 3^n$ ?`, r`$\dfrac{3^{n+1} - 1}{2}$`, [[r`$\dfrac{3^n - 1}{2}$`, "U-INDICE"], [r`$3^{n+1} - 1$`, "U-SOMME"], [r`$\dfrac{1 - 3^{n+1}}{2}$`, "U-SIGNE"]],
      r`$n + 1$ termes, raison $3$ : $\dfrac{1 - 3^{n+1}}{1 - 3} = \dfrac{3^{n+1} - 1}{2}$. Le dénominateur $1 - 3 = -2$ change le signe.`),

    // ─── Niveau 4 : bac D ───────────────────────────────────────────────
    q("suites-4-01", 4, r`$U_n = \left(\dfrac23\right)^n$ et $V_n = \ln(U_n)$. Combien vaut $V_2$ ?`, r`$2(\ln 2 - \ln 3)$`, [[r`$\ln\dfrac32$`, "U-LN"], [r`$\dfrac32\ln 2$`, "U-LN"], [r`$\ln\dfrac43$`, "U-CALCUL"]],
      r`$V_2 = \ln\left(\frac23\right)^2 = 2\ln\frac23 = 2(\ln 2 - \ln 3)$.`, "bac-d-2024-sc-math-ex1, question 2"),
    q("suites-4-02", 4, r`$U_n = \left(\dfrac23\right)^n$ et $W_n = U_{n+1} - U_n$. Pour tout $n$, $W_n$ vaut :`, r`$-\dfrac13 U_n$`, [[r`$\dfrac13 U_n$`, "U-SIGNE"], [r`$\dfrac32 U_n$`, "U-NATURE"], [r`$-\dfrac23 U_n$`, "U-CALCUL"]],
      r`$U_{n+1} = \frac23 U_n$, donc $W_n = \left(\frac23 - 1\right)U_n = -\frac13 U_n$.`, "bac-d-2024-sc-math-ex1, question 5"),
    q("suites-4-03", 4, r`$V_n = \ln\left(\dfrac23\right)^n$. Combien vaut $V_0 + V_1 + \dots + V_n$ ?`, r`$\ln\left(\dfrac23\right) \times \dfrac{n(n + 1)}{2}$`, [[r`$-\dfrac13\left[\left(\dfrac32\right)^{n+1} - 1\right]$`, "U-NATURE"], [r`$\dfrac32 \times \dfrac{n(n + 1)}{2}$`, "U-LN"], [r`$\ln\left(\dfrac23\right) \times \dfrac{n(n - 1)}{2}$`, "U-INDICE"]],
      r`$V_n = n\ln\frac23$ : arithmétique, $n + 1$ termes de $V_0 = 0$ à $V_n$, somme $(n + 1)\dfrac{0 + n\ln\frac23}{2}$.`, "bac-d-2024-sc-math-ex1, question 6"),
    q("suites-4-04", 4, r`$u_n = e^{\frac n2 + 1}$ et $v_n = \ln\left[(u_n)^2\right] = n + 2$. Combien vaut $v_0 + v_1 + \dots + v_n$ ?`, r`$\dfrac{(n + 1)(n + 4)}{2}$`, [[r`$\dfrac{n(n + 1)}{2}$`, "U-SOMME"], [r`$\dfrac{(n + 1)(n + 2)}{2}$`, "U-SOMME"], [r`$(n + 1)(n + 4)$`, "U-SOMME"]],
      r`$n + 1$ termes, premier $v_0 = 2$, dernier $v_n = n + 2$ : $(n + 1) \times \dfrac{2 + n + 2}{2}$.`, "bac-d-2023-sn-math-ex1, question 5"),
    q("suites-4-05", 4, r`$u_n = e^{\frac n2 + 1}$. Combien vaut $u_{2021} \times u_{2022} \times u_{2023}$ ?`, r`$e^{3036}$`, [[r`$e^{\frac{6069}{2}}$`, "U-CALCUL"], [r`$e^{3033}$`, "U-CALCUL"], [r`$e^{2023}$`, "U-NATURE"]],
      r`On ajoute les exposants : $\dfrac{2021 + 2022 + 2023}{2} + 3 = 3033 + 3 = 3036$. Oublier les trois « $+1$ » donne $e^{3033}$.`, "bac-d-2023-sn-math-ex1, question 6"),

    // ─── Niveau 5 : bac C ───────────────────────────────────────────────
    q("suites-5-01", 5, r`$I_n = \displaystyle\int_{-1}^{0} (1 + t)^n e^{-t}\,dt$ vérifie $I_{n+1} = (n + 1)I_n - 1$ et $I_1 = e - 2$. Combien vaut $I_2$ ?`, r`$2e - 5$`, [[r`$2e - 4$`, "U-RELATION"], [r`$e - 3$`, "U-RELATION"], [r`$2e - 3$`, "U-SIGNE"]],
      r`Avec $n = 1$ : $I_2 = 2I_1 - 1 = 2(e - 2) - 1 = 2e - 5$.`, "bac-c-2015-sc-math-ex4, question 3.a"),
    q("suites-5-02", 5, r`Avec les mêmes $I_n$, on montre que $U_n = \dfrac{I_n}{n!} = e - \displaystyle\sum_{k=0}^{n} \frac{1}{k!}$ et que $0 \le I_n \le \frac1n$. Quelle est la limite de $\displaystyle\sum_{k=0}^{n} \frac{1}{k!}$ ?`, r`$e$`, [[r`$+\infty$`, "U-CONVERGENCE"], [r`$0$`, "U-CALCUL"], [r`$e - 1$`, "U-INDICE"]],
      r`$0 \le U_n \le \frac{1}{n \cdot n!} \to 0$, donc la somme $e - U_n$ tend vers $e$. Une somme de termes positifs peut converger.`, "bac-c-2015-sc-math-ex4, question 4.b"),
    q("suites-5-03", 5, r`$u_n = \displaystyle\int_0^1 \frac{e^{-nx}}{1 + e^{-x}}\,dx$. Combien vaut $u_0$ ?`, r`$\ln\left(\dfrac{1 + e}{2}\right)$`, [[r`$\ln(1 + e)$`, "U-BORNES"], [r`$\ln 2$`, "U-CALCUL"], [r`$1 - \ln 2$`, "U-CALCUL"]],
      r`$\dfrac{1}{1 + e^{-x}} = \dfrac{e^x}{e^x + 1}$, de primitive $\ln(e^x + 1)$ : $u_0 = \ln(e + 1) - \ln 2$.`, "bac-c-2017-sn-math-ex3, question 5.a"),
    q("suites-5-04", 5, r`Avec les mêmes $u_n$, on a $u_0 + u_1 = 1$. Combien vaut $u_1$ ?`, r`$1 - \ln\left(\dfrac{1 + e}{2}\right)$`, [[r`$\ln\left(\dfrac{1 + e}{2}\right) - 1$`, "U-SIGNE"], [r`$1 - \ln(1 + e)$`, "U-BORNES"], [r`$\dfrac12$`, "U-CALCUL"]],
      r`$u_0 + u_1 = \displaystyle\int_0^1 \frac{1 + e^{-x}}{1 + e^{-x}}\,dx = 1$, donc $u_1 = 1 - u_0$.`, "bac-c-2017-sn-math-ex3, question 5.b"),
    q("suites-5-05", 5, r`On a aussi $u_{n+1} + u_n = \dfrac{1 - e^{-n}}{n}$ pour $n \ge 1$. Combien vaut $u_2$ ?`, r`$\ln\left(\dfrac{1 + e}{2}\right) - \dfrac1e$`, [[r`$1 - \dfrac1e$`, "U-RELATION"], [r`$\dfrac1e - \ln\left(\dfrac{1 + e}{2}\right)$`, "U-SIGNE"], [r`$\dfrac{1 - e^{-2}}{2} - u_1$`, "U-RELATION"]],
      r`Avec $n = 1$ : $u_2 = (1 - e^{-1}) - u_1 = 1 - \frac1e - 1 + \ln\frac{1 + e}{2}$. La relation au rang $n = 2$ relie $u_3$ et $u_2$, pas $u_2$ et $u_1$.`, "bac-c-2017-sn-math-ex3, question 5.b"),
  ],
  exercices,
};
