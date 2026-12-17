/**
 * Banque « bac blanc quotidien » : Acides, bases et pH (physique-chimie, bac C et D).
 *
 * Banque DE DÉPART (voir complexes.ts). Niveau 4 : annales de bac D ;
 * niveau 5 : annales de bac C. Réponses recalculées par
 * scripts/qcm_checks/acides_bases.py.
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

const CINQ = r`Cinq solutions à $10^{-3}\ \text{mol/L}$ : $NaCl$, $NaOH$, $HNO_3$, acide benzoïque $C_6H_5COOH$ et méthylamine $CH_3NH_2$. Leurs pH mesurés sont $3$ ; $10{,}81$ ; $11$ ; $7$ ; $3{,}65$.`;

const exercices: ExerciceEcrit[] = [
  {
    id: "ph-ecrit-01",
    titre: "Identifier des solutions par leur pH",
    source: "bac-d-2024-sc-pc-ex2",
    difficulte: 1,
    enonce: r`${CINQ}

**1.** Attribuer chaque pH à sa solution, en justifiant.

**2.** Calculer les concentrations des espèces présentes dans la solution d'acide benzoïque et en déduire le $pK_a$ du couple $C_6H_5COOH/C_6H_5COO^-$.

**3.** On mélange $10\ \text{mL}$ d'acide nitrique avec $10\ \text{mL}$ de chlorure de sodium. Calculer le pH du mélange.

**4.** Quel volume de soude faut-il ajouter à $10\ \text{cm}^3$ d'acide benzoïque pour obtenir une solution tampon ? Quel est son pH ?`,
    corrige: r`**1.** Acide fort : $pH = -\log C = 3$ ($HNO_3$). Base forte : $pH = 14 + \log C = 11$ ($NaOH$). $NaCl$ est neutre : $7$. L'acide faible a un pH plus grand que 3 : $3{,}65$ (acide benzoïque) ; la base faible un pH plus petit que 11 : $10{,}81$ (méthylamine).

**2.** $[H_3O^+] = 10^{-3{,}65} \approx 2{,}24 \times 10^{-4}\ \text{mol/L}$ ; $[OH^-] = 10^{-10{,}35}$, négligeable. Électroneutralité : $[C_6H_5COO^-] \approx 2{,}24 \times 10^{-4}\ \text{mol/L}$. Conservation : $[C_6H_5COOH] \approx 10^{-3} - 2{,}24 \times 10^{-4} = 7{,}76 \times 10^{-4}\ \text{mol/L}$.
$pK_a = pH - \log\dfrac{[C_6H_5COO^-]}{[C_6H_5COOH]} \approx 3{,}65 + 0{,}54 \approx 4{,}2$.

**3.** $NaCl$ ne fait que diluer : $[H_3O^+] = \dfrac{10^{-3} \times 10}{20} = 5 \times 10^{-4}\ \text{mol/L}$, $pH \approx 3{,}3$.

**4.** Demi-neutralisation : $CV_B = \dfrac{CV_D}{2}$, d'où $V_B = 5\ \text{cm}^3$. Alors $[C_6H_5COO^-] = [C_6H_5COOH]$ et $pH = pK_a \approx 4{,}2$.`,
    bareme: [
      { question: "1", critere: "Formules acide fort / base forte, comparaison pour les faibles", points: 1.5 },
      { question: "2", critere: "Électroneutralité, conservation, pKa ≈ 4,2", points: 1.5 },
      { question: "3", critere: "Dilution par 2 et pH ≈ 3,3", points: 1 },
      { question: "4", critere: "Demi-équivalence : 5 cm³, pH = pKa", points: 1 },
    ],
    relu: false,
  },
  {
    id: "ph-ecrit-02",
    titre: "Acide fort ou acide faible ? Dosage et tampon",
    source: "bac-d-2026-sc-pc-ex2",
    difficulte: 2,
    enonce: r`Deux solutions $S_1$ (acide $A_1H$) et $S_2$ (acide $A_2H$) ont pour pH $pH_1 = 1$ et $pH_2 = 2{,}55$. On dose $V_a = 20\ \text{mL}$ de chacune par la soude à $C_B = 5 \times 10^{-2}\ \text{mol/L}$ : $V_{E1} = 40\ \text{mL}$ et $V_{E2} = 20\ \text{mL}$.

**1.** Calculer $C_1$ et $C_2$.

**2.** Dire, en justifiant, quel acide est fort et lequel est faible. Écrire leurs équations de dissolution.

**3.** Calculer le $pK_a$ du couple de l'acide faible.

**4.** Calculer les volumes d'acide faible $V_A$ et de soude $V_B$ à mélanger pour préparer $90\ \text{mL}$ de solution tampon.`,
    corrige: r`**1.** $CV_a = C_BV_E$ : $C_1 = \dfrac{0{,}05 \times 40}{20} = 0{,}1\ \text{mol/L}$ ; $C_2 = \dfrac{0{,}05 \times 20}{20} = 0{,}05\ \text{mol/L}$.

**2.** $-\log C_1 = 1 = pH_1$ : $A_1H$ est totalement dissocié, il est fort ($A_1H + H_2O \rightarrow A_1^- + H_3O^+$). $-\log C_2 \approx 1{,}3 < 2{,}55$ : $A_2H$ est partiellement dissocié, il est faible ($A_2H + H_2O \rightleftharpoons A_2^- + H_3O^+$).

**3.** $[H_3O^+] = 10^{-2{,}55} \approx 2{,}82 \times 10^{-3}\ \text{mol/L} = [A_2^-]$ ; $[A_2H] = C_2 - [H_3O^+]$.
$K_a = \dfrac{(2{,}82 \times 10^{-3})^2}{0{,}05 - 2{,}82 \times 10^{-3}} \approx 1{,}7 \times 10^{-4}$, $pK_a \approx 3{,}8$.

**4.** Demi-équivalence : $C_BV_B = \dfrac{C_2V_A}{2}$, soit $V_A = 2V_B$. Avec $V_A + V_B = 90\ \text{mL}$ : $V_A = 60\ \text{mL}$, $V_B = 30\ \text{mL}$.`,
    bareme: [
      { question: "1", critere: "Relation à l'équivalence et deux concentrations", points: 1 },
      { question: "2", critere: "Comparaison pH / −log C ; flèche simple ou double", points: 1.5 },
      { question: "3", critere: "Ka avec [A⁻] = [H3O⁺] et [AH] = C − [H3O⁺]", points: 1.5 },
      { question: "4", critere: "VA = 2VB et somme 90 mL", points: 1 },
    ],
    relu: false,
  },
  {
    id: "ph-ecrit-03",
    titre: "Dilution, dosage et choix de l'indicateur",
    source: "bac-c-2023-sc-pc-ex3",
    difficulte: 3,
    enonce: r`À $25\ ^\circ\text{C}$, $pK_a(C_2H_5COOH/C_2H_5COO^-) = 4{,}9$. On dissout $1{,}11\ \text{g}$ d'acide propanoïque ($M = 74\ \text{g/mol}$) dans $150\ \text{mL}$ d'eau : la solution $S_0$ a $pH = 2{,}45$.

**1.** Montrer que l'acide propanoïque est faible.

**2.** On ajoute un volume $V_e$ d'eau à $100\ \text{mL}$ de $S_0$ : la solution $S$ obtenue a $pH = 3$. Calculer les concentrations des espèces présentes dans $S$, la concentration $C$ de $S$, puis $V_e$.

**3.** On dose $100\ \text{mL}$ de $S$ par la soude à $C_b = 0{,}2\ \text{mol/L}$. Calculer la concentration $C'$ de la base conjuguée à l'équivalence, puis le pH à l'équivalence avec $pH = \frac12(pK_a + pK_e + \log C')$. Le bleu de bromothymol (zone de virage $6$ à $7{,}6$) convient-il ?`,
    corrige: r`**1.** $C_0 = \dfrac{1{,}11}{74 \times 0{,}150} = 0{,}1\ \text{mol/L}$ : $-\log C_0 = 1 < 2{,}45$, l'acide n'est pas totalement dissocié, il est faible.

**2.** $[H_3O^+] = 10^{-3}$ ; $[OH^-] = 10^{-11}$ ; $[C_2H_5COO^-] \approx 10^{-3}$ ; $[C_2H_5COOH] = \dfrac{10^{-3} \times 10^{-3}}{10^{-4{,}9}} = 10^{-1{,}1} \approx 7{,}94 \times 10^{-2}\ \text{mol/L}$.
$C \approx 7{,}94 \times 10^{-2} + 10^{-3} \approx 8 \times 10^{-2}\ \text{mol/L}$. Dilution : $V_e = 100\left(\dfrac{0{,}1}{0{,}08} - 1\right) = 25\ \text{mL}$.

**3.** $V_{bE} = \dfrac{0{,}08 \times 100}{0{,}2} = 40\ \text{mL}$ ; $C' = \dfrac{8 \times 10^{-3}}{0{,}140} \approx 5{,}7 \times 10^{-2}\ \text{mol/L}$.
$pH_E = \frac12(4{,}9 + 14 + \log 5{,}7 \times 10^{-2}) \approx 8{,}8$ : la solution est basique. $8{,}8$ n'est pas dans $[6\,;7{,}6]$ : le BBT ne convient pas, il faut la phénolphtaléine ($8{,}2$ à $10$).`,
    bareme: [
      { question: "1", critere: "Concentration C0 et comparaison avec le pH", points: 1 },
      { question: "2", critere: "Espèces, [acide] par Ka, C et volume d'eau", points: 2 },
      { question: "3", critere: "Volume équivalent, C', pH ≈ 8,8 et choix de l'indicateur", points: 2 },
    ],
    relu: false,
  },
];

export const ACIDES_BASES: ChapitreBanque = {
  id: "acides-bases",
  nom: "Acides, bases et pH",
  matiere: "pc",
  series: "C et D",
  filieres: ["C", "D"],
  niveaux: {
    1: { titre: "Cours", description: "pH des acides et bases forts, Ka et pKa, solution tampon." },
    2: { titre: "Méthode", description: "Fort ou faible, calcul du pKa, dosage, dilution, tampon." },
    3: { titre: "Exemple corrigé", description: "Trouver l'étape fausse dans une correction." },
    4: { titre: "Type bac D", description: "Exercices acido-basiques des annales de bac D." },
    5: { titre: "Type bac C", description: "Exercices acido-basiques des annales de bac C." },
  },
  erreurs: [
    { id: "P-FORT", nom: "pH d'un acide ou d'une base forte faux", conseil: r`Acide fort : $pH = -\log C$ ; base forte : $pH = 14 + \log C$ (à $25\ ^\circ\text{C}$).` },
    { id: "P-FAIBLE", nom: "Fort et faible confondus", conseil: r`Si $pH > -\log C$, l'acide n'est pas totalement dissocié : il est faible. Sa réaction avec l'eau s'écrit avec $\rightleftharpoons$.` },
    { id: "P-KA", nom: "Expression de Ka fausse", conseil: r`$K_a = \dfrac{[A^-][H_3O^+]}{[AH]}$ : base et $H_3O^+$ en haut, acide en bas, jamais l'eau.` },
    { id: "P-HENDERSON", nom: "Relation pH / pKa inversée", conseil: r`$pH = pK_a + \log\dfrac{[A^-]}{[AH]}$ : la BASE au numérateur.` },
    { id: "P-EQUIVALENCE", nom: "Équivalence mal exploitée", conseil: r`À l'équivalence : $C_aV_a = C_bV_{bE}$. Pour un acide faible dosé par la soude, le pH à l'équivalence est supérieur à 7.` },
    { id: "P-DILUTION", nom: "Dilution mal comptée", conseil: r`Diluer $k$ fois divise la concentration par $k$ : $C_{mère} = k \times C_{fille}$.` },
    { id: "P-TAMPON", nom: "Tampon et demi-équivalence confondus", conseil: r`À la demi-équivalence, $[A^-] = [AH]$ et $pH = pK_a$ : c'est la solution tampon.` },
    { id: "P-LOG", nom: "Erreur de logarithme", conseil: r`$pH = -\log[H_3O^+]$ et $[H_3O^+] = 10^{-pH}$ : attention au signe.` },
    { id: "P-CALCUL", nom: "Erreur de calcul", conseil: "Refaire le calcul ligne par ligne." },
  ],
  qcm: [
    // ─── Niveau 1 : cours ────────────────────────────────────────────────
    q("ph-1-01", 1, r`Quelle est la constante d'acidité du couple $NH_4^+/NH_3$ ?`, r`$K_a = \dfrac{[NH_3][H_3O^+]}{[NH_4^+]}$`, [[r`$K_a = \dfrac{[H_3O^+][NH_4^+]}{[NH_3][H_2O]}$`, "P-KA"], [r`$K_a = \dfrac{[H_3O^+][NH_4^+]}{[NH_3]}$`, "P-KA"], [r`$K_a = \dfrac{[NH_4^+]}{[NH_3][H_3O^+]}$`, "P-KA"]],
      r`La base conjuguée et $H_3O^+$ au numérateur, l'acide au dénominateur ; l'eau, solvant, n'apparaît pas.`, "bac-d-2023-sn-pc-ex1"),
    q("ph-1-02", 1, r`Quel est le pH d'une solution d'acide nitrique (acide fort) à $10^{-3}\ \text{mol/L}$ ?`, r`$3$`, [[r`$11$`, "P-FORT"], [r`$-3$`, "P-LOG"], [r`$1{,}5$`, "P-FAIBLE"]],
      r`Un acide fort est totalement dissocié : $[H_3O^+] = C$ et $pH = -\log 10^{-3} = 3$.`),
    q("ph-1-03", 1, r`À $25\ ^\circ\text{C}$, une solution aqueuse de $pH = 9$ est :`, r`basique`, [[r`acide`, "P-FORT"], [r`neutre`, "P-FORT"], [r`impossible à classer sans sa concentration`, "P-LOG"]],
      r`À $25\ ^\circ\text{C}$, la neutralité est à $pH = 7$ ; au-dessus, $[OH^-] > [H_3O^+]$ : la solution est basique.`),
    q("ph-1-04", 1, r`On obtient une solution tampon à la demi-équivalence du dosage d'un acide faible par une base forte. Que vaut son pH ?`, r`$pK_a$`, [[r`$7$`, "P-TAMPON"], [r`$\dfrac{pK_a}{2}$`, "P-TAMPON"], [r`$14 - pK_a$`, "P-TAMPON"]],
      r`À la demi-équivalence, $[A^-] = [AH]$, donc $pH = pK_a + \log 1 = pK_a$. Ce pH varie peu par dilution ou ajout modéré d'acide ou de base.`),
    q("ph-1-05", 1, r`Pour un acide faible peu dissocié de concentration $C$, quelle relation donne le pH ?`, r`$pH = \dfrac12(pK_a - \log C)$`, [[r`$pH = \dfrac12(pK_a + \log C)$`, "P-LOG"], [r`$pH = 2(pK_a + \log C)$`, "P-FAIBLE"], [r`$pH = pK_a - \log C$`, "P-FAIBLE"]],
      r`$[A^-] \approx [H_3O^+]$ et $[AH] \approx C$ : $K_a = \dfrac{[H_3O^+]^2}{C}$, d'où $2\,pH = pK_a - \log C$.`, "bac-d-2024-sn-pc-ex1"),

    // ─── Niveau 2 : méthode ─────────────────────────────────────────────
    q("ph-2-01", 2, r`On dose $V_a = 20\ \text{mL}$ d'un acide par la soude à $C_b = 0{,}1\ \text{mol/L}$ ; l'équivalence est obtenue pour $V_{bE} = 12\ \text{mL}$. Que vaut la concentration de l'acide ?`, r`$0{,}06\ \text{mol/L}$`, [[r`$\approx 0{,}17\ \text{mol/L}$`, "P-EQUIVALENCE"], [r`$0{,}1\ \text{mol/L}$`, "P-EQUIVALENCE"], [r`$0{,}6\ \text{mol/L}$`, "P-CALCUL"]],
      r`$C_aV_a = C_bV_{bE}$ : $C_a = \dfrac{0{,}1 \times 12}{20} = 0{,}06\ \text{mol/L}$.`),
    q("ph-2-02", 2, r`Une solution d'un acide $AH$ à $10^{-2}\ \text{mol/L}$ a un pH de $3{,}4$. L'acide est :`, r`faible, car $pH > -\log C = 2$`, [[r`fort, car $pH < 7$`, "P-FAIBLE"], [r`fort, car $pH = -\log C$`, "P-FAIBLE"], [r`faible, car $pH < 7$`, "P-FAIBLE"]],
      r`S'il était fort, on aurait $pH = -\log 10^{-2} = 2$. Le pH est plus grand : $[H_3O^+] < C$, l'acide n'est que partiellement dissocié.`),
    q("ph-2-03", 2, r`Même solution ($C = 10^{-2}\ \text{mol/L}$, $pH = 3{,}4$). Que vaut le $pK_a$ du couple $AH/A^-$ ?`, r`$\approx 4{,}8$`, [[r`$3{,}4$`, "P-TAMPON"], [r`$6{,}8$`, "P-LOG"], [r`$1{,}4$`, "P-LOG"]],
      r`$[A^-] \approx [H_3O^+] = 10^{-3{,}4}$, $[AH] = C - 10^{-3{,}4}$ : $K_a = \dfrac{10^{-6{,}8}}{10^{-2} - 10^{-3{,}4}} \approx 1{,}6 \times 10^{-5}$, soit $pK_a \approx 4{,}8$ (ou $pK_a \approx 2\,pH + \log C$).`),
    q("ph-2-04", 2, r`On mélange $10\ \text{mL}$ d'acide nitrique à $10^{-3}\ \text{mol/L}$ et $10\ \text{mL}$ de chlorure de sodium à $10^{-3}\ \text{mol/L}$. Quel est le pH du mélange ?`, r`$\approx 3{,}3$`, [[r`$3$`, "P-DILUTION"], [r`$7$`, "P-FORT"], [r`$\approx 2{,}7$`, "P-LOG"]],
      r`$NaCl$ est neutre, il dilue seulement : $[H_3O^+] = \dfrac{10^{-3} \times 10}{20} = 5 \times 10^{-4}\ \text{mol/L}$, $pH = -\log(5 \times 10^{-4}) \approx 3{,}3$.`, "bac-d-2024-sc-pc-ex2"),
    q("ph-2-05", 2, r`Avec un acide faible à $0{,}1\ \text{mol/L}$ et de la soude à $0{,}1\ \text{mol/L}$, on veut $30\ \text{mL}$ de solution tampon de $pH = pK_a$. Quels volumes mélanger ?`, r`$20\ \text{mL}$ d'acide et $10\ \text{mL}$ de soude`, [[r`$15\ \text{mL}$ d'acide et $15\ \text{mL}$ de soude`, "P-TAMPON"], [r`$10\ \text{mL}$ d'acide et $20\ \text{mL}$ de soude`, "P-TAMPON"], [r`$20\ \text{mL}$ d'acide et $20\ \text{mL}$ de soude`, "P-CALCUL"]],
      r`À la demi-équivalence, la soude transforme la moitié de l'acide : $C_bV_B = \dfrac{C_aV_A}{2}$, donc $V_A = 2V_B$, et $V_A + V_B = 30\ \text{mL}$.`),

    // ─── Niveau 3 : exemple corrigé ─────────────────────────────────────
    q("ph-3-01", 3, r`Un élève calcule le pH d'une solution de soude à $10^{-3}\ \text{mol/L}$ : « $pH = -\log 10^{-3} = 3$ ». Quel est le bon pH ?`, r`$11$`, [[r`$3$`, "P-FORT"], [r`$17$`, "P-LOG"], [r`$7$`, "P-FORT"]],
      r`Pour une base forte, $[OH^-] = C$ : $[H_3O^+] = \dfrac{10^{-14}}{10^{-3}} = 10^{-11}$, donc $pH = 14 + \log C = 11$.`),
    q("ph-3-02", 3, r`Acide benzoïque à $10^{-3}\ \text{mol/L}$, $pH = 3{,}65$. Un élève écrit $[C_6H_5COO^-] = C = 10^{-3}\ \text{mol/L}$. Quelle est la bonne valeur ?`, r`$\approx 2{,}24 \times 10^{-4}\ \text{mol/L}$`, [[r`$10^{-3}\ \text{mol/L}$`, "P-FAIBLE"], [r`$\approx 7{,}76 \times 10^{-4}\ \text{mol/L}$`, "P-CALCUL"], [r`$\approx 4{,}5 \times 10^{-11}\ \text{mol/L}$`, "P-LOG"]],
      r`L'acide est faible : électroneutralité avec $[OH^-]$ négligeable, $[C_6H_5COO^-] \approx [H_3O^+] = 10^{-3{,}65} \approx 2{,}24 \times 10^{-4}\ \text{mol/L}$.`, "bac-c-2024-sc-pc-ex3"),
    q("ph-3-03", 3, r`Pour un acide faible $A_2H$, un élève écrit : « $A_2H + H_2O \rightarrow A_2^- + H_3O^+$ ». Que faut-il corriger ?`, r`Il faut une double flèche $\rightleftharpoons$ : la réaction est limitée`, [[r`Rien : tous les acides réagissent totalement avec l'eau`, "P-FAIBLE"], [r`Il faut écrire $OH^-$ à la place de $H_3O^+$`, "P-KA"], [r`Il faut retirer l'eau de l'équation`, "P-KA"]],
      r`Un acide faible n'est que partiellement dissocié : sa réaction avec l'eau aboutit à un équilibre.`, "bac-d-2026-sc-pc-ex2"),
    q("ph-3-04", 3, r`À l'équivalence du dosage d'un acide faible par la soude, un élève annonce $pH = 7$. Qu'en est-il ?`, r`$pH > 7$, car la solution contient la base conjuguée $A^-$`, [[r`$pH = 7$, car on a mélangé autant d'acide que de base`, "P-EQUIVALENCE"], [r`$pH < 7$, car l'acide est faible`, "P-FAIBLE"], [r`$pH = pK_a$`, "P-TAMPON"]],
      r`À l'équivalence, tout $AH$ est devenu $A^-$, une base faible : la solution est basique. $pH = pK_a$ correspond à la demi-équivalence.`, "bac-c-2023-sc-pc-ex3"),
    q("ph-3-05", 3, r`$pK_a = 4{,}2$ et $[A^-] = 2[AH]$. Un élève écrit $pH = pK_a + \log\dfrac{[AH]}{[A^-]}$. Quel est le bon pH ?`, r`$\approx 4{,}5$`, [[r`$\approx 3{,}9$`, "P-HENDERSON"], [r`$4{,}2$`, "P-TAMPON"], [r`$8{,}4$`, "P-CALCUL"]],
      r`$pH = pK_a + \log\dfrac{[A^-]}{[AH]} = 4{,}2 + \log 2 \approx 4{,}5$. Plus il y a de base, plus le pH est grand.`),

    // ─── Niveau 4 : type bac D ──────────────────────────────────────────
    q("ph-4-01", 4, r`${CINQ} Quel pH correspond à la méthylamine ?`, r`$10{,}81$`, [[r`$11$`, "P-FORT"], [r`$3{,}65$`, "P-FAIBLE"], [r`$7$`, "P-FORT"]],
      r`La base forte $NaOH$ donne $14 + \log 10^{-3} = 11$. La méthylamine, base faible à la même concentration, donne un pH plus petit que 11 mais plus grand que 7.`, "bac-d-2024-sc-pc-ex2"),
    q("ph-4-02", 4, r`Acide benzoïque à $10^{-3}\ \text{mol/L}$, $pH = 3{,}65$. Que vaut le $pK_a$ du couple $C_6H_5COOH/C_6H_5COO^-$ ?`, r`$\approx 4{,}2$`, [[r`$3{,}65$`, "P-TAMPON"], [r`$3$`, "P-FORT"], [r`$7{,}3$`, "P-LOG"]],
      r`$[C_6H_5COO^-] \approx 2{,}24 \times 10^{-4}$, $[C_6H_5COOH] \approx 7{,}76 \times 10^{-4}$ : $pK_a = 3{,}65 - \log\dfrac{2{,}24}{7{,}76} \approx 4{,}2$.`, "bac-d-2024-sc-pc-ex2"),
    q("ph-4-03", 4, r`Soude et acide nitrique ont la même concentration $10^{-3}\ \text{mol/L}$. Quelle relation entre les volumes $V_B$ (soude) et $V_C$ (acide) donne un mélange de $pH = 7$ ?`, r`$V_B = V_C$`, [[r`$V_B = 2V_C$`, "P-EQUIVALENCE"], [r`$V_B = \dfrac{V_C}{2}$`, "P-TAMPON"], [r`Aucune : le mélange reste toujours acide`, "P-FORT"]],
      r`Acide fort et base forte : $pH = 7$ à l'équivalence, $CV_C = CV_B$, donc $V_B = V_C$.`, "bac-d-2024-sc-pc-ex2"),
    q("ph-4-04", 4, r`Avec $10\ \text{cm}^3$ d'acide benzoïque et de la soude, tous deux à $10^{-3}\ \text{mol/L}$, on veut une solution tampon. Quel volume de soude ajouter, et quel pH obtient-on ($pK_a \approx 4{,}2$) ?`, r`$5\ \text{cm}^3$, $pH \approx 4{,}2$`, [[r`$10\ \text{cm}^3$, $pH = 7$`, "P-TAMPON"], [r`$5\ \text{cm}^3$, $pH = 7$`, "P-TAMPON"], [r`$20\ \text{cm}^3$, $pH \approx 4{,}2$`, "P-EQUIVALENCE"]],
      r`Demi-neutralisation : $CV_B = \dfrac{CV_D}{2}$, $V_B = 5\ \text{cm}^3$ ; alors $[A^-] = [AH]$ et $pH = pK_a$.`, "bac-d-2024-sc-pc-ex2"),
    q("ph-4-05", 4, r`$S_1$ : $C_1 = 0{,}1\ \text{mol/L}$, $pH_1 = 1$. $S_2$ : $C_2 = 0{,}05\ \text{mol/L}$, $pH_2 = 2{,}55$. Que conclure sur les acides $A_1H$ et $A_2H$ ?`, r`$A_1H$ est fort, $A_2H$ est faible`, [[r`Les deux sont forts`, "P-FAIBLE"], [r`$A_1H$ est faible, $A_2H$ est fort`, "P-FAIBLE"], [r`Les deux sont faibles`, "P-FAIBLE"]],
      r`$-\log C_1 = 1 = pH_1$ : dissociation totale. $-\log C_2 \approx 1{,}3 < 2{,}55$ : dissociation partielle.`, "bac-d-2026-sc-pc-ex2"),

    // ─── Niveau 5 : type bac C ──────────────────────────────────────────
    q("ph-5-01", 5, r`On dilue 40 fois une solution commerciale $S_0$ d'acide pour obtenir $S$. On dose $10\ \text{mL}$ de $S$ par la potasse à $0{,}1\ \text{mol/L}$ : équivalence à $10\ \text{mL}$. Que vaut $C_0$ ?`, r`$4\ \text{mol/L}$`, [[r`$2{,}5 \times 10^{-3}\ \text{mol/L}$`, "P-DILUTION"], [r`$0{,}1\ \text{mol/L}$`, "P-DILUTION"], [r`$0{,}4\ \text{mol/L}$`, "P-CALCUL"]],
      r`$C_A = \dfrac{0{,}1 \times 10}{10} = 0{,}1\ \text{mol/L}$ ; la solution mère est 40 fois plus concentrée : $C_0 = 40 \times 0{,}1 = 4\ \text{mol/L}$.`, "bac-c-2025-sn-pc-ex3"),
    q("ph-5-02", 5, r`$450\ \text{mg}$ d'un acide $C_nH_{2n+1}COOH$ sont dissous dans $500\ \text{mL}$ d'eau ; le dosage donne $C_A = 1{,}5 \times 10^{-2}\ \text{mol/L}$. Quel est cet acide ?`, r`L'acide éthanoïque ($M = 60\ \text{g/mol}$)`, [[r`L'acide méthanoïque ($M = 46\ \text{g/mol}$)`, "P-CALCUL"], [r`L'acide propanoïque ($M = 74\ \text{g/mol}$)`, "P-CALCUL"], [r`L'acide butanoïque ($M = 88\ \text{g/mol}$)`, "P-CALCUL"]],
      r`$M = \dfrac{m}{C_AV} = \dfrac{0{,}450}{1{,}5 \times 10^{-2} \times 0{,}5} = 60\ \text{g/mol}$ ; $14n + 46 = 60$ donne $n = 1$ : $CH_3COOH$.`, "bac-c-2022-sn-pc-ex2"),
    q("ph-5-03", 5, r`Même acide, $C_A = 1{,}5 \times 10^{-2}\ \text{mol/L}$ et $pH = 3{,}3$. On a $\dfrac{[RCOOH]}{[RCOO^-]} = C_A \cdot 10^{pH} - 1$. Que vaut le $pK_a$ ?`, r`$\approx 4{,}8$`, [[r`$\approx 1{,}8$`, "P-HENDERSON"], [r`$3{,}3$`, "P-TAMPON"], [r`$\approx 1{,}5$`, "P-CALCUL"]],
      r`$\dfrac{[RCOOH]}{[RCOO^-]} \approx 1{,}5 \times 10^{-2} \times 10^{3{,}3} - 1 \approx 28{,}9$, puis $pK_a = pH + \log\dfrac{[RCOOH]}{[RCOO^-]} \approx 3{,}3 + 1{,}46 \approx 4{,}8$.`, "bac-c-2022-sn-pc-ex2"),
    q("ph-5-04", 5, r`Solution d'acide propanoïque de $pH = 3$, avec $pK_a = 4{,}9$. Que vaut $[C_2H_5COOH]$ ?`, r`$\approx 7{,}9 \times 10^{-2}\ \text{mol/L}$`, [[r`$10^{-3}\ \text{mol/L}$`, "P-FAIBLE"], [r`$0{,}1\ \text{mol/L}$`, "P-DILUTION"], [r`$\approx 1{,}3 \times 10^{-5}\ \text{mol/L}$`, "P-KA"]],
      r`$[C_2H_5COO^-] \approx [H_3O^+] = 10^{-3}$, puis $[C_2H_5COOH] = \dfrac{[H_3O^+][C_2H_5COO^-]}{K_a} = \dfrac{10^{-6}}{10^{-4{,}9}} = 10^{-1{,}1} \approx 7{,}9 \times 10^{-2}\ \text{mol/L}$.`, "bac-c-2023-sc-pc-ex3"),
    q("ph-5-05", 5, r`On dose $100\ \text{mL}$ d'acide propanoïque à $8 \times 10^{-2}\ \text{mol/L}$ ($pK_a = 4{,}9$) par la soude à $0{,}2\ \text{mol/L}$. À l'équivalence, $pH = \frac12(pK_a + 14 + \log C')$. Quel pH, et le bleu de bromothymol (virage $6$ à $7{,}6$) convient-il ?`, r`$pH \approx 8{,}8$ : le BBT ne convient pas`, [[r`$pH = 7$ : le BBT convient`, "P-EQUIVALENCE"], [r`$pH \approx 8{,}8$ : le BBT convient`, "P-EQUIVALENCE"], [r`$pH = 4{,}9$ : le BBT ne convient pas`, "P-TAMPON"]],
      r`$V_{bE} = 40\ \text{mL}$, $C' = \dfrac{8 \times 10^{-3}}{0{,}140} \approx 5{,}7 \times 10^{-2}\ \text{mol/L}$, $pH \approx \frac12(18{,}9 - 1{,}24) \approx 8{,}8$, hors de la zone de virage du BBT.`, "bac-c-2023-sc-pc-ex3"),
  ],
  exercices,
};
