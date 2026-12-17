/**
 * Banque « bac blanc quotidien » : Chimie organique (physique-chimie, bac C et D).
 *
 * Banque DE DÉPART (voir complexes.ts). Niveau 4 : annales de bac D ;
 * niveau 5 : annales de bac C. Réponses recalculées par
 * scripts/qcm_checks/chimie_organique.py.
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

const PROPANOATE = r`On chauffe, en présence d'ions $H_3O^+$, $0{,}5\ \text{mol}$ d'acide propanoïque et $0{,}5\ \text{mol}$ de propan-2-ol. La quantité d'ester $n_E$ atteint un palier à $0{,}30\ \text{mol}$.`;
const C3H7OH = r`On mélange $0{,}5\ \text{mol}$ d'un acide $RCOOH$ et $0{,}5\ \text{mol}$ d'un alcool $C_3H_7OH$ avec quelques gouttes d'acide sulfurique, au bain-marie. La quantité d'ester tend vers $0{,}3\ \text{mol}$.`;

const exercices: ExerciceEcrit[] = [
  {
    id: "org-ecrit-01",
    titre: "Estérification : équilibre, rendement et vitesse",
    source: "bac-d-2022-sn-pc-ex1",
    difficulte: 1,
    enonce: r`${PROPANOATE} La tangente à la courbe $n_E(t)$ en $t = 3{,}5\ \text{h}$ passe par $(0\,;0{,}175\ \text{mol})$ et $(6{,}5\ \text{h}\,;0{,}35\ \text{mol})$.

**1.** Nommer la réaction et citer deux de ses caractéristiques.

**2.** Écrire l'équation avec les formules semi-développées et nommer l'ester $E$.

**3.** Donner la composition à l'équilibre, calculer $K$ et le rendement.

**4.** Calculer la vitesse de la réaction à $t = 3{,}5\ \text{h}$. Quel est le rôle des ions $H_3O^+$ ?

**5.** Quel réactif remplacerait l'acide pour obtenir le même ester par une réaction totale ?`,
    corrige: r`**1.** Estérification : lente, limitée, athermique.

**2.** $CH_3-CH_2-COOH + CH_3-CH(OH)-CH_3 \rightleftharpoons CH_3-CH_2-COO-CH(CH_3)-CH_3 + H_2O$ ; $E$ : propanoate de 1-méthyléthyle.

**3.** $n(E) = n(H_2O) = 0{,}3\ \text{mol}$ ; $n(\text{acide}) = n(\text{alcool}) = 0{,}2\ \text{mol}$. $K = \dfrac{0{,}3^2}{0{,}2^2} = 2{,}25$. Rendement $\dfrac{0{,}3}{0{,}5} = 60\ \%$, valeur habituelle pour un alcool secondaire.

**4.** $v = \dfrac{0{,}35 - 0{,}175}{6{,}5} \approx 2{,}7 \times 10^{-2}\ \text{mol/h}$. $H_3O^+$ est un catalyseur : il accélère la réaction sans être consommé ni changer l'équilibre.

**5.** Le chlorure de propanoyle $CH_3-CH_2-COCl$ (ou l'anhydride propanoïque) : réaction rapide et totale.`,
    bareme: [
      { question: "1-2", critere: "Nom, caractéristiques, équation et nom de l'ester", points: 1.5 },
      { question: "3", critere: "Composition à l'équilibre, K = 2,25 et rendement 60 %", points: 1.5 },
      { question: "4", critere: "Pente de la tangente ; rôle de catalyseur", points: 1 },
      { question: "5", critere: "Dérivé d'acide : chlorure d'acyle ou anhydride", points: 1 },
    ],
    relu: false,
  },
  {
    id: "org-ecrit-02",
    titre: "Retrouver un ester à partir de son hydrolyse",
    source: "bac-c-2024-sc-pc-ex2",
    difficulte: 2,
    enonce: r`**1.** Donner les formules semi-développées du méthanol, du butanal et de l'acide propanoïque. L'acide propanoïque réagit avec le méthanol pour donner $E$ : donner sa formule et son nom.

**2.** L'hydrolyse d'un ester $C$, de même formule brute que $E$, donne un acide $A$ et un alcool $B$ de formule brute $C_3H_8O$. L'oxydation ménagée de $B$ donne $B'$, qui réagit avec la DNPH et avec la liqueur de Fehling.
Identifier $B$, $B'$, puis $A$ et $C$.`,
    corrige: r`**1.** $CH_3-OH$ ; $CH_3-CH_2-CH_2-CHO$ ; $CH_3-CH_2-COOH$. $CH_3-CH_2-COOH + CH_3-OH \rightleftharpoons CH_3-CH_2-COO-CH_3 + H_2O$ : $E$ est le propanoate de méthyle, $C_4H_8O_2$.

**2.** $B'$ réagit avec la DNPH (groupe carbonyle) et avec la liqueur de Fehling : c'est un aldéhyde, donc $B$ est un alcool primaire. $B$ : $CH_3-CH_2-CH_2-OH$, propan-1-ol ; $B'$ : $CH_3-CH_2-CHO$, propanal.
$C$ a 4 atomes de carbone dont 3 viennent de l'alcool : l'acide n'en a qu'un. $A$ : $HCOOH$, acide méthanoïque ; $C$ : $HCOO-CH_2-CH_2-CH_3$, méthanoate de propyle.`,
    bareme: [
      { question: "1", critere: "Trois formules, équation d'estérification, nom de E", points: 2 },
      { question: "2", critere: "Tests DNPH + Fehling → aldéhyde → alcool primaire", points: 1.5 },
      { question: "2", critere: "Décompte des carbones : A et C", points: 1.5 },
    ],
    relu: false,
  },
  {
    id: "org-ecrit-03",
    titre: "Suivre une estérification par dosage de l'acide restant",
    source: "bac-d-2026-sc-pc-ex3",
    difficulte: 3,
    enonce: r`Des tubes contiennent chacun $n_0$ mol d'alcool $C_3H_7-OH$ et $n_0$ mol d'acide méthanoïque, au bain-marie à $80\ ^\circ\text{C}$. À diverses dates, on refroidit un tube et on dose l'acide restant par la soude à $C_B = 2\ \text{mol/L}$. Le volume équivalent $V_{BE}$ vaut $25\ \text{mL}$ à $t = 0$ et se stabilise à $10\ \text{mL}$. La tangente en $t = 20\ \text{min}$ passe par $(0\,;15\ \text{mL})$ et $(40\ \text{min}\,;7\ \text{mL})$.

**1.** Écrire l'équation de la réaction dans les tubes et celle du dosage.

**2.** Montrer que la quantité d'ester vaut $n_E(t) = n_0 - C_BV_{BE}$.

**3.** Déterminer $n_0$, $x_f$ et la constante d'équilibre. En déduire la classe, le nom de l'alcool et le nom de l'ester.

**4.** Montrer que $V_t = -C_B\dfrac{dV_{BE}}{dt}$ et calculer la vitesse à $t = 20\ \text{min}$.`,
    corrige: r`**1.** $HCOOH + C_3H_7OH \rightleftharpoons HCOOC_3H_7 + H_2O$ ; dosage : $HCOOH + OH^- \rightarrow HCOO^- + H_2O$.

**2.** Il reste $n_0 - n_E$ mol d'acide, dosées par $C_BV_{BE}$ : $n_E = n_0 - C_BV_{BE}$.

**3.** $n_0 = 2 \times 0{,}025 = 0{,}05\ \text{mol}$ ; $x_f = 0{,}05 - 2 \times 0{,}010 = 0{,}03\ \text{mol}$. $K = \dfrac{0{,}03^2}{0{,}02^2} = 2{,}25$ ; rendement $60\ \%$ : alcool secondaire, le propan-2-ol $CH_3-CH(OH)-CH_3$. Ester : $H-COO-CH(CH_3)-CH_3$, méthanoate de 1-méthyléthyle.

**4.** $V_t = \dfrac{dn_E}{dt} = -C_B\dfrac{dV_{BE}}{dt}$. Pente : $\dfrac{7 - 15}{40} = -0{,}2\ \text{mL/min}$, donc $V_t = 2 \times 0{,}2 \times 10^{-3} = 4 \times 10^{-4}\ \text{mol/min}$.`,
    bareme: [
      { question: "1", critere: "Deux équations", points: 1 },
      { question: "2", critere: "Bilan de matière sur l'acide", points: 1 },
      { question: "3", critere: "n0, xf, K, classe et noms", points: 2 },
      { question: "4", critere: "Dérivation et pente convertie en litres", points: 1 },
    ],
    relu: false,
  },
];

export const CHIMIE_ORGANIQUE: ChapitreBanque = {
  id: "chimie-organique",
  nom: "Chimie organique",
  matiere: "pc",
  series: "C et D",
  filieres: ["C", "D"],
  niveaux: {
    1: { titre: "Cours", description: "Estérification, oxydation ménagée, tests caractéristiques, classes d'alcools." },
    2: { titre: "Méthode", description: "Nommer un ester, constante d'équilibre, rendement, masse molaire." },
    3: { titre: "Exemple corrigé", description: "Trouver l'étape fausse dans une correction." },
    4: { titre: "Type bac D", description: "Exercices de chimie organique des annales de bac D." },
    5: { titre: "Type bac C", description: "Exercices de chimie organique des annales de bac C." },
  },
  erreurs: [
    { id: "O-ESTER", nom: "Caractéristiques de l'estérification confondues", conseil: "Acide + alcool : lente, limitée, athermique. Avec un chlorure d'acyle ou un anhydride : rapide et totale." },
    { id: "O-CLASSE", nom: "Classe d'alcool mal identifiée", conseil: "Mélange équimolaire : rendement ≈ 67 % (primaire), 60 % (secondaire), 5 % (tertiaire). Compter les carbones liés au C qui porte −OH." },
    { id: "O-OXYDATION", nom: "Produit d'oxydation faux", conseil: "Primaire → aldéhyde → acide carboxylique (oxydant en excès) ; secondaire → cétone ; tertiaire : pas d'oxydation ménagée." },
    { id: "O-TEST", nom: "Test caractéristique mal interprété", conseil: "DNPH : aldéhyde ou cétone. Fehling et Tollens : aldéhyde seulement." },
    { id: "O-NOM", nom: "Nomenclature fausse", conseil: "Ester R−COO−R' : « [acide R−COOH en -oate] de [groupe R'-yle] »." },
    { id: "O-K", nom: "Constante d'équilibre mal écrite", conseil: r`$K = \dfrac{n(\text{ester})\,n(\text{eau})}{n(\text{acide})\,n(\text{alcool})}$ à l'équilibre, chaque quantité au carré si le mélange est équimolaire.` },
    { id: "O-CATALYSEUR", nom: "Rôle du catalyseur mal compris", conseil: "Un catalyseur accélère la réaction sans être consommé : il ne change ni l'équilibre ni le rendement." },
    { id: "O-DESHYDRATATION", nom: "Déshydratation mal comprise", conseil: "Intramoléculaire : alcène. Intermoléculaire (deux molécules d'alcool) : étheroxyde." },
    { id: "O-UNITE", nom: "Erreur d'unité", conseil: "Convertir les mL en L avant de multiplier par une concentration en mol/L." },
    { id: "O-CALCUL", nom: "Erreur de calcul", conseil: "Refaire le calcul ligne par ligne." },
  ],
  qcm: [
    // ─── Niveau 1 : cours ────────────────────────────────────────────────
    q("org-1-01", 1, r`Quelles sont les caractéristiques de l'estérification d'un acide carboxylique par un alcool ?`, r`Lente, limitée et athermique`, [[r`Rapide et totale`, "O-ESTER"], [r`Lente et totale`, "O-ESTER"], [r`Rapide et limitée`, "O-ESTER"]],
      r`Elle aboutit à un équilibre (limitée), après plusieurs heures (lente), sans échange de chaleur notable (athermique).`, "bac-d-2022-sn-pc-ex1"),
    q("org-1-02", 1, r`L'oxydation ménagée d'un alcool primaire par un oxydant en excès donne :`, r`un acide carboxylique`, [[r`une cétone`, "O-CLASSE"], [r`un étheroxyde`, "O-DESHYDRATATION"], [r`un alcène`, "O-DESHYDRATATION"]],
      r`Alcool primaire → aldéhyde → acide carboxylique quand l'oxydant est en excès. Une cétone vient d'un alcool secondaire.`, "bac-d-2024-sc-pc-ex5"),
    q("org-1-03", 1, r`Le réactif de Tollens donne un test positif (miroir d'argent) avec :`, r`les aldéhydes`, [[r`les cétones`, "O-TEST"], [r`les alcools`, "O-TEST"], [r`les acides carboxyliques`, "O-TEST"]],
      r`Les aldéhydes sont réducteurs : ils réduisent les ions argent. Les cétones réagissent avec la DNPH mais pas avec Tollens ni Fehling.`, "bac-d-2023-sn-pc-ex1"),
    q("org-1-04", 1, r`La déshydratation intramoléculaire d'un alcool donne :`, r`un alcène`, [[r`un étheroxyde`, "O-DESHYDRATATION"], [r`un aldéhyde`, "O-OXYDATION"], [r`un ester`, "O-ESTER"]],
      r`Une seule molécule perd une molécule d'eau : il se forme une double liaison $C=C$. L'étheroxyde vient de deux molécules d'alcool.`, "bac-d-2024-sn-pc-ex1"),
    q("org-1-05", 1, r`Mélange équimolaire d'un acide carboxylique et d'un alcool secondaire : quel rendement d'estérification attendre ?`, r`Environ $60\ \%$`, [[r`Environ $67\ \%$`, "O-CLASSE"], [r`Environ $5\ \%$`, "O-CLASSE"], [r`$100\ \%$`, "O-ESTER"]],
      r`Ordres de grandeur : $67\ \%$ pour un alcool primaire, $60\ \%$ pour un secondaire, $5\ \%$ pour un tertiaire.`),

    // ─── Niveau 2 : méthode ─────────────────────────────────────────────
    q("org-2-01", 2, r`Quel est le nom de l'ester $CH_3-CH_2-COO-CH_3$ ?`, r`Propanoate de méthyle`, [[r`Méthanoate de propyle`, "O-NOM"], [r`Butanoate de méthyle`, "O-NOM"], [r`Éthanoate d'éthyle`, "O-NOM"]],
      r`La partie $CH_3-CH_2-COO-$ vient de l'acide propanoïque (propanoate), la partie $-CH_3$ du méthanol (méthyle).`, "bac-c-2024-sc-pc-ex2"),
    q("org-2-02", 2, r`${PROPANOATE} Que vaut la constante d'équilibre $K$ ?`, r`$2{,}25$`, [[r`$1{,}5$`, "O-K"], [r`$0{,}36$`, "O-K"], [r`$4$`, "O-CLASSE"]],
      r`À l'équilibre : ester et eau $0{,}3\ \text{mol}$, acide et alcool $0{,}2\ \text{mol}$. $K = \dfrac{0{,}3 \times 0{,}3}{0{,}2 \times 0{,}2} = 2{,}25$.`, "bac-d-2022-sn-pc-ex1"),
    q("org-2-03", 2, r`${PROPANOATE} Quel est le rendement de la réaction ?`, r`$60\ \%$`, [[r`$30\ \%$`, "O-CALCUL"], [r`$40\ \%$`, "O-CALCUL"], [r`$150\ \%$`, "O-K"]],
      r`$\eta = \dfrac{n_E}{n_0} = \dfrac{0{,}3}{0{,}5} = 60\ \%$.`, "bac-d-2022-sn-pc-ex1"),
    q("org-2-04", 2, r`Comment améliorer le rendement d'une estérification ?`, r`Mettre un réactif en excès ou éliminer l'eau formée`, [[r`Ajouter davantage de catalyseur`, "O-CATALYSEUR"], [r`Chauffer plus fort`, "O-CATALYSEUR"], [r`Diluer le mélange dans l'eau`, "O-ESTER"]],
      r`Ces deux moyens déplacent l'équilibre. Le catalyseur et la température accélèrent la réaction mais ne changent pas le rendement. On peut aussi remplacer l'acide par un chlorure d'acyle.`, "bac-d-2025-sn-pc-ex2"),
    q("org-2-05", 2, r`Quelle est la masse molaire de l'alcool $C_3H_7OH$ ($C = 12$, $H = 1$, $O = 16\ \text{g/mol}$) ?`, r`$60\ \text{g/mol}$`, [[r`$59\ \text{g/mol}$`, "O-CALCUL"], [r`$58\ \text{g/mol}$`, "O-CALCUL"], [r`$46\ \text{g/mol}$`, "O-CALCUL"]],
      r`$C_3H_7OH = C_3H_8O$ : $3 \times 12 + 8 \times 1 + 16 = 60\ \text{g/mol}$ (ne pas oublier le H du groupe $-OH$).`),

    // ─── Niveau 3 : exemple corrigé ─────────────────────────────────────
    q("org-3-01", 3, r`$B$ ($C_3H_8O$) est oxydé en $B'$, qui réagit avec la DNPH et avec la liqueur de Fehling. Un élève conclut : « $B'$ est une cétone, $B$ est le propan-2-ol ». Quelle est la bonne conclusion ?`, r`$B'$ est un aldéhyde : $B$ est le propan-1-ol, alcool primaire`, [[r`$B'$ est une cétone : $B$ est le propan-2-ol`, "O-TEST"], [r`$B'$ est un acide : $B$ est un alcool tertiaire`, "O-CLASSE"], [r`$B'$ est une cétone : $B$ est un alcool primaire`, "O-TEST"]],
      r`La DNPH révèle un groupe carbonyle, mais seule la réaction avec Fehling distingue l'aldéhyde : $B'$ est le propanal, donc $B$ est primaire.`, "bac-c-2024-sc-pc-ex2"),
    q("org-3-02", 3, r`Un élève écrit : « les ions $H_3O^+$ augmentent le rendement de l'estérification ». Que faut-il corriger ?`, r`Ils l'accélèrent sans être consommés, mais ne changent pas l'état d'équilibre`, [[r`Ils sont consommés par la réaction`, "O-CATALYSEUR"], [r`Ils rendent la réaction totale`, "O-CATALYSEUR"], [r`Rien, c'est juste`, "O-CATALYSEUR"]],
      r`$H_3O^+$ est un catalyseur : la même quantité d'ester est obtenue, mais plus vite.`, "bac-c-2022-sn-pc-ex1"),
    q("org-3-03", 3, r`Un élève écrit : « avec le chlorure de propanoyle à la place de l'acide propanoïque, l'estérification reste lente et limitée ». Qu'en est-il ?`, r`Elle devient rapide et totale`, [[r`Elle reste lente et limitée`, "O-ESTER"], [r`Elle devient rapide mais reste limitée`, "O-ESTER"], [r`Elle n'a plus lieu`, "O-ESTER"]],
      r`Avec un dérivé d'acide (chlorure d'acyle ou anhydride), l'estérification est rapide et totale.`, "bac-d-2024-sc-pc-ex5"),
    q("org-3-04", 3, r`Un acide carboxylique saturé a $M = 60\ \text{g/mol}$. Un élève écrit $C_nH_{2n+1}-COOH$ avec $M = 14n + 32$ et trouve $n = 2$. Quel est le bon acide ?`, r`L'acide éthanoïque $CH_3-COOH$`, [[r`L'acide propanoïque $CH_3-CH_2-COOH$`, "O-CALCUL"], [r`L'acide méthanoïque $HCOOH$`, "O-CALCUL"], [r`L'acide butanoïque`, "O-CALCUL"]],
      r`Pour $C_nH_{2n+1}-COOH$, $M = 14n + 46$ ; $14n + 32$ vaut pour la formule brute $C_nH_{2n}O_2$. $14n + 46 = 60$ donne $n = 1$ : $CH_3-COOH$.`, "bac-d-2025-sn-pc-ex2"),
    q("org-3-05", 3, r`L'ester $C$ ($C_4H_8O_2$) donne par hydrolyse un acide $A$ et du propan-1-ol. Un élève nomme $C$ « éthanoate de propyle ». Quel est le bon nom ?`, r`Méthanoate de propyle`, [[r`Éthanoate de propyle`, "O-NOM"], [r`Propanoate de méthyle`, "O-NOM"], [r`Méthanoate de 1-méthyléthyle`, "O-CLASSE"]],
      r`L'ester a 4 carbones, dont 3 viennent du propan-1-ol : l'acide n'en a qu'un, c'est $HCOOH$. $C$ : $HCOO-CH_2-CH_2-CH_3$.`, "bac-c-2024-sc-pc-ex2"),

    // ─── Niveau 4 : type bac D ──────────────────────────────────────────
    q("org-4-01", 4, r`${C3H7OH} Quel est l'alcool ?`, r`Le propan-2-ol, alcool secondaire`, [[r`Le propan-1-ol, alcool primaire`, "O-CLASSE"], [r`Un alcool tertiaire`, "O-CLASSE"], [r`Le méthoxyéthane`, "O-NOM"]],
      r`Rendement $\dfrac{0{,}3}{0{,}5} = 60\ \%$ pour un mélange équimolaire : alcool secondaire. Le seul de formule $C_3H_7OH$ est $CH_3-CH(OH)-CH_3$.`, "bac-d-2025-sn-pc-ex2"),
    q("org-4-02", 4, r`${C3H7OH} La tangente à l'origine de la courbe $n_E(t)$ passe par $(1\ \text{h}\,;0{,}3\ \text{mol})$. Que vaut la vitesse maximale de formation de l'ester ?`, r`$0{,}3\ \text{mol/h}$`, [[r`$0{,}075\ \text{mol/h}$`, "O-CALCUL"], [r`$0{,}6\ \text{mol/h}$`, "O-CALCUL"], [r`$0{,}15\ \text{mol/h}$`, "O-CALCUL"]],
      r`La vitesse décroît au cours du temps : elle est maximale à $t = 0$, égale à la pente de la tangente à l'origine, $\dfrac{0{,}3 - 0}{1 - 0}$.`, "bac-d-2025-sn-pc-ex2"),
    q("org-4-03", 4, r`${C3H7OH} À l'équilibre, les masses restantes d'acide et d'alcool sont égales. Quel ester obtient-on ?`, r`L'éthanoate de 1-méthyléthyle`, [[r`Le propanoate d'éthyle`, "O-NOM"], [r`L'éthanoate de propyle`, "O-CLASSE"], [r`Le méthanoate de 1-méthyléthyle`, "O-CALCUL"]],
      r`Il reste $0{,}2\ \text{mol}$ de chacun : masses égales, donc $M(\text{acide}) = M(C_3H_7OH) = 60\ \text{g/mol}$, l'acide éthanoïque. Avec le propan-2-ol : $CH_3-COO-CH(CH_3)-CH_3$.`, "bac-d-2025-sn-pc-ex2"),
    q("org-4-04", 4, r`Estérification de $n_0$ mol d'acide méthanoïque et $n_0$ mol d'alcool ; on dose l'acide restant par la soude à $2\ \text{mol/L}$. $V_{BE} = 25\ \text{mL}$ au départ et $10\ \text{mL}$ à l'équilibre. Que vaut $x_f$ ?`, r`$0{,}03\ \text{mol}$`, [[r`$0{,}02\ \text{mol}$`, "O-CALCUL"], [r`$0{,}05\ \text{mol}$`, "O-CALCUL"], [r`$30\ \text{mol}$`, "O-UNITE"]],
      r`$n_0 = 2 \times 0{,}025 = 0{,}05\ \text{mol}$ ; il reste $2 \times 0{,}010 = 0{,}02\ \text{mol}$ d'acide, donc $x_f = 0{,}05 - 0{,}02 = 0{,}03\ \text{mol}$.`, "bac-d-2026-sc-pc-ex3"),
    q("org-4-05", 4, r`Même expérience : $V_t = -C_B\dfrac{dV_{BE}}{dt}$ avec $C_B = 2\ \text{mol/L}$. La tangente en $t = 20\ \text{min}$ passe par $(0\,;15\ \text{mL})$ et $(40\ \text{min}\,;7\ \text{mL})$. Que vaut $V_t$ ?`, r`$4 \times 10^{-4}\ \text{mol/min}$`, [[r`$-4 \times 10^{-4}\ \text{mol/min}$`, "O-CALCUL"], [r`$0{,}4\ \text{mol/min}$`, "O-UNITE"], [r`$2 \times 10^{-4}\ \text{mol/min}$`, "O-CALCUL"]],
      r`Pente $\dfrac{7 - 15}{40} = -0{,}2\ \text{mL/min} = -2 \times 10^{-4}\ \text{L/min}$, donc $V_t = -2 \times (-2 \times 10^{-4}) = 4 \times 10^{-4}\ \text{mol/min}$.`, "bac-d-2026-sc-pc-ex3"),

    // ─── Niveau 5 : type bac C ──────────────────────────────────────────
    q("org-5-01", 5, r`${PROPANOATE} Quelle est la composition à l'équilibre ?`, r`Acide et alcool : $0{,}20\ \text{mol}$ ; ester et eau : $0{,}30\ \text{mol}$`, [[r`Acide et alcool : $0{,}30\ \text{mol}$ ; ester et eau : $0{,}20\ \text{mol}$`, "O-CALCUL"], [r`Acide et alcool : $0{,}20\ \text{mol}$ ; ester : $0{,}30\ \text{mol}$, eau : $0$`, "O-ESTER"], [r`Acide et alcool : $0{,}50\ \text{mol}$ ; ester et eau : $0{,}30\ \text{mol}$`, "O-CALCUL"]],
      r`Chaque mole d'ester formée consomme une mole d'acide et une d'alcool et libère une mole d'eau : $0{,}5 - 0{,}3 = 0{,}2\ \text{mol}$.`, "bac-c-2022-sn-pc-ex1"),
    q("org-5-02", 5, r`${PROPANOATE} La tangente en $t = 3{,}5\ \text{h}$ passe par $(0\,;0{,}175\ \text{mol})$ et $(6{,}5\ \text{h}\,;0{,}35\ \text{mol})$. Que vaut la vitesse de la réaction à cette date ?`, r`$\approx 2{,}7 \times 10^{-2}\ \text{mol/h}$`, [[r`$0{,}1\ \text{mol/h}$`, "O-CALCUL"], [r`$5 \times 10^{-2}\ \text{mol/h}$`, "O-CALCUL"], [r`$\approx 5{,}4 \times 10^{-2}\ \text{mol/h}$`, "O-CALCUL"]],
      r`$v = \dfrac{0{,}35 - 0{,}175}{6{,}5 - 0} \approx 2{,}7 \times 10^{-2}\ \text{mol/h}$ : deux points de la TANGENTE, pas un point de la courbe.`, "bac-c-2022-sn-pc-ex1"),
    q("org-5-03", 5, r`Quel est le nom de l'ester formé par l'acide propanoïque et le propan-2-ol ?`, r`Propanoate de 1-méthyléthyle`, [[r`Propanoate de propyle`, "O-CLASSE"], [r`1-méthyléthanoate de propyle`, "O-NOM"], [r`Éthanoate de 1-méthylpropyle`, "O-NOM"]],
      r`$CH_3-CH_2-COO-CH(CH_3)-CH_3$ : propanoate (acide) de 1-méthyléthyle (groupe venu du propan-2-ol, dit aussi isopropyle).`, "bac-c-2022-sn-pc-ex1"),
    q("org-5-04", 5, r`${C3H7OH} La tangente à l'origine atteint $0{,}3\ \text{mol}$ à $t = 0{,}9\ \text{h}$. Que vaut la vitesse maximale de formation de l'ester ?`, r`$\approx 0{,}33\ \text{mol/h}$`, [[r`$0{,}27\ \text{mol/h}$`, "O-CALCUL"], [r`$0{,}075\ \text{mol/h}$`, "O-CALCUL"], [r`$0{,}3\ \text{mol/h}$`, "O-CALCUL"]],
      r`$v_{max} = \dfrac{0{,}3}{0{,}9} \approx 0{,}33\ \text{mol/h}$, pente de la tangente à l'origine.`, "bac-c-2025-sn-pc-ex2"),
    q("org-5-05", 5, r`${C3H7OH} Les masses restantes d'acide et d'alcool sont égales. Quel est l'acide ?`, r`$M = 60\ \text{g/mol}$ : l'acide éthanoïque`, [[r`$M = 60\ \text{g/mol}$ : l'acide propanoïque`, "O-CALCUL"], [r`$M = 74\ \text{g/mol}$ : l'acide propanoïque`, "O-CALCUL"], [r`$M = 46\ \text{g/mol}$ : l'acide méthanoïque`, "O-CALCUL"]],
      r`Mêmes quantités restantes ($0{,}2\ \text{mol}$) et mêmes masses : $M(\text{acide}) = M(C_3H_7OH) = 60\ \text{g/mol}$. $C_nH_{2n}O_2$ : $14n + 32 = 60$, $n = 2$.`, "bac-c-2025-sn-pc-ex2"),
  ],
  exercices,
};
