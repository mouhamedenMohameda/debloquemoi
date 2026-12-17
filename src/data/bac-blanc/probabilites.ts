/**
 * Banque « bac blanc quotidien » : Probabilités (bac D).
 *
 * Banque DE DÉPART (voir complexes.ts). Chapitre du seul bac D : le niveau 4
 * reprend les QCM de probabilités conditionnelles des annales, le niveau 5 les
 * questions plus longues (loi binomiale, loi exponentielle, intervalle de
 * confiance, probabilité « inverse »). Réponses recalculées par
 * scripts/qcm_checks/probabilites.py.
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
    id: "proba-ecrit-01",
    titre: "Urne, tirage simultané et variable aléatoire",
    difficulte: 1,
    enonce: r`Une urne contient $4$ boules rouges et $2$ boules vertes, indiscernables au toucher. On tire simultanément $2$ boules au hasard.

**1.** Combien y a-t-il de tirages possibles ?

**2.** Calculer la probabilité des événements $A$ : « les deux boules sont rouges » et $B$ : « les deux boules sont de couleurs différentes ».

**3.** Soit $X$ le nombre de boules vertes tirées. Donner la loi de probabilité de $X$ et calculer son espérance $E(X)$.`,
    corrige: r`**1.** $\binom{6}{2} = 15$ tirages équiprobables.

**2.** $P(A) = \dfrac{\binom42}{15} = \dfrac{6}{15} = \dfrac25$ ; $P(B) = \dfrac{4 \times 2}{15} = \dfrac{8}{15}$.

**3.** $X$ prend les valeurs $0$, $1$, $2$ : $P(X = 0) = \dfrac{6}{15}$, $P(X = 1) = \dfrac{8}{15}$, $P(X = 2) = \dfrac{1}{15}$ (la somme fait bien $1$). $E(X) = 0 \times \dfrac{6}{15} + 1 \times \dfrac{8}{15} + 2 \times \dfrac{1}{15} = \dfrac{10}{15} = \dfrac23$.`,
    bareme: [
      { question: "1", critere: "15 tirages (combinaisons, pas arrangements)", points: 0.5 },
      { question: "2", critere: "P(A) = 2/5 et P(B) = 8/15", points: 1.5 },
      { question: "3", critere: "Loi complète (somme 1) et E(X) = 2/3", points: 2 },
    ],
    relu: false,
  },
  {
    id: "proba-ecrit-02",
    titre: "Arbre pondéré, probabilités totales et probabilité inverse",
    source: "bac-d-2023-sn-math-ex2",
    difficulte: 2,
    enonce: r`$48\,\%$ de la population vit en milieu urbain, $52\,\%$ en milieu rural. $23\,\%$ des urbains et $41\,\%$ des ruraux possèdent une moustiquaire imprégnée. On choisit une personne au hasard ; $A$ : « elle vit en milieu urbain », $B$ : « elle possède une moustiquaire imprégnée ».

**1.** Construire un arbre pondéré ; donner $P(A)$ et $P_A(B)$.

**2.** Calculer $P(A \cap B)$, puis $P(B)$.

**3.** Calculer $P_B(A)$ et interpréter le résultat.`,
    corrige: r`**1.** $P(A) = 0{,}48$, $P(\overline{A}) = 0{,}52$, $P_A(B) = 0{,}23$, $P_{\overline{A}}(B) = 0{,}41$.

**2.** $P(A \cap B) = 0{,}48 \times 0{,}23 = 0{,}1104$. Probabilités totales : $P(B) = 0{,}1104 + 0{,}52 \times 0{,}41 = 0{,}1104 + 0{,}2132 = 0{,}3236$.

**3.** $P_B(A) = \dfrac{0{,}1104}{0{,}3236} = \dfrac{276}{809} \approx 0{,}341$ : environ $34\,\%$ des personnes qui possèdent une moustiquaire imprégnée vivent en ville.`,
    bareme: [
      { question: "1", critere: "Arbre complet et lecture de P(A), P_A(B)", points: 1 },
      { question: "2", critere: "Probabilités composées puis totales", points: 1.5 },
      { question: "3", critere: "P_B(A) = P(A ∩ B) / P(B) ≈ 0,341 et phrase d'interprétation", points: 1.5 },
    ],
    relu: false,
  },
  {
    id: "proba-ecrit-03",
    titre: "Loi binomiale et loi exponentielle",
    source: "bac-d-2017-sn-math-ex1",
    difficulte: 3,
    enonce: r`Dans un groupe de $1000$ personnes, $100$ sont à la fois vaccinées et malades. On choisit chaque jour, au hasard et de façon indépendante, une personne du groupe, pendant $10$ jours. $X$ est le nombre de personnes à la fois malades et vaccinées choisies.

**1.** Justifier que $X$ suit une loi binomiale dont on précisera les paramètres.

**2.** Calculer $P(X = 2)$ (arrondi à $10^{-3}$) et la probabilité de l'événement $E$ : « au moins une personne malade et vaccinée est choisie ».

**3.** Calculer l'espérance $E(X)$.

**4.** La durée $T$ (en minutes) d'un entretien suit une loi exponentielle de paramètre $0{,}1$. Calculer $P(T \le 30)$, puis $P_{T > 10}(T \ge 30)$.`,
    corrige: r`**1.** $10$ épreuves identiques et indépendantes à deux issues, de probabilité de succès $p = \dfrac{100}{1000} = 0{,}1$ : $X$ suit la loi binomiale $\mathcal{B}(10\,;0{,}1)$.

**2.** $P(X = 2) = \binom{10}{2} \times 0{,}1^2 \times 0{,}9^8 \approx 0{,}194$. $P(E) = 1 - P(X = 0) = 1 - 0{,}9^{10} \approx 0{,}651$.

**3.** $E(X) = np = 10 \times 0{,}1 = 1$.

**4.** $P(T \le 30) = 1 - e^{-0{,}1 \times 30} = 1 - e^{-3}$. $P_{T > 10}(T \ge 30) = \dfrac{e^{-3}}{e^{-1}} = e^{-2}$ (la loi exponentielle est sans mémoire).`,
    bareme: [
      { question: "1", critere: "Schéma de Bernoulli justifié, n = 10, p = 0,1", points: 1 },
      { question: "2", critere: "Formule binomiale et passage par l'événement contraire", points: 1.5 },
      { question: "3", critere: "E(X) = np = 1", points: 0.5 },
      { question: "4", critere: "1 − e^{−λt} puis quotient de probabilités", points: 1 },
    ],
    relu: false,
  },
];

export const PROBABILITES: ChapitreBanque = {
  id: "probabilites",
  nom: "Probabilités",
  matiere: "maths",
  series: "D",
  filieres: ["D"],
  niveaux: {
    1: { titre: "Cours", description: "Probabilités conditionnelles, événement contraire, réunion, dénombrement." },
    2: { titre: "Méthode", description: "Arbre pondéré, probabilités totales, loi binomiale, espérance." },
    3: { titre: "Exemple corrigé", description: "Trouver l'étape fausse ou compléter une correction." },
    4: { titre: "Type bac D", description: "Les QCM de probabilités des annales de bac D." },
    5: { titre: "Bac D approfondi", description: "Loi binomiale, loi exponentielle, intervalle de confiance, probabilité inverse." },
  },
  erreurs: [
    { id: "P-CONDITIONNELLE", nom: "Conditionnelle confondue avec l'intersection", conseil: r`« Parmi les $A$ » donne $P_A(B)$ ; « $A$ et $B$ » donne $P(A \cap B) = P(A) \times P_A(B)$.` },
    { id: "P-INVERSE", nom: "P_A(B) confondue avec P_B(A)", conseil: r`$P_B(A) = \dfrac{P(A \cap B)}{P(B)}$ : on divise par la probabilité de l'événement SACHANT lequel on se place.` },
    { id: "P-TOTALES", nom: "Branche oubliée dans les probabilités totales", conseil: r`$P(B) = P(A)P_A(B) + P(\overline{A})P_{\overline{A}}(B)$ : additionner TOUS les chemins qui mènent à $B$.` },
    { id: "P-CONTRAIRE", nom: "Événement contraire mal utilisé", conseil: r`$P(\overline{A}) = 1 - P(A)$ et, sachant $A$ : $P_A(\overline{B}) = 1 - P_A(B)$.` },
    { id: "P-REUNION", nom: "Intersection non retirée", conseil: r`$P(A \cup B) = P(A) + P(B) - P(A \cap B)$ : l'intersection est comptée deux fois.` },
    { id: "P-INDEPENDANCE", nom: "Indépendance supposée à tort", conseil: r`$A$ et $B$ sont indépendants seulement si $P(A \cap B) = P(A) \times P(B)$ : il faut le vérifier.` },
    { id: "P-BINOMIALE", nom: "Formule binomiale fausse", conseil: r`$P(X = k) = \binom nk p^k(1 - p)^{n-k}$ : coefficient binomial et deux exposants qui font $n$.` },
    { id: "P-AU-MOINS", nom: "« Au moins un » mal calculé", conseil: r`$P(X \ge 1) = 1 - P(X = 0) = 1 - (1 - p)^n$.` },
    { id: "P-ESPERANCE", nom: "Espérance mal calculée", conseil: r`$E(X) = \sum x_i\,P(X = x_i)$ ; pour une loi binomiale, $E(X) = np$.` },
    { id: "P-EXP", nom: "Loi exponentielle mal utilisée", conseil: r`$P(T \le t) = 1 - e^{-\lambda t}$, $P(T > t) = e^{-\lambda t}$ et $P_{T > a}(T > a + b) = P(T > b)$.` },
    { id: "P-DENOMBREMENT", nom: "Dénombrement faux", conseil: r`Tirage simultané : combinaisons $\binom nk$. Ordre compté : arrangements. Avec remise : $n^k$.` },
    { id: "P-IC", nom: "Intervalle de confiance faux", conseil: r`$\left[f - \frac{1}{\sqrt n}\,;\ f + \frac{1}{\sqrt n}\right]$ avec $f$ la fréquence et $n$ la taille de l'échantillon.` },
    { id: "P-LECTURE", nom: "Mauvaise lecture de l'énoncé ou du tableau", conseil: "Repérer le total de la bonne ligne ou de la bonne colonne avant de diviser." },
    { id: "P-METHODE", nom: "Méthode qui ne démontre rien", conseil: "Une probabilité se justifie par une formule du cours, pas par une impression." },
    { id: "P-CALCUL", nom: "Erreur de calcul", conseil: "Refaire le calcul ; une probabilité est toujours entre 0 et 1." },
  ],
  qcm: [
    // ─── Niveau 1 : cours ────────────────────────────────────────────────
    q("proba-1-01", 1, r`$P(A) = 0{,}3$, $P(B) = 0{,}5$ et $P(A \cap B) = 0{,}1$. Combien vaut $P(A \cup B)$ ?`, r`$0{,}7$`, [[r`$0{,}8$`, "P-REUNION"], [r`$0{,}15$`, "P-INDEPENDANCE"], [r`$0{,}9$`, "P-CALCUL"]],
      r`$P(A \cup B) = 0{,}3 + 0{,}5 - 0{,}1 = 0{,}7$ : on retire l'intersection, comptée dans $P(A)$ et dans $P(B)$.`),
    q("proba-1-02", 1, r`$P(A) = 0{,}4$ et $P(A \cap B) = 0{,}1$. Combien vaut $P_A(B)$ ?`, r`$0{,}25$`, [[r`$0{,}04$`, "P-CONDITIONNELLE"], [r`$0{,}1$`, "P-CONDITIONNELLE"], [r`$4$`, "P-CALCUL"]],
      r`$P_A(B) = \dfrac{P(A \cap B)}{P(A)} = \dfrac{0{,}1}{0{,}4} = 0{,}25$. Une probabilité supérieure à $1$ trahit une division à l'envers.`),
    q("proba-1-03", 1, r`$A$ et $B$ sont indépendants, $P(A) = 0{,}3$ et $P(B) = 0{,}6$. Combien vaut $P(A \cap B)$ ?`, r`$0{,}18$`, [[r`$0{,}9$`, "P-REUNION"], [r`$0{,}72$`, "P-REUNION"], [r`$0{,}5$`, "P-CONDITIONNELLE"]],
      r`Indépendance : $P(A \cap B) = P(A) \times P(B) = 0{,}18$. $0{,}72 = 0{,}3 + 0{,}6 - 0{,}18$ est $P(A \cup B)$.`),
    q("proba-1-04", 1, r`Combien y a-t-il de façons de tirer simultanément $2$ boules dans une urne de $6$ boules ?`, r`$15$`, [[r`$30$`, "P-DENOMBREMENT"], [r`$36$`, "P-DENOMBREMENT"], [r`$12$`, "P-CALCUL"]],
      r`Tirage simultané : pas d'ordre, $\binom62 = \dfrac{6 \times 5}{2} = 15$. $30$ compte l'ordre, $36 = 6^2$ correspond à un tirage avec remise.`),
    q("proba-1-05", 1, r`$X$ suit la loi binomiale $\mathcal{B}(n\,;p)$. Que vaut $E(X)$ ?`, r`$np$`, [[r`$np(1 - p)$`, "P-ESPERANCE"], [r`$p^n$`, "P-BINOMIALE"], [r`$\dfrac np$`, "P-ESPERANCE"]],
      r`$E(X) = np$ ; $np(1 - p)$ est la variance $V(X)$.`),

    // ─── Niveau 2 : méthode ─────────────────────────────────────────────
    q("proba-2-01", 2, r`$P(A) = 0{,}6$, $P_A(B) = 0{,}5$ et $P_{\overline{A}}(B) = 0{,}2$. Combien vaut $P(B)$ ?`, r`$0{,}38$`, [[r`$0{,}3$`, "P-TOTALES"], [r`$0{,}7$`, "P-CONDITIONNELLE"], [r`$0{,}35$`, "P-TOTALES"]],
      r`Probabilités totales : $P(B) = 0{,}6 \times 0{,}5 + 0{,}4 \times 0{,}2 = 0{,}30 + 0{,}08 = 0{,}38$. $0{,}35$ moyenne les deux conditionnelles sans les pondérer.`),
    q("proba-2-02", 2, r`Avec les mêmes données ($P(A) = 0{,}6$, $P_A(B) = 0{,}5$, $P(B) = 0{,}38$), combien vaut $P_B(A)$ ?`, r`$\dfrac{15}{19}$`, [[r`$0{,}5$`, "P-INVERSE"], [r`$0{,}3$`, "P-CONDITIONNELLE"], [r`$\dfrac{19}{15}$`, "P-CALCUL"]],
      r`$P_B(A) = \dfrac{P(A \cap B)}{P(B)} = \dfrac{0{,}3}{0{,}38} = \dfrac{15}{19}$. $P_A(B) = 0{,}5$ n'est pas $P_B(A)$.`),
    q("proba-2-03", 2, r`$X$ suit $\mathcal{B}(5\,;0{,}2)$. Quelle expression donne $P(X = 2)$ ?`, r`$\binom52 \times 0{,}2^2 \times 0{,}8^3$`, [[r`$0{,}2^2 \times 0{,}8^3$`, "P-BINOMIALE"], [r`$\binom52 \times 0{,}2^2 \times 0{,}8^2$`, "P-BINOMIALE"], [r`$\binom52 \times 0{,}2^3 \times 0{,}8^2$`, "P-BINOMIALE"]],
      r`$\binom nk p^k(1 - p)^{n-k}$ avec $k = 2$ succès et $n - k = 3$ échecs. Sans $\binom52$, on ne compte qu'un seul ordre.`),
    q("proba-2-04", 2, r`On répète $4$ fois, de façon indépendante, une épreuve de succès $0{,}1$. Quelle est la probabilité d'obtenir au moins un succès ?`, r`$1 - 0{,}9^4$`, [[r`$0{,}1^4$`, "P-AU-MOINS"], [r`$4 \times 0{,}1$`, "P-AU-MOINS"], [r`$1 - 0{,}1^4$`, "P-CONTRAIRE"]],
      r`Le contraire de « au moins un succès » est « aucun succès », de probabilité $0{,}9^4$. $1 - 0{,}1^4$ est « au moins un échec ».`),
    q("proba-2-05", 2, r`$X$ prend les valeurs $0$, $1$, $2$ avec les probabilités $0{,}5$, $0{,}3$, $0{,}2$. Combien vaut $E(X)$ ?`, r`$0{,}7$`, [[r`$1$`, "P-ESPERANCE"], [r`$\dfrac13$`, "P-ESPERANCE"], [r`$0{,}5$`, "P-CALCUL"]],
      r`$E(X) = 0 \times 0{,}5 + 1 \times 0{,}3 + 2 \times 0{,}2 = 0{,}7$. $1$ est la moyenne des valeurs, sans les pondérer.`),

    // ─── Niveau 3 : exemple corrigé ─────────────────────────────────────
    q("proba-3-01", 3, r`Une urne contient $4$ boules rouges et $2$ vertes ; on en tire $2$ simultanément. Un élève écrit $P(\text{deux rouges}) = \dfrac46 \times \dfrac46$. Quelle est la bonne valeur ?`, r`$\dfrac25$`, [[r`$\dfrac49$`, "P-DENOMBREMENT"], [r`$\dfrac23$`, "P-CALCUL"], [r`$\dfrac{8}{15}$`, "P-LECTURE"]],
      r`Sans remise : $\dfrac{\binom42}{\binom62} = \dfrac{6}{15} = \dfrac25$ (ou $\dfrac46 \times \dfrac35$). $\dfrac46 \times \dfrac46$ suppose une remise ; $\dfrac{8}{15}$ est la probabilité de deux couleurs différentes.`),
    q("proba-3-02", 3, r`Dans la même urne, $X$ est le nombre de boules vertes tirées. Combien vaut $E(X)$ ?`, r`$\dfrac23$`, [[r`$1$`, "P-ESPERANCE"], [r`$\dfrac{8}{15}$`, "P-ESPERANCE"], [r`$\dfrac13$`, "P-CALCUL"]],
      r`$P(X = 1) = \dfrac{8}{15}$ et $P(X = 2) = \dfrac{1}{15}$, donc $E(X) = \dfrac{8}{15} + \dfrac{2}{15} = \dfrac23$. Oublier la valeur $2$ donne $\dfrac{8}{15}$.`),
    q("proba-3-03", 3, r`$P(A) = 0{,}5$, $P(B) = 0{,}4$ et $P(A \cap B) = 0{,}2$. Un élève conclut « $A$ et $B$ ne sont pas indépendants car $A \cap B \ne \varnothing$ ». Qu'en est-il ?`, r`Ils sont indépendants : $0{,}5 \times 0{,}4 = 0{,}2$`, [[r`L'élève a raison : deux événements indépendants sont disjoints`, "P-INDEPENDANCE"], [r`Ils ne sont pas indépendants car $0{,}5 + 0{,}4 \ne 0{,}2$`, "P-REUNION"], [r`On ne peut pas conclure sans arbre`, "P-METHODE"]],
      r`Indépendants signifie $P(A \cap B) = P(A)P(B)$, ce qui est le cas. Disjoints signifie $P(A \cap B) = 0$ : c'est autre chose.`),
    q("proba-3-04", 3, r`$P_G(S) = 0{,}8$. Que vaut $P_G(\overline{S})$ ?`, r`$0{,}2$`, [[r`$0{,}8$`, "P-CONTRAIRE"], [r`On ne peut pas le savoir sans $P(G)$`, "P-CONTRAIRE"], [r`$0{,}92$`, "P-CALCUL"]],
      r`Sachant $G$, $S$ et $\overline{S}$ sont contraires : $P_G(\overline{S}) = 1 - P_G(S) = 0{,}2$.`),
    q("proba-3-05", 3, r`$X$ suit $\mathcal{B}(10\,;0{,}1)$. Un élève écrit $P(X \ge 1) = 10 \times 0{,}1 = 1$. Quelle est la bonne valeur ?`, r`$1 - 0{,}9^{10}$`, [[r`$1$`, "P-AU-MOINS"], [r`$0{,}9^{10}$`, "P-CONTRAIRE"], [r`$1 - 0{,}1^{10}$`, "P-CONTRAIRE"]],
      r`$10 \times 0{,}1 = 1$ est l'espérance, pas une probabilité. $P(X \ge 1) = 1 - P(X = 0) = 1 - 0{,}9^{10} \approx 0{,}651$.`),

    // ─── Niveau 4 : bac D ───────────────────────────────────────────────
    q("proba-4-01", 4, r`$25\,\%$ des fleurs sont parfumées ($S$) et $40\,\%$ des fleurs parfumées sont rouges ($R$). Combien vaut $P(S \cap R)$ ?`, r`$0{,}1$`, [[r`$0{,}4$`, "P-CONDITIONNELLE"], [r`$0{,}65$`, "P-REUNION"], [r`$0{,}6$`, "P-CONTRAIRE"]],
      r`$P(S \cap R) = P(S) \times P_S(R) = 0{,}25 \times 0{,}4 = 0{,}1$. $0{,}4$ est $P_S(R)$.`, "bac-d-2025-sn-math-ex1, question 6"),
    q("proba-4-02", 4, r`Les fleurs sont rouges ou blanches ; $P(S) = 0{,}25$, $P_S(R) = 0{,}4$ et $P(B) = 0{,}55$. Combien vaut $P(B \cap \overline{S})$ ?`, r`$0{,}4$`, [[r`$0{,}55$`, "P-TOTALES"], [r`$0{,}15$`, "P-LECTURE"], [r`$0{,}25$`, "P-CALCUL"]],
      r`$P(B \cap S) = 0{,}25 \times 0{,}6 = 0{,}15$, puis $P(B \cap \overline{S}) = P(B) - P(B \cap S) = 0{,}55 - 0{,}15 = 0{,}4$.`, "bac-d-2025-sn-math-ex1, question 5"),
    q("proba-4-03", 4, r`$P(G) = 0{,}08$, $P(S) = 0{,}1$ et $P_G(S) = 0{,}8$. Combien vaut $P(G \cup S)$ ?`, r`$0{,}116$`, [[r`$0{,}18$`, "P-REUNION"], [r`$0{,}172$`, "P-INDEPENDANCE"], [r`$0{,}064$`, "P-CONDITIONNELLE"]],
      r`$P(G \cap S) = 0{,}08 \times 0{,}8 = 0{,}064$ puis $P(G \cup S) = 0{,}08 + 0{,}1 - 0{,}064 = 0{,}116$. $0{,}172$ retire $P(G)P(S)$ comme si $G$ et $S$ étaient indépendants.`, "bac-d-2024-sn-math-ex1, question 5"),
    q("proba-4-04", 4, r`$21\,\%$ des individus sont malades ($M$). Le test est positif ($T$) pour $96\,\%$ des malades et $2\,\%$ des non-malades. Combien vaut $P(T)$ ?`, r`$0{,}2174$`, [[r`$0{,}2016$`, "P-TOTALES"], [r`$0{,}1974$`, "P-CONTRAIRE"], [r`$0{,}0288$`, "P-TOTALES"]],
      r`$P(T) = 0{,}21 \times 0{,}96 + 0{,}79 \times 0{,}02 = 0{,}2016 + 0{,}0158 = 0{,}2174$. $0{,}2016$ oublie les faux positifs.`, "bac-d-2026-sn-math-ex1, question 5"),
    q("proba-4-05", 4, r`$60$ candidats sur $100$ réussissent l'écrit ($A$), dont $45$ l'oral ($B$) ; $25\,\%$ de ceux qui échouent à l'écrit réussissent l'oral. Combien vaut $p(B)$ ?`, r`$0{,}55$`, [[r`$0{,}45$`, "P-TOTALES"], [r`$0{,}75$`, "P-CONDITIONNELLE"], [r`$0{,}1$`, "P-TOTALES"]],
      r`$p(B) = p(A \cap B) + p(\overline{A})\,p_{\overline{A}}(B) = 0{,}45 + 0{,}4 \times 0{,}25 = 0{,}55$. $0{,}75$ est $p_A(B)$.`, "bac-d-2018-sn-math-ex1, question 5"),

    // ─── Niveau 5 : bac D approfondi ────────────────────────────────────
    q("proba-5-01", 5, r`$P(A) = 0{,}48$, $P_A(B) = 0{,}23$, $P_{\overline{A}}(B) = 0{,}41$. Combien vaut $P_B(A)$ ?`, r`$\dfrac{276}{809} \approx 0{,}341$`, [[r`$0{,}23$`, "P-INVERSE"], [r`$0{,}1104$`, "P-CONDITIONNELLE"], [r`$\dfrac{0{,}1104}{0{,}48} = 0{,}23$`, "P-INVERSE"]],
      r`$P(A \cap B) = 0{,}1104$, $P(B) = 0{,}1104 + 0{,}2132 = 0{,}3236$, donc $P_B(A) = \dfrac{0{,}1104}{0{,}3236} = \dfrac{276}{809}$.`, "bac-d-2023-sn-math-ex2, question 2"),
    q("proba-5-02", 5, r`$X$ suit la loi binomiale $\mathcal{B}(10\,;0{,}1)$. Quelle est la probabilité de l'événement « $X \ge 1$ » ?`, r`$1 - 0{,}9^{10}$`, [[r`$1 - 0{,}1^{10}$`, "P-CONTRAIRE"], [r`$1 - 0{,}85^{10}$`, "P-LECTURE"], [r`$10 \times 0{,}1$`, "P-AU-MOINS"]],
      r`$P(X \ge 1) = 1 - P(X = 0) = 1 - (1 - 0{,}1)^{10}$.`, "bac-d-2017-sn-math-ex1, question 5"),
    q("proba-5-03", 5, r`$T$ suit une loi exponentielle de paramètre $0{,}1$. Combien vaut $P(T \le 30)$ ?`, r`$1 - e^{-3}$`, [[r`$e^{-3}$`, "P-EXP"], [r`$1 - 10e^{-0{,}3}$`, "P-EXP"], [r`$1 - e^{-0{,}3}$`, "P-CALCUL"]],
      r`$P(T \le t) = 1 - e^{-\lambda t}$ avec $\lambda t = 0{,}1 \times 30 = 3$. $e^{-3}$ est $P(T > 30)$.`, "bac-d-2022-sn-math-ex1, question 5"),
    q("proba-5-04", 5, r`Même loi exponentielle de paramètre $0{,}1$. Combien vaut $P_{T > 10}(T \ge 30)$ ?`, r`$e^{-2}$`, [[r`$e^{-3}$`, "P-EXP"], [r`$1 - e^{-2}$`, "P-CONTRAIRE"], [r`$e^{-4}$`, "P-EXP"]],
      r`$\dfrac{P(T \ge 30)}{P(T > 10)} = \dfrac{e^{-3}}{e^{-1}} = e^{-2}$ : loi sans mémoire, c'est $P(T \ge 20)$.`, "bac-d-2022-sn-math-ex1, question 6"),
    q("proba-5-05", 5, r`Sur un échantillon de $1600$ individus, la fréquence observée de malades est $0{,}21$. Quel est l'intervalle de confiance au niveau $95\,\%$ ?`, r`$[0{,}185\,;0{,}235]$`, [[r`$[0{,}209\,;0{,}211]$`, "P-IC"], [r`$[0{,}17\,;0{,}25]$`, "P-IC"], [r`$[0{,}125\,;0{,}175]$`, "P-LECTURE"]],
      r`$\dfrac{1}{\sqrt{1600}} = \dfrac{1}{40} = 0{,}025$, d'où $[0{,}21 - 0{,}025\,;0{,}21 + 0{,}025]$. $[0{,}209\,;0{,}211]$ utilise $\frac1n$ au lieu de $\frac{1}{\sqrt n}$.`, "bac-d-2026-sn-math-ex1, question 6"),
  ],
  exercices,
};
