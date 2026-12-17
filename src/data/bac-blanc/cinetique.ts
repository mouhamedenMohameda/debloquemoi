/**
 * Banque « bac blanc quotidien » : Cinétique chimique (physique-chimie, bac C et D).
 *
 * Banque DE DÉPART (voir complexes.ts). Niveau 4 : annales de bac D ;
 * niveau 5 : annales de bac C. Réponses recalculées par
 * scripts/qcm_checks/cinetique.py.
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

const BILAN = r`$S_2O_8^{2-} + 2I^- \rightarrow 2SO_4^{2-} + I_2$`;

const exercices: ExerciceEcrit[] = [
  {
    id: "cin-ecrit-01",
    titre: "Réactif limitant, vitesse et temps de demi-réaction",
    source: "bac-d-2024-sn-pc-ex3",
    difficulte: 1,
    enonce: r`On mélange $V_1 = 40\ \text{mL}$ de peroxodisulfate de sodium et $V_2 = 60\ \text{mL}$ d'iodure de potassium, de même concentration $C = 0{,}2\ \text{mol/L}$. La réaction est ${BILAN}.

**1.** Calculer les quantités initiales des réactifs, préciser le réactif limitant et l'avancement maximal.

**2.** Par dosages successifs, on suit $[I_2]$ : elle tend vers $6 \times 10^{-2}\ \text{mol/L}$ et vaut $3 \times 10^{-2}\ \text{mol/L}$ à $t = 30\ \text{s}$. La tangente à la courbe $[I_2] = f(t)$ en $t = 45\ \text{s}$ passe par $(10\ \text{s}\,;2{,}25 \times 10^{-2}\ \text{mol/L})$ et $(50\ \text{s}\,;4{,}25 \times 10^{-2}\ \text{mol/L})$.
Exprimer la vitesse de la réaction en fonction de $[I_2]$, puis la calculer à $t = 45\ \text{s}$.

**3.** Définir et déterminer le temps de demi-réaction.

**4.** Quelle est l'influence de la température et des concentrations initiales sur la vitesse et sur $t_{1/2}$ ?`,
    corrige: r`**1.** $n(S_2O_8^{2-})_0 = 0{,}2 \times 0{,}040 = 8 \times 10^{-3}\ \text{mol}$ ; $n(I^-)_0 = 0{,}2 \times 0{,}060 = 1{,}2 \times 10^{-2}\ \text{mol}$. On compare $\frac{8 \times 10^{-3}}{1}$ et $\frac{1{,}2 \times 10^{-2}}{2} = 6 \times 10^{-3}$ : $I^-$ est limitant, $x_{max} = 6 \times 10^{-3}\ \text{mol}$.

**2.** $x = n(I_2) = [I_2]\,V_S$ avec $V_S = 0{,}1\ \text{L}$, donc $v = \dfrac{dx}{dt} = V_S\dfrac{d[I_2]}{dt}$.
Pente de la tangente : $\dfrac{(4{,}25 - 2{,}25) \times 10^{-2}}{50 - 10} = 5 \times 10^{-4}\ \text{mol·L}^{-1}\text{·s}^{-1}$, d'où $v = 0{,}1 \times 5 \times 10^{-4} = 5 \times 10^{-5}\ \text{mol/s}$.

**3.** $t_{1/2}$ est la date où l'avancement vaut la moitié de sa valeur finale. Ici $[I_2]_f = \frac{6 \times 10^{-3}}{0{,}1} = 6 \times 10^{-2}\ \text{mol/L}$ ; $[I_2] = 3 \times 10^{-2}\ \text{mol/L}$ à $t_{1/2} = 30\ \text{s}$.

**4.** Ce sont des facteurs cinétiques : une température plus haute ou des concentrations initiales plus grandes augmentent la vitesse et diminuent $t_{1/2}$.`,
    bareme: [
      { question: "1", critere: "Quantités initiales, comparaison n/coefficient, x max = 6 mmol", points: 1.5 },
      { question: "2", critere: "v = V·d[I2]/dt ; pente de la tangente ; 5 × 10⁻⁵ mol/s", points: 1.5 },
      { question: "3", critere: "Définition de t½ et lecture à [I2]f / 2", points: 1 },
      { question: "4", critere: "Facteurs cinétiques : vitesse ↑ et t½ ↓", points: 1 },
    ],
    relu: false,
  },
  {
    id: "cin-ecrit-02",
    titre: "Avancement volumique et vitesses",
    source: "bac-d-2023-sn-pc-ex2",
    difficulte: 2,
    enonce: r`À $t = 0$, on mélange un volume $V_1$ de peroxodisulfate (concentration $C_1$) et un volume $V_2 = V_1$ d'iodure de potassium (concentration $C_2 = 3C_1$), pour un volume total $V = 40\ \text{mL}$. La réaction est ${BILAN}.

**1.** Exprimer $[S_2O_8^{2-}]_0$ et $[I^-]_0$ en fonction de $C_1$ et préciser le réactif limitant.

**2.** La courbe d'avancement volumique $y(t)$ tend vers $y_f = 20\ \text{mmol/L}$. En déduire $C_1$ et $C_2$.

**3.** La tangente à la courbe en $t = 20\ \text{min}$ passe par $(0\,;5\ \text{mmol/L})$ et $(40\ \text{min}\,;20\ \text{mmol/L})$. Calculer la vitesse volumique à cette date, puis la vitesse de la réaction et la vitesse de disparition de $I^-$.`,
    corrige: r`**1.** Le volume est $2V_1$ : $[S_2O_8^{2-}]_0 = \dfrac{C_1}{2}$ et $[I^-]_0 = \dfrac{3C_1}{2}$. On compare $\dfrac{C_1}{2}$ et $\dfrac{3C_1}{4}$ : $S_2O_8^{2-}$ est limitant.

**2.** La réaction est totale et $S_2O_8^{2-}$ limitant : $[S_2O_8^{2-}]_0 = y_f = 2 \times 10^{-2}\ \text{mol/L}$. $C_1 = 4 \times 10^{-2}\ \text{mol/L}$ et $C_2 = 1{,}2 \times 10^{-1}\ \text{mol/L}$.

**3.** $v_v = \dfrac{dy}{dt} = \dfrac{(20 - 5) \times 10^{-3}}{40} = 3{,}75 \times 10^{-4}\ \text{mol·L}^{-1}\text{·min}^{-1}$.
$v = V\,v_v = 0{,}040 \times 3{,}75 \times 10^{-4} = 1{,}5 \times 10^{-5}\ \text{mol/min}$.
$n(I^-) = n_0(I^-) - 2x$, donc la vitesse de disparition de $I^-$ vaut $2v = 3 \times 10^{-5}\ \text{mol/min}$.`,
    bareme: [
      { question: "1", critere: "Dilution dans 2V1 et choix du réactif limitant", points: 1.5 },
      { question: "2", critere: "[S2O8]0 = yf, puis C1 et C2", points: 1.5 },
      { question: "3", critere: "Pente de la tangente, v = V·vv, facteur 2 pour I⁻", points: 2 },
    ],
    relu: false,
  },
  {
    id: "cin-ecrit-03",
    titre: "Réaction totale et évolution de la vitesse",
    source: "bac-c-2022-sc-pc-ex1",
    difficulte: 2,
    enonce: r`On mélange $V_1 = 10\ \text{mL}$ d'iodure de potassium ($C_1 = 0{,}5\ \text{mol/L}$) et $V_2 = 10\ \text{mL}$ de peroxodisulfate de potassium ($C_2 = 5 \times 10^{-3}\ \text{mol/L}$). La réaction est ${BILAN}, à température constante.

**1.** Dresser le tableau d'avancement, déterminer le réactif limitant et $x_{max}$.

**2.** La courbe $x(t)$ atteint un palier à $50 \times 10^{-6}\ \text{mol}$. La réaction est-elle limitée ?

**3.** La tangente à la courbe en $t = 10\ \text{min}$ passe par $(0\,;15 \times 10^{-6}\ \text{mol})$ et $(33\ \text{min}\,;60 \times 10^{-6}\ \text{mol})$. Calculer la vitesse de la réaction à cette date, puis la vitesse de disparition de $I^-$.

**4.** Comment évolue la vitesse au cours du temps ? Pourquoi ?`,
    corrige: r`**1.** $n_0(I^-) = 5 \times 10^{-3}\ \text{mol}$, $n_0(S_2O_8^{2-}) = 5 \times 10^{-5}\ \text{mol}$. En cours : $5 \times 10^{-3} - 2x$, $5 \times 10^{-5} - x$, $x$, $2x$. $\frac{n_0(I^-)}{2} = 2{,}5 \times 10^{-3} > 5 \times 10^{-5}$ : $S_2O_8^{2-}$ est limitant, $x_{max} = 5 \times 10^{-5}\ \text{mol}$.

**2.** $x_f = 5 \times 10^{-5}\ \text{mol} = x_{max}$ : la réaction est totale.

**3.** $v = \dfrac{dx}{dt} = \dfrac{(60 - 15) \times 10^{-6}}{33} \approx 1{,}36 \times 10^{-6}\ \text{mol/min}$. Vitesse de disparition de $I^-$ : $2v \approx 2{,}73 \times 10^{-6}\ \text{mol/min}$.

**4.** La pente des tangentes diminue : la vitesse diminue jusqu'à s'annuler, car la concentration du réactif limitant diminue.`,
    bareme: [
      { question: "1", critere: "Tableau d'avancement, réactif limitant, x max", points: 1.5 },
      { question: "2", critere: "Comparaison xf = xmax : réaction totale", points: 1 },
      { question: "3", critere: "Pente de la tangente et facteur 2 pour I⁻", points: 1.5 },
      { question: "4", critere: "Vitesse décroissante, liée à la concentration du réactif limitant", points: 1 },
    ],
    relu: false,
  },
];

export const CINETIQUE: ChapitreBanque = {
  id: "cinetique",
  nom: "Cinétique chimique",
  matiere: "pc",
  series: "C et D",
  filieres: ["C", "D"],
  niveaux: {
    1: { titre: "Cours", description: "Avancement, taux d'avancement, temps de demi-réaction, facteurs cinétiques." },
    2: { titre: "Méthode", description: "Réactif limitant, dilution du mélange, vitesse par la tangente." },
    3: { titre: "Exemple corrigé", description: "Trouver l'étape fausse dans une correction." },
    4: { titre: "Type bac D", description: "Exercices de cinétique des annales de bac D." },
    5: { titre: "Type bac C", description: "Exercices de cinétique des annales de bac C." },
  },
  erreurs: [
    { id: "C-STOECHIO", nom: "Coefficient stœchiométrique oublié", conseil: r`Avec $2I^-$, la quantité d'ions iodure baisse de $2x$ : sa vitesse de disparition vaut $2v$.` },
    { id: "C-LIMITANT", nom: "Réactif limitant mal choisi", conseil: "Comparer n₀ / coefficient pour chaque réactif : le plus petit rapport désigne le limitant et donne x max." },
    { id: "C-VOLUME", nom: "Volume du mélange oublié", conseil: r`Dans le mélange, $[X]_0 = \dfrac{CV}{V_{total}}$ ; et $v = V\,\dfrac{dy}{dt}$ pour passer de la vitesse volumique à la vitesse.` },
    { id: "C-VITESSE", nom: "Vitesses confondues", conseil: r`$\frac{dx}{dt}$ : vitesse de la réaction ; $\frac{dn(P)}{dt}$ : vitesse de formation ; $\frac{d[P]}{dt}$ : vitesse volumique de formation.` },
    { id: "C-TANGENTE", nom: "Pente de la tangente mal lue", conseil: r`Pente $= \dfrac{y_B - y_A}{t_B - t_A}$ avec deux points de la TANGENTE, pas un seul point de la courbe.` },
    { id: "C-DEMI", nom: "Temps de demi-réaction mal défini", conseil: r`$t_{1/2}$ : date où $x = \dfrac{x_f}{2}$. Ce n'est pas la moitié de la durée de l'expérience.` },
    { id: "C-FACTEUR", nom: "Facteurs cinétiques mal connus", conseil: "Température et concentrations plus grandes : réaction plus rapide, t½ plus court. La vitesse diminue au cours du temps." },
    { id: "C-TAUX", nom: "Taux d'avancement faux", conseil: r`$\tau_f = \dfrac{x_f}{x_{max}}$, toujours entre 0 et 1.` },
    { id: "C-UNITE", nom: "Erreur d'unité", conseil: "Convertir mL en L et mmol en mol avant de calculer." },
    { id: "C-CALCUL", nom: "Erreur de calcul", conseil: "Refaire le calcul ligne par ligne." },
  ],
  qcm: [
    // ─── Niveau 1 : cours ────────────────────────────────────────────────
    q("cin-1-01", 1, r`Une réaction a un avancement final $x_f = 0{,}6\ \text{mmol}$ et un avancement maximal $x_{max} = 0{,}8\ \text{mmol}$. Que vaut le taux d'avancement final ?`, r`$0{,}75$`, [[r`$1{,}33$`, "C-TAUX"], [r`$0{,}48$`, "C-TAUX"], [r`$0{,}25$`, "C-CALCUL"]],
      r`$\tau_f = \dfrac{x_f}{x_{max}} = \dfrac{0{,}6}{0{,}8} = 0{,}75$. Un taux d'avancement ne dépasse jamais $1$.`),
    q("cin-1-02", 1, r`Qu'est-ce que le temps de demi-réaction $t_{1/2}$ ?`, r`La date où l'avancement atteint la moitié de sa valeur finale`, [[r`La moitié de la durée totale de la réaction`, "C-DEMI"], [r`La date où le réactif limitant a complètement disparu`, "C-DEMI"], [r`La date où la vitesse est maximale`, "C-DEMI"]],
      r`$x(t_{1/2}) = \dfrac{x_f}{2}$. Pour une réaction totale, c'est aussi la date où la moitié du réactif limitant a disparu.`, "bac-d-2025-sc-pc-ex1"),
    q("cin-1-03", 1, r`On refait la même réaction à une température plus élevée. Que se passe-t-il ?`, r`La réaction est plus rapide et $t_{1/2}$ diminue`, [[r`La réaction est plus rapide et $t_{1/2}$ augmente`, "C-FACTEUR"], [r`La réaction est plus lente et $t_{1/2}$ augmente`, "C-FACTEUR"], [r`Rien ne change, seul l'avancement final augmente`, "C-FACTEUR"]],
      r`La température est un facteur cinétique : plus elle est haute, plus la réaction est rapide, donc plus $t_{1/2}$ est court.`),
    q("cin-1-04", 1, r`Pourquoi plonge-t-on chaque prélèvement dans de l'eau glacée avant de doser le diiode ?`, r`Pour bloquer la réaction : la composition ne change plus pendant le dosage`, [[r`Pour accélérer le dosage`, "C-FACTEUR"], [r`Pour que la réaction atteigne son avancement final`, "C-FACTEUR"], [r`Pour rendre le diiode coloré`, "C-FACTEUR"]],
      r`C'est une trempe : le froid (et la dilution) ralentit fortement la réaction, on dose donc le diiode présent à la date du prélèvement.`, "bac-c-2024-sn-pc-ex3"),
    q("cin-1-05", 1, r`Comment évolue la vitesse d'une réaction au cours du temps, à température constante ?`, r`Elle diminue, car la concentration des réactifs diminue`, [[r`Elle augmente au fur et à mesure que les produits se forment`, "C-FACTEUR"], [r`Elle reste constante`, "C-FACTEUR"], [r`Elle diminue, puis réaugmente en fin de réaction`, "C-FACTEUR"]],
      r`La pente des tangentes à la courbe $x(t)$ diminue jusqu'au palier : la vitesse décroît et s'annule en fin de réaction.`),

    // ─── Niveau 2 : méthode ─────────────────────────────────────────────
    q("cin-2-01", 2, r`Réaction ${BILAN}, avec $n_0(S_2O_8^{2-}) = 8\ \text{mmol}$ et $n_0(I^-) = 12\ \text{mmol}$. Quel est le réactif limitant et l'avancement maximal ?`, r`$I^-$, avec $x_{max} = 6\ \text{mmol}$`, [[r`$S_2O_8^{2-}$, avec $x_{max} = 8\ \text{mmol}$`, "C-STOECHIO"], [r`$I^-$, avec $x_{max} = 12\ \text{mmol}$`, "C-STOECHIO"], [r`$S_2O_8^{2-}$, avec $x_{max} = 6\ \text{mmol}$`, "C-LIMITANT"]],
      r`On compare $\frac81 = 8$ et $\frac{12}{2} = 6$ : le plus petit rapport est celui de $I^-$, donc $x_{max} = 6\ \text{mmol}$.`, "bac-d-2024-sn-pc-ex3"),
    q("cin-2-02", 2, r`La tangente à la courbe $[I_2] = f(t)$ passe par $(10\ \text{s}\,;2{,}25 \times 10^{-2}\ \text{mol/L})$ et $(50\ \text{s}\,;4{,}25 \times 10^{-2}\ \text{mol/L})$. Que vaut $\dfrac{d[I_2]}{dt}$ à cette date ?`, r`$5 \times 10^{-4}\ \text{mol·L}^{-1}\text{·s}^{-1}$`, [[r`$8{,}5 \times 10^{-4}\ \text{mol·L}^{-1}\text{·s}^{-1}$`, "C-TANGENTE"], [r`$2 \times 10^{-2}\ \text{mol·L}^{-1}\text{·s}^{-1}$`, "C-TANGENTE"], [r`$5 \times 10^{-2}\ \text{mol·L}^{-1}\text{·s}^{-1}$`, "C-UNITE"]],
      r`Pente $= \dfrac{(4{,}25 - 2{,}25) \times 10^{-2}}{50 - 10} = \dfrac{2 \times 10^{-2}}{40} = 5 \times 10^{-4}$.`, "bac-d-2024-sn-pc-ex3"),
    q("cin-2-03", 2, r`Dans un mélange de volume $V = 0{,}1\ \text{L}$, $\dfrac{d[I_2]}{dt} = 5 \times 10^{-4}\ \text{mol·L}^{-1}\text{·s}^{-1}$. Que vaut la vitesse de la réaction $v = \dfrac{dx}{dt}$, avec $x = n(I_2)$ ?`, r`$5 \times 10^{-5}\ \text{mol/s}$`, [[r`$5 \times 10^{-3}\ \text{mol/s}$`, "C-VOLUME"], [r`$5 \times 10^{-4}\ \text{mol/s}$`, "C-VOLUME"], [r`$5 \times 10^{-6}\ \text{mol/s}$`, "C-CALCUL"]],
      r`$x = [I_2]\,V$, donc $v = V\dfrac{d[I_2]}{dt} = 0{,}1 \times 5 \times 10^{-4} = 5 \times 10^{-5}\ \text{mol/s}$.`),
    q("cin-2-04", 2, r`On mélange un volume $V_1$ de peroxodisulfate (concentration $C_1$) et le même volume $V_1$ d'iodure de potassium. Que vaut $[S_2O_8^{2-}]_0$ dans le mélange ?`, r`$\dfrac{C_1}{2}$`, [[r`$C_1$`, "C-VOLUME"], [r`$2C_1$`, "C-VOLUME"], [r`$\dfrac{C_1}{3}$`, "C-CALCUL"]],
      r`La quantité $C_1V_1$ se répartit dans le volume $2V_1$ : $[S_2O_8^{2-}]_0 = \dfrac{C_1V_1}{2V_1} = \dfrac{C_1}{2}$.`, "bac-d-2023-sn-pc-ex2"),
    q("cin-2-05", 2, r`Pour ${BILAN}, la vitesse de la réaction vaut $1{,}5 \times 10^{-5}\ \text{mol/min}$. Que vaut la vitesse de disparition des ions iodure ?`, r`$3 \times 10^{-5}\ \text{mol/min}$`, [[r`$1{,}5 \times 10^{-5}\ \text{mol/min}$`, "C-STOECHIO"], [r`$7{,}5 \times 10^{-6}\ \text{mol/min}$`, "C-STOECHIO"], [r`$-3 \times 10^{-5}\ \text{mol/min}$`, "C-VITESSE"]],
      r`$n(I^-) = n_0(I^-) - 2x$, donc $-\dfrac{dn(I^-)}{dt} = 2\dfrac{dx}{dt}$. Une vitesse de disparition est positive.`),

    // ─── Niveau 3 : exemple corrigé ─────────────────────────────────────
    q("cin-3-01", 3, r`Pour ${BILAN}, $n_0(I^-) = 5 \times 10^{-3}\ \text{mol}$ et $n_0(S_2O_8^{2-}) = 5 \times 10^{-5}\ \text{mol}$. Un élève écrit : « $x_{max} = 5 \times 10^{-3}\ \text{mol}$ ». Quelle est la bonne valeur ?`, r`$x_{max} = 5 \times 10^{-5}\ \text{mol}$`, [[r`$x_{max} = 5 \times 10^{-3}\ \text{mol}$`, "C-LIMITANT"], [r`$x_{max} = 2{,}5 \times 10^{-3}\ \text{mol}$`, "C-LIMITANT"], [r`$x_{max} = 2{,}5 \times 10^{-5}\ \text{mol}$`, "C-STOECHIO"]],
      r`$\frac{n_0(I^-)}{2} = 2{,}5 \times 10^{-3}$ et $\frac{n_0(S_2O_8^{2-})}{1} = 5 \times 10^{-5}$ : le limitant est $S_2O_8^{2-}$, celui qui est en plus PETITE quantité rapportée à son coefficient.`, "bac-c-2022-sc-pc-ex1"),
    q("cin-3-02", 3, r`Un élève écrit : « la vitesse de formation d'un produit $P$ est $\dfrac{d[P]}{dt}$ ». Que faut-il corriger ?`, r`$\dfrac{d[P]}{dt}$ est la vitesse VOLUMIQUE de formation ; la vitesse de formation est $\dfrac{dn(P)}{dt}$`, [[r`Il manque un signe $-$`, "C-VITESSE"], [r`La vitesse de formation est $\dfrac1V\dfrac{dx}{dt}$`, "C-VITESSE"], [r`Rien, c'est juste`, "C-VITESSE"]],
      r`$\dfrac{dn(P)}{dt}$ : vitesse de formation ; $\dfrac{d[P]}{dt}$ : vitesse volumique de formation ; $\dfrac1V\dfrac{dx}{dt}$ : vitesse volumique de la réaction.`, "bac-d-2024-sn-pc-ex1"),
    q("cin-3-03", 3, r`$[I_2]$ tend vers $6 \times 10^{-2}\ \text{mol/L}$. Mesures (en $10^{-2}\ \text{mol/L}$) : $2{,}25$ à $20\ \text{s}$, $3$ à $30\ \text{s}$, $3{,}75$ à $40\ \text{s}$, $5{,}93$ à $155\ \text{s}$. Un élève répond $t_{1/2} = 77{,}5\ \text{s}$, moitié de la durée des mesures. Quelle est la bonne valeur ?`, r`$30\ \text{s}$`, [[r`$77{,}5\ \text{s}$`, "C-DEMI"], [r`$155\ \text{s}$`, "C-DEMI"], [r`$20\ \text{s}$`, "C-CALCUL"]],
      r`$t_{1/2}$ correspond à $[I_2] = \dfrac{6 \times 10^{-2}}{2} = 3 \times 10^{-2}\ \text{mol/L}$, atteint à $30\ \text{s}$.`, "bac-d-2024-sn-pc-ex3"),
    q("cin-3-04", 3, r`Pour ${BILAN}, on mesure $[I_2] = 5 \times 10^{-3}\ \text{mol/L}$ à $t = 40\ \text{min}$. Un élève écrit $[SO_4^{2-}] = [I_2]$. Quelle est la bonne concentration en ions sulfate ?`, r`$1{,}0 \times 10^{-2}\ \text{mol/L}$`, [[r`$5 \times 10^{-3}\ \text{mol/L}$`, "C-STOECHIO"], [r`$2{,}5 \times 10^{-3}\ \text{mol/L}$`, "C-STOECHIO"], [r`$1{,}67 \times 10^{-3}\ \text{mol/L}$`, "C-CALCUL"]],
      r`Il se forme $2$ ions sulfate pour $1$ diiode : $[SO_4^{2-}] = 2[I_2] = 10^{-2}\ \text{mol/L}$.`, "bac-c-2024-sn-pc-ex3"),
    q("cin-3-05", 3, r`On mélange $V = 400\ \text{mL}$ de peroxodisulfate à $C = 1{,}5 \times 10^{-2}\ \text{mol/L}$ et $V' = 500\ \text{mL}$ d'iodure à $C'$. Pour des proportions stœchiométriques, un élève écrit $C'V' = CV$. Quelle est la bonne valeur de $C'$ ?`, r`$2{,}4 \times 10^{-2}\ \text{mol/L}$`, [[r`$1{,}2 \times 10^{-2}\ \text{mol/L}$`, "C-STOECHIO"], [r`$6 \times 10^{-3}\ \text{mol/L}$`, "C-STOECHIO"], [r`$3 \times 10^{-2}\ \text{mol/L}$`, "C-VOLUME"]],
      r`Il faut 2 ions iodure par ion peroxodisulfate : $C'V' = 2CV$, d'où $C' = \dfrac{2 \times 1{,}5 \times 10^{-2} \times 400}{500} = 2{,}4 \times 10^{-2}\ \text{mol/L}$.`, "bac-c-2024-sn-pc-ex3"),

    // ─── Niveau 4 : type bac D ──────────────────────────────────────────
    q("cin-4-01", 4, r`Mélange de $40\ \text{mL}$ ($V_1 = V_2$) avec $C_2 = 3C_1$ ; $S_2O_8^{2-}$ est limitant et $[S_2O_8^{2-}]_0 = \dfrac{C_1}{2}$. L'avancement volumique final vaut $y_f = 20\ \text{mmol/L}$ (réaction totale). Que vaut $C_1$ ?`, r`$4 \times 10^{-2}\ \text{mol/L}$`, [[r`$2 \times 10^{-2}\ \text{mol/L}$`, "C-VOLUME"], [r`$1 \times 10^{-2}\ \text{mol/L}$`, "C-VOLUME"], [r`$1{,}2 \times 10^{-1}\ \text{mol/L}$`, "C-CALCUL"]],
      r`$S_2O_8^{2-}$ limitant : $[S_2O_8^{2-}]_0 = y_f = 2 \times 10^{-2}\ \text{mol/L}$, donc $C_1 = 2 \times 2 \times 10^{-2} = 4 \times 10^{-2}\ \text{mol/L}$. $1{,}2 \times 10^{-1}$ est $C_2$.`, "bac-d-2023-sn-pc-ex2"),
    q("cin-4-02", 4, r`La tangente à la courbe d'avancement volumique $y(t)$ en $t = 20\ \text{min}$ passe par $(0\,;5\ \text{mmol/L})$ et $(40\ \text{min}\,;20\ \text{mmol/L})$. Que vaut la vitesse volumique à cette date ?`, r`$3{,}75 \times 10^{-4}\ \text{mol·L}^{-1}\text{·min}^{-1}$`, [[r`$5 \times 10^{-4}\ \text{mol·L}^{-1}\text{·min}^{-1}$`, "C-TANGENTE"], [r`$1{,}25 \times 10^{-4}\ \text{mol·L}^{-1}\text{·min}^{-1}$`, "C-TANGENTE"], [r`$3{,}75 \times 10^{-1}\ \text{mol·L}^{-1}\text{·min}^{-1}$`, "C-UNITE"]],
      r`$v_v = \dfrac{(20 - 5) \times 10^{-3}}{40 - 0} = 3{,}75 \times 10^{-4}\ \text{mol·L}^{-1}\text{·min}^{-1}$ (les mmol/L sont convertis en mol/L).`, "bac-d-2023-sn-pc-ex2"),
    q("cin-4-03", 4, r`Même mélange de $V = 40\ \text{mL}$ : à $t = 20\ \text{min}$, $v_v = 3{,}75 \times 10^{-4}\ \text{mol·L}^{-1}\text{·min}^{-1}$. Que vaut la vitesse de disparition des ions $I^-$ ?`, r`$3 \times 10^{-5}\ \text{mol/min}$`, [[r`$1{,}5 \times 10^{-5}\ \text{mol/min}$`, "C-STOECHIO"], [r`$7{,}5 \times 10^{-4}\ \text{mol/min}$`, "C-VOLUME"], [r`$9{,}4 \times 10^{-3}\ \text{mol/min}$`, "C-VOLUME"]],
      r`$v = V\,v_v = 0{,}040 \times 3{,}75 \times 10^{-4} = 1{,}5 \times 10^{-5}\ \text{mol/min}$, puis $2v = 3 \times 10^{-5}\ \text{mol/min}$ pour $I^-$.`, "bac-d-2023-sn-pc-ex2"),
    q("cin-4-04", 4, r`$40\ \text{mL}$ de peroxodisulfate et $60\ \text{mL}$ d'iodure, tous deux à $0{,}2\ \text{mol/L}$ ; $I^-$ est limitant. Pour lire $t_{1/2}$ sur la courbe $[I_2] = f(t)$, quelle valeur de $[I_2]$ faut-il chercher ?`, r`$3 \times 10^{-2}\ \text{mol/L}$`, [[r`$6 \times 10^{-2}\ \text{mol/L}$`, "C-DEMI"], [r`$4 \times 10^{-2}\ \text{mol/L}$`, "C-LIMITANT"], [r`$3 \times 10^{-3}\ \text{mol/L}$`, "C-VOLUME"]],
      r`$x_{max} = \frac{1{,}2 \times 10^{-2}}{2} = 6 \times 10^{-3}\ \text{mol}$, donc $[I_2]_f = \frac{6 \times 10^{-3}}{0{,}1} = 6 \times 10^{-2}\ \text{mol/L}$ ; on cherche la moitié, $3 \times 10^{-2}\ \text{mol/L}$.`, "bac-d-2024-sn-pc-ex3"),
    q("cin-4-05", 4, r`On recommence l'expérience avec des solutions plus concentrées, à la même température. Que devient la réaction ?`, r`Plus rapide, avec un $t_{1/2}$ plus court`, [[r`Plus rapide, avec un $t_{1/2}$ plus long`, "C-FACTEUR"], [r`Plus lente, car il y a plus de réactifs à consommer`, "C-FACTEUR"], [r`Inchangée : seule la température agit sur la vitesse`, "C-FACTEUR"]],
      r`La concentration des réactifs est un facteur cinétique, comme la température : plus de chocs efficaces, donc une réaction plus rapide.`, "bac-d-2024-sn-pc-ex3"),

    // ─── Niveau 5 : type bac C ──────────────────────────────────────────
    q("cin-5-01", 5, r`$n_0(I^-) = 5 \times 10^{-3}\ \text{mol}$, $n_0(S_2O_8^{2-}) = 5 \times 10^{-5}\ \text{mol}$ ; la courbe $x(t)$ atteint un palier à $50 \times 10^{-6}\ \text{mol}$. Que conclure ?`, r`$x_f = x_{max} = 5 \times 10^{-5}\ \text{mol}$ : la réaction est totale`, [[r`$x_{max} = 2{,}5 \times 10^{-3}\ \text{mol}$ : la réaction est limitée`, "C-LIMITANT"], [r`$x_{max} = 5 \times 10^{-3}\ \text{mol}$ : $\tau_f = 1\ \%$`, "C-LIMITANT"], [r`$\tau_f = 0{,}5$ : la réaction est limitée`, "C-TAUX"]],
      r`$S_2O_8^{2-}$ est limitant, $x_{max} = 5 \times 10^{-5}\ \text{mol} = x_f$ : $\tau_f = 1$, la réaction est totale.`, "bac-c-2022-sc-pc-ex1"),
    q("cin-5-02", 5, r`La tangente à la courbe $x(t)$ en $t = 10\ \text{min}$ passe par $(0\,;15 \times 10^{-6}\ \text{mol})$ et $(33\ \text{min}\,;60 \times 10^{-6}\ \text{mol})$. Que vaut la vitesse de la réaction à cette date ?`, r`$\approx 1{,}36 \times 10^{-6}\ \text{mol/min}$`, [[r`$\approx 1{,}82 \times 10^{-6}\ \text{mol/min}$`, "C-TANGENTE"], [r`$4{,}5 \times 10^{-5}\ \text{mol/min}$`, "C-TANGENTE"], [r`$\approx 2{,}73 \times 10^{-6}\ \text{mol/min}$`, "C-STOECHIO"]],
      r`$v = \dfrac{(60 - 15) \times 10^{-6}}{33 - 0} \approx 1{,}36 \times 10^{-6}\ \text{mol/min}$. $2{,}73 \times 10^{-6}$ est la vitesse de disparition de $I^-$.`, "bac-c-2022-sc-pc-ex1"),
    q("cin-5-03", 5, r`Même expérience : $v \approx 1{,}36 \times 10^{-6}\ \text{mol/min}$ à $t = 10\ \text{min}$, pour ${BILAN}. Que vaut la vitesse de disparition des ions iodure ?`, r`$\approx 2{,}73 \times 10^{-6}\ \text{mol/min}$`, [[r`$\approx 1{,}36 \times 10^{-6}\ \text{mol/min}$`, "C-STOECHIO"], [r`$\approx 6{,}8 \times 10^{-7}\ \text{mol/min}$`, "C-STOECHIO"], [r`$\approx 1{,}36 \times 10^{-3}\ \text{mol/min}$`, "C-UNITE"]],
      r`$n(I^-) = n_0 - 2x$ : $v_{I^-} = 2v \approx 2{,}73 \times 10^{-6}\ \text{mol/min}$.`, "bac-c-2022-sc-pc-ex1"),
    q("cin-5-04", 5, r`$V = 400\ \text{mL}$ de peroxodisulfate à $1{,}5 \times 10^{-2}\ \text{mol/L}$ et $V' = 500\ \text{mL}$ d'iodure. La tangente à $[I_2] = f(t)$ en $t = 15\ \text{min}$ passe par $(0\,;1{,}5\ \text{mmol/L})$ et $(45\ \text{min}\,;6\ \text{mmol/L})$. Que vaut la vitesse de la réaction ?`, r`$9 \times 10^{-5}\ \text{mol/min}$`, [[r`$1 \times 10^{-4}\ \text{mol/min}$`, "C-VOLUME"], [r`$4 \times 10^{-5}\ \text{mol/min}$`, "C-VOLUME"], [r`$1{,}1 \times 10^{-4}\ \text{mol/min}$`, "C-VOLUME"]],
      r`$v_v = \dfrac{6 - 1{,}5}{45} = 0{,}1\ \text{mmol·L}^{-1}\text{·min}^{-1} = 10^{-4}\ \text{mol·L}^{-1}\text{·min}^{-1}$, puis $v = v_v \times (V + V') = 10^{-4} \times 0{,}9 = 9 \times 10^{-5}\ \text{mol/min}$.`, "bac-c-2024-sn-pc-ex3"),
    q("cin-5-05", 5, r`Même mélange ($400\ \text{mL}$ à $1{,}5 \times 10^{-2}\ \text{mol/L}$ de peroxodisulfate, volume total $900\ \text{mL}$). À $t = 40\ \text{min}$, $[I_2] = 5 \times 10^{-3}\ \text{mol/L}$. Que vaut $[S_2O_8^{2-}]$ ?`, r`$\approx 1{,}67 \times 10^{-3}\ \text{mol/L}$`, [[r`$1{,}0 \times 10^{-2}\ \text{mol/L}$`, "C-VOLUME"], [r`$\approx 6{,}67 \times 10^{-3}\ \text{mol/L}$`, "C-CALCUL"], [r`$\approx 4{,}17 \times 10^{-3}\ \text{mol/L}$`, "C-STOECHIO"]],
      r`$[S_2O_8^{2-}] = \dfrac{CV}{V + V'} - [I_2] = \dfrac{1{,}5 \times 10^{-2} \times 0{,}4}{0{,}9} - 5 \times 10^{-3} \approx 6{,}67 \times 10^{-3} - 5 \times 10^{-3} \approx 1{,}67 \times 10^{-3}\ \text{mol/L}$.`, "bac-c-2024-sn-pc-ex3"),
  ],
  exercices,
};
