/**
 * Banque « bac blanc quotidien » : Primitives et intégrales (bac C et D).
 *
 * Banque DE DÉPART (voir complexes.ts). Niveau 4 : calculs d'aires et
 * d'intégrales des annales de bac D ; niveau 5 : annales de bac C. Réponses
 * recalculées par scripts/qcm_checks/integration.py.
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
    id: "int-ecrit-01",
    titre: "Décomposition en éléments simples et intégrale",
    source: "bac-d-2007-sn-math-ex2",
    difficulte: 1,
    enonce: r`Soit $f(x) = \dfrac{2}{x(x^2 - 1)}$ sur $]1\,;+\infty[$.

**1.** Déterminer les réels $a$, $b$, $c$ tels que $f(x) = \dfrac{a}{x - 1} + \dfrac bx + \dfrac{c}{x + 1}$.

**2.** En déduire une primitive $F$ de $f$ sur $]1\,;+\infty[$.

**3.** Montrer que $\displaystyle\int_2^3 f(x)\,dx = \ln\frac{32}{27}$.`,
    corrige: r`**1.** En réduisant au même dénominateur : $(a + b + c)x^2 + (a - c)x - b = 2$, d'où $b = -2$, $a = c = 1$.

**2.** $F(x) = \ln(x - 1) - 2\ln x + \ln(x + 1) = \ln\dfrac{x^2 - 1}{x^2}$.

**3.** $F(3) - F(2) = \ln\dfrac89 - \ln\dfrac34 = \ln\left(\dfrac89 \times \dfrac43\right) = \ln\dfrac{32}{27}$.`,
    bareme: [
      { question: "1", critere: "Identification des coefficients : a = c = 1, b = −2", points: 1.5 },
      { question: "2", critere: "Primitive avec ln, valable car x > 1", points: 1 },
      { question: "3", critere: "F(3) − F(2) simplifié", points: 1.5 },
    ],
    relu: false,
  },
  {
    id: "int-ecrit-02",
    titre: "Intégrations par parties et aire sous l'axe",
    source: "bac-d-2023-sc-math-ex5",
    difficulte: 2,
    enonce: r`Soit $f(x) = (\ln x)(\ln x - 1)$ sur $]0\,;+\infty[$, de courbe $(C)$.

**1.** À l'aide d'une intégration par parties, calculer $\displaystyle\int_1^e \ln x\,dx$.

**2.** En déduire, par une deuxième intégration par parties, $J = \displaystyle\int_1^e (\ln x)^2\,dx$.

**3.** Étudier le signe de $f$ sur $[1\,;e]$ et calculer l'aire $\mathcal{A}$ du domaine limité par $(C)$, l'axe des abscisses et les droites $x = 1$ et $x = e$.`,
    corrige: r`**1.** $u = \ln x$, $v' = 1$ : $[x\ln x]_1^e - \displaystyle\int_1^e 1\,dx = e - (e - 1) = 1$.

**2.** $u = (\ln x)^2$, $v' = 1$ : $J = \left[x(\ln x)^2\right]_1^e - 2\displaystyle\int_1^e \ln x\,dx = e - 2$.

**3.** Sur $[1\,;e]$, $0 \le \ln x \le 1$ donc $f(x) \le 0$ : $\mathcal{A} = -\displaystyle\int_1^e f = \int_1^e \ln x\,dx - J = 1 - (e - 2) = 3 - e \approx 0{,}28$ u.a.`,
    bareme: [
      { question: "1", critere: "Choix u, v' et calcul : 1", points: 1 },
      { question: "2", critere: "Deuxième IPP et J = e − 2", points: 1.5 },
      { question: "3", critere: "Signe de f, aire = −∫f = 3 − e", points: 1.5 },
    ],
    relu: false,
  },
  {
    id: "int-ecrit-03",
    titre: "Suite d'intégrales et intégration par parties",
    source: "bac-c-2014-sn-math-ex2",
    difficulte: 3,
    enonce: r`Pour $n \ge 1$, on pose $I_n = (-1)^n\displaystyle\int_0^1 x^ne^x\,dx$.

**1.** Montrer que $I_1 = -1$.

**2.** Montrer que $\dfrac{1}{n + 1} \le |I_n| \le \dfrac{e}{n + 1}$ et en déduire $\lim I_n$.

**3.** À l'aide d'une intégration par parties, montrer que $I_{n+1} = (-1)^{n+1}e + (n + 1)I_n$.

**4.** En déduire $\displaystyle\int_0^1 x^2e^x\,dx$ et $\displaystyle\int_0^1 x^3e^x\,dx$.`,
    corrige: r`**1.** $\displaystyle\int_0^1 xe^x\,dx = [xe^x]_0^1 - \int_0^1 e^x\,dx = e - (e - 1) = 1$, donc $I_1 = -1$.

**2.** Sur $[0\,;1]$, $1 \le e^x \le e$, donc $x^n \le x^ne^x \le ex^n$ et, en intégrant, $\dfrac{1}{n + 1} \le |I_n| \le \dfrac{e}{n + 1}$. Par encadrement, $|I_n| \to 0$, donc $I_n \to 0$.

**3.** $u = x^{n+1}$, $v' = e^x$ : $\displaystyle\int_0^1 x^{n+1}e^x\,dx = e - (n + 1)\int_0^1 x^ne^x\,dx$ ; on multiplie par $(-1)^{n+1}$.

**4.** $I_2 = e + 2I_1 = e - 2$, donc $\displaystyle\int_0^1 x^2e^x\,dx = e - 2$. $I_3 = -e + 3I_2 = 2e - 6$, donc $\displaystyle\int_0^1 x^3e^x\,dx = -I_3 = 6 - 2e$.`,
    bareme: [
      { question: "1", critere: "IPP et I₁ = −1", points: 1 },
      { question: "2", critere: "Encadrement intégré et limite 0", points: 1.5 },
      { question: "3", critere: "Relation de récurrence avec les signes", points: 1.5 },
      { question: "4", critere: "e − 2 et 6 − 2e", points: 1 },
    ],
    relu: false,
  },
];

export const INTEGRATION: ChapitreBanque = {
  id: "integration",
  nom: "Primitives et intégrales",
  matiere: "maths",
  series: "C et D",
  filieres: ["C", "D"],
  niveaux: {
    1: { titre: "Cours", description: "Primitives usuelles, propriétés de l'intégrale, valeur moyenne." },
    2: { titre: "Méthode", description: "Forme u'u, u'/u, u'eᵘ, intégration par parties, aire entre deux courbes." },
    3: { titre: "Exemple corrigé", description: "Trouver l'étape fausse ou compléter une correction." },
    4: { titre: "Type bac D", description: "Calculs d'aires et d'intégrales des annales de bac D." },
    5: { titre: "Type bac C", description: "Calculs d'aires et suites d'intégrales des annales de bac C." },
  },
  erreurs: [
    { id: "I-PRIMITIVE", nom: "Primitive fausse", conseil: "Dériver la primitive trouvée : on doit retomber sur la fonction de départ." },
    { id: "I-FORME", nom: "Forme u'u, u'/u ou u'eᵘ non reconnue", conseil: r`$u'u \to \frac{u^2}{2}$, $\frac{u'}{u} \to \ln|u|$, $u'e^u \to e^u$ : repérer $u$ et sa dérivée.` },
    { id: "I-COEFFICIENT", nom: "Coefficient oublié", conseil: r`Une primitive de $e^{kx}$ est $\frac1k e^{kx}$ ; de $\cos(kx)$ est $\frac1k\sin(kx)$.` },
    { id: "I-BORNES", nom: "Bornes mal appliquées", conseil: "Toujours F(b) − F(a), dans cet ordre, même quand F(a) semble nul." },
    { id: "I-IPP", nom: "Intégration par parties mal menée", conseil: r`$\int_a^b uv' = [uv]_a^b - \int_a^b u'v$ : dériver le facteur qui se simplifie ($x$, $\ln x$).` },
    { id: "I-SIGNE-AIRE", nom: "Signe de la fonction oublié pour l'aire", conseil: r`Une aire est positive : si $f \le 0$ sur $[a\,;b]$, l'aire vaut $-\int_a^b f$.` },
    { id: "I-DEUX-COURBES", nom: "Aire entre deux courbes mal posée", conseil: r`Aire $= \int_a^b (\text{courbe du dessus} - \text{courbe du dessous})$.` },
    { id: "I-MOYENNE", nom: "Valeur moyenne fausse", conseil: r`$\mu = \dfrac{1}{b - a}\displaystyle\int_a^b f$.` },
    { id: "I-LINEARITE", nom: "Propriété de l'intégrale mal utilisée", conseil: r`L'intégrale d'une somme est la somme des intégrales ; celle d'un produit n'est PAS le produit des intégrales.` },
    { id: "I-ENCADREMENT", nom: "Encadrement mal intégré", conseil: r`Si $g \le f \le h$ sur $[a\,;b]$ avec $a \le b$, alors $\int g \le \int f \le \int h$.` },
    { id: "I-LN", nom: "Règle du logarithme fausse", conseil: r`$\ln a - \ln b = \ln\frac ab$ et $\ln a + \ln b = \ln(ab)$.` },
    { id: "I-CALCUL", nom: "Erreur de calcul", conseil: "Refaire le calcul ligne par ligne." },
  ],
  qcm: [
    // ─── Niveau 1 : cours ────────────────────────────────────────────────
    q("int-1-01", 1, r`Quelle est une primitive de $f(x) = e^{3x}$ ?`, r`$\dfrac13 e^{3x}$`, [[r`$3e^{3x}$`, "I-COEFFICIENT"], [r`$e^{3x}$`, "I-COEFFICIENT"], [r`$\dfrac{e^{3x + 1}}{3x + 1}$`, "I-PRIMITIVE"]],
      r`$\left(\frac13 e^{3x}\right)' = e^{3x}$. $3e^{3x}$ est la dérivée, pas une primitive.`),
    q("int-1-02", 1, r`Combien vaut $\displaystyle\int_1^e \frac1x\,dx$ ?`, r`$1$`, [[r`$e - 1$`, "I-PRIMITIVE"], [r`$-1$`, "I-BORNES"], [r`$\dfrac1e - 1$`, "I-PRIMITIVE"]],
      r`$[\ln x]_1^e = \ln e - \ln 1 = 1$.`),
    q("int-1-03", 1, r`Quelle est une primitive de $f(x) = \dfrac{2x}{x^2 + 1}$ ?`, r`$\ln(x^2 + 1)$`, [[r`$\dfrac{x^2}{\frac{x^3}{3} + x}$`, "I-LINEARITE"], [r`$2\ln(x^2 + 1)$`, "I-FORME"], [r`$\dfrac{1}{x^2 + 1}$`, "I-FORME"]],
      r`Forme $\frac{u'}{u}$ avec $u = x^2 + 1$, $u' = 2x$ : primitive $\ln u$ (ici $u > 0$).`),
    q("int-1-04", 1, r`$\displaystyle\int_0^2 f(x)\,dx = 6$. Quelle est la valeur moyenne de $f$ sur $[0\,;2]$ ?`, r`$3$`, [[r`$6$`, "I-MOYENNE"], [r`$12$`, "I-MOYENNE"], [r`$\dfrac13$`, "I-CALCUL"]],
      r`$\mu = \dfrac{1}{2 - 0} \times 6 = 3$.`),
    q("int-1-05", 1, r`Sur $[1\,;3]$, $f(x) \ge 0$ et $\displaystyle\int_1^3 f = 4$. Combien vaut $\displaystyle\int_3^1 f(x)\,dx$ ?`, r`$-4$`, [[r`$4$`, "I-BORNES"], [r`$2$`, "I-MOYENNE"], [r`$0$`, "I-BORNES"]],
      r`Échanger les bornes change le signe de l'intégrale.`),

    // ─── Niveau 2 : méthode ─────────────────────────────────────────────
    q("int-2-01", 2, r`Combien vaut $\displaystyle\int_1^e \frac{\ln x}{x}\,dx$ ?`, r`$\dfrac12$`, [[r`$1$`, "I-FORME"], [r`$\dfrac{e^2}{2}$`, "I-PRIMITIVE"], [r`$\ln\dfrac{e}{2}$`, "I-FORME"]],
      r`Forme $u'u$ avec $u = \ln x$ : $\left[\dfrac{(\ln x)^2}{2}\right]_1^e = \dfrac12$.`),
    q("int-2-02", 2, r`Pour calculer $\displaystyle\int_0^1 xe^{-x}\,dx$ par parties, quel choix est efficace ?`, r`$u = x$ et $v' = e^{-x}$`, [[r`$u = e^{-x}$ et $v' = x$`, "I-IPP"], [r`$u = xe^{-x}$ et $v' = 1$`, "I-IPP"], [r`Pas besoin : $\displaystyle\int xe^{-x} = \int x \times \int e^{-x}$`, "I-LINEARITE"]],
      r`On dérive le facteur $x$ pour qu'il disparaisse. L'autre choix fait monter la puissance de $x$.`),
    q("int-2-03", 2, r`Combien vaut $\displaystyle\int_0^1 xe^{-x}\,dx$ ?`, r`$1 - \dfrac2e$`, [[r`$1 - \dfrac1e$`, "I-IPP"], [r`$-\dfrac1e$`, "I-IPP"], [r`$\dfrac2e - 1$`, "I-BORNES"]],
      r`$[-xe^{-x}]_0^1 + \displaystyle\int_0^1 e^{-x}\,dx = -\frac1e + 1 - \frac1e$.`),
    q("int-2-04", 2, r`Sur $[a\,;b]$, la courbe de $f$ est au-dessus de celle de $g$. Quelle est l'aire entre les deux courbes ?`, r`$\displaystyle\int_a^b (f(x) - g(x))\,dx$`, [[r`$\displaystyle\int_a^b (g(x) - f(x))\,dx$`, "I-DEUX-COURBES"], [r`$\displaystyle\int_a^b f(x)\,dx \times \int_a^b g(x)\,dx$`, "I-LINEARITE"], [r`$\displaystyle\int_a^b (f(x) + g(x))\,dx$`, "I-DEUX-COURBES"]],
      r`Courbe du dessus moins courbe du dessous : l'intégrande est positive.`),
    q("int-2-05", 2, r`Sur $[0\,;1]$, $1 \le e^x \le e$. Quel encadrement en déduit-on pour $\displaystyle\int_0^1 x^ne^x\,dx$ ?`, r`$\dfrac{1}{n + 1} \le \displaystyle\int_0^1 x^ne^x\,dx \le \dfrac{e}{n + 1}$`, [[r`$1 \le \displaystyle\int_0^1 x^ne^x\,dx \le e$`, "I-ENCADREMENT"], [r`$\dfrac1n \le \displaystyle\int_0^1 x^ne^x\,dx \le \dfrac en$`, "I-PRIMITIVE"], [r`$0 \le \displaystyle\int_0^1 x^ne^x\,dx \le \dfrac{1}{n + 1}$`, "I-ENCADREMENT"]],
      r`On multiplie par $x^n \ge 0$ puis on intègre : $\displaystyle\int_0^1 x^n\,dx = \frac{1}{n + 1}$.`),

    // ─── Niveau 3 : exemple corrigé ─────────────────────────────────────
    q("int-3-01", 3, r`Un élève calcule l'aire entre la courbe de $f(x) = (\ln x)(\ln x - 1)$ et l'axe des abscisses sur $[1\,;e]$ et trouve $e - 3$. Quelle est l'aire ?`, r`$3 - e$`, [[r`$e - 3$`, "I-SIGNE-AIRE"], [r`$e - 2$`, "I-LINEARITE"], [r`$1$`, "I-CALCUL"]],
      r`$\displaystyle\int_1^e f = (e - 2) - 1 = e - 3 < 0$ car $f \le 0$ sur $[1\,;e]$ : l'aire est $3 - e$.`),
    q("int-3-02", 3, r`$\displaystyle\int_1^e \ln x\,dx = [x\ln x]_1^e - \int_1^e x \times \frac1x\,dx$. Quel est le résultat ?`, r`$1$`, [[r`$e$`, "I-IPP"], [r`$e - 1$`, "I-IPP"], [r`$0$`, "I-CALCUL"]],
      r`$e - (e - 1) = 1$ : il ne faut pas oublier le terme $\int_1^e 1\,dx = e - 1$.`),
    q("int-3-03", 3, r`Un élève écrit $\displaystyle\int_0^{\pi} \sin x\,dx = [\cos x]_0^{\pi} = -2$. Quelle est la bonne valeur ?`, r`$2$`, [[r`$-2$`, "I-PRIMITIVE"], [r`$0$`, "I-CALCUL"], [r`$1$`, "I-CALCUL"]],
      r`Une primitive de $\sin$ est $-\cos$ : $[-\cos x]_0^{\pi} = 1 + 1 = 2$. Un résultat négatif pour une fonction positive doit alerter.`),
    q("int-3-04", 3, r`Quelle est une primitive de $f(x) = x - 3 - \dfrac{3\ln x}{x}$ sur $]0\,;+\infty[$ ?`, r`$\dfrac{x^2}{2} - 3x - \dfrac32(\ln x)^2$`, [[r`$\dfrac{x^2}{2} - 3x - 3(\ln x)^2$`, "I-FORME"], [r`$\dfrac{x^2}{2} - 3x - \dfrac{3}{x}$`, "I-FORME"], [r`$\dfrac{x^2}{2} - 3x - 3\ln x \times \ln x$`, "I-LINEARITE"]],
      r`$\dfrac{\ln x}{x}$ est de la forme $u'u$, de primitive $\dfrac{(\ln x)^2}{2}$ ; on multiplie par $-3$.`),
    q("int-3-05", 3, r`$F(x) = \ln\dfrac{x^2 - 1}{x^2}$. Un élève écrit $F(3) - F(2) = \ln\dfrac89 - \ln\dfrac34 = \ln\dfrac{2}{3}$. Quelle est la bonne valeur ?`, r`$\ln\dfrac{32}{27}$`, [[r`$\ln\dfrac{2}{3}$`, "I-LN"], [r`$\ln\dfrac{5}{36}$`, "I-LN"], [r`$\ln\dfrac{27}{32}$`, "I-BORNES"]],
      r`$\ln\dfrac89 - \ln\dfrac34 = \ln\left(\dfrac89 \times \dfrac43\right) = \ln\dfrac{32}{27}$. L'élève a multiplié au lieu de diviser.`),

    // ─── Niveau 4 : bac D ───────────────────────────────────────────────
    q("int-4-01", 4, r`$f(x) = 1 + \dfrac1x + \dfrac{\ln x}{x}$ est positive sur $[1\,;e]$. Quelle est l'aire sous sa courbe entre $x = 1$ et $x = e$ ?`, r`$e + \dfrac12$`, [[r`$e - \dfrac12$`, "I-PRIMITIVE"], [r`$e + 1$`, "I-FORME"], [r`$\dfrac32$`, "I-PRIMITIVE"]],
      r`$(e - 1) + 1 + \dfrac12$ : $\int_1^e 1 = e - 1$, $\int_1^e \frac1x = 1$, $\int_1^e \frac{\ln x}{x} = \frac12$.`, "bac-d-2022-sc-math-ex4, question 5.b"),
    q("int-4-02", 4, r`$J = \displaystyle\int_1^e (\ln x)^2\,dx$, sachant que $\displaystyle\int_1^e \ln x\,dx = 1$. Combien vaut $J$ ?`, r`$e - 2$`, [[r`$e - 1$`, "I-IPP"], [r`$1$`, "I-IPP"], [r`$\dfrac13$`, "I-PRIMITIVE"]],
      r`Par parties ($u = (\ln x)^2$, $v' = 1$) : $J = \left[x(\ln x)^2\right]_1^e - 2\displaystyle\int_1^e \ln x\,dx = e - 2$.`, "bac-d-2023-sc-math-ex5, question 4.a"),
    q("int-4-03", 4, r`$f(x) = x + xe^{-x}$ et $\displaystyle\int_0^1 xe^{-x}\,dx = 1 - \dfrac2e$. Quelle est l'aire sous la courbe de $f$ sur $[0\,;1]$ ?`, r`$\dfrac32 - \dfrac2e$`, [[r`$1 - \dfrac2e$`, "I-LINEARITE"], [r`$2 - \dfrac2e$`, "I-PRIMITIVE"], [r`$\dfrac12 - \dfrac2e$`, "I-CALCUL"]],
      r`$\displaystyle\int_0^1 x\,dx + \int_0^1 xe^{-x}\,dx = \frac12 + 1 - \frac2e$.`, "bac-d-2026-sc-math-ex4, question 3.b"),
    q("int-4-04", 4, r`Sur $[1\,;2]$, la courbe de $g(x) = 2x^2\ln x - x^2$ est sous la droite $y = x$, et $\displaystyle\int_1^2 2x^2\ln x\,dx = \dfrac{16}{3}\ln 2 - \dfrac{14}{9}$. Quelle est l'aire entre les deux ?`, r`$\dfrac{97}{18} - \dfrac{16}{3}\ln 2$`, [[r`$\dfrac{16}{3}\ln 2 - \dfrac{97}{18}$`, "I-DEUX-COURBES"], [r`$\dfrac{23}{6} - \dfrac{16}{3}\ln 2$`, "I-CALCUL"], [r`$\dfrac{16}{3}\ln 2 - \dfrac{14}{9}$`, "I-DEUX-COURBES"]],
      r`$\displaystyle\int_1^2 (x - g(x))\,dx = \int_1^2 (x + x^2)\,dx - \int_1^2 2x^2\ln x\,dx = \frac{23}{6} - \frac{16}{3}\ln 2 + \frac{14}{9}$.`, "bac-d-2024-sc-math-ex4, question 4.b"),
    q("int-4-05", 4, r`$f(x) = 2x + 1 + \dfrac{2}{x - 1}$. Quelle est l'aire $U_n$ entre la courbe et son asymptote $y = 2x + 1$ sur $[n\,;n + 1]$ ($n \ge 2$) ?`, r`$2\ln\dfrac{n}{n - 1}$`, [[r`$2\ln\dfrac{n + 1}{n}$`, "I-PRIMITIVE"], [r`$\dfrac{2}{n - 1}$`, "I-PRIMITIVE"], [r`$2\ln\dfrac{n - 1}{n}$`, "I-BORNES"]],
      r`$\displaystyle\int_n^{n+1} \frac{2}{x - 1}\,dx = [2\ln(x - 1)]_n^{n+1} = 2\ln n - 2\ln(n - 1)$.`, "bac-d-2008-sn-math-ex1, question 2.b"),

    // ─── Niveau 5 : bac C ───────────────────────────────────────────────
    q("int-5-01", 5, r`$f(x) = x - 3 - \dfrac{3\ln x}{x}$ est négative sur $[1\,;e]$. Quelle est l'aire entre sa courbe et l'axe des abscisses sur $[1\,;e]$ ?`, r`$3e - 1 - \dfrac{e^2}{2}$`, [[r`$\dfrac{e^2}{2} - 3e + 1$`, "I-SIGNE-AIRE"], [r`$3e - 2 - \dfrac{e^2}{2}$`, "I-FORME"], [r`$3e - \dfrac{e^2}{2}$`, "I-BORNES"]],
      r`$-\left[\frac{x^2}{2} - 3x - \frac32(\ln x)^2\right]_1^e = -\left(\frac{e^2}{2} - 3e - \frac32 - \frac12 + 3\right)$.`, "bac-c-2022-sn-math-ex4, question 4"),
    q("int-5-02", 5, r`Combien vaut $\displaystyle\int_0^1 xe^x\,dx$ ?`, r`$1$`, [[r`$e - 1$`, "I-IPP"], [r`$e$`, "I-IPP"], [r`$\dfrac e2$`, "I-LINEARITE"]],
      r`$[xe^x]_0^1 - \displaystyle\int_0^1 e^x\,dx = e - (e - 1) = 1$.`, "bac-c-2014-sn-math-ex2, question 1.d"),
    q("int-5-03", 5, r`$I_n = (-1)^n\displaystyle\int_0^1 x^ne^x\,dx$ vérifie $I_{n+1} = (-1)^{n+1}e + (n + 1)I_n$ et $I_1 = -1$. Combien vaut $I_2$ ?`, r`$e - 2$`, [[r`$-e - 2$`, "I-IPP"], [r`$e + 2$`, "I-CALCUL"], [r`$e - 1$`, "I-IPP"]],
      r`Avec $n = 1$ : $I_2 = (-1)^2e + 2I_1 = e - 2$.`, "bac-c-2014-sn-math-ex2, question 2.d"),
    q("int-5-04", 5, r`Avec les mêmes $I_n$, combien vaut $\displaystyle\int_0^1 x^3e^x\,dx$ ?`, r`$6 - 2e$`, [[r`$2e - 6$`, "I-BORNES"], [r`$3e - 6$`, "I-CALCUL"], [r`$e - 3$`, "I-IPP"]],
      r`$I_3 = -e + 3I_2 = -e + 3e - 6 = 2e - 6$, et $\displaystyle\int_0^1 x^3e^x\,dx = (-1)^3 I_3 = 6 - 2e$.`, "bac-c-2014-sn-math-ex2, question 2.d"),
    q("int-5-05", 5, r`On sait que $\dfrac{1}{n + 1} \le |I_n| \le \dfrac{e}{n + 1}$. Quelle est la limite de $(I_n)$ ?`, r`$0$`, [[r`On ne peut pas conclure car $I_n$ change de signe`, "I-ENCADREMENT"], [r`$e$`, "I-CALCUL"], [r`$1$`, "I-ENCADREMENT"]],
      r`$|I_n| \to 0$ par encadrement, et $|I_n| \to 0$ entraîne $I_n \to 0$, quel que soit le signe.`, "bac-c-2014-sn-math-ex2, question 2.b"),
  ],
  exercices,
};
