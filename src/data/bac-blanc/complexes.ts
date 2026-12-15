/**
 * Banque « bac blanc quotidien » : Nombres complexes (bac C et D).
 *
 * Banque DE DÉPART : recopiée sur le serveur (BAC_BLANC_DIR) au premier
 * enregistrement dans /admin/qcm, puis relue et modifiée depuis l'admin.
 * Modifier ce fichier ne change plus rien une fois la banque recopiée. Le premier choix de chaque QCM est le bon (l'ordre est
 * mélangé à l'affichage) ; chaque mauvais choix nomme l'erreur qu'il piège.
 *
 * Niveau 4 : questions des annales de bac D ; niveau 5 : annales de bac C.
 */
import type { ChapitreBanque } from "../../lib/bac-blanc";

const r = String.raw;

export const COMPLEXES: ChapitreBanque = {
  id: "complexes",
  nom: "Nombres complexes",
  series: "C et D",
  filieres: ["C", "D"],
  niveaux: {
    1: { titre: "Cours", description: "Forme algébrique, module, argument, forme exponentielle, Moivre." },
    2: { titre: "Méthode", description: "Choisir la bonne méthode avant de calculer." },
    3: { titre: "Exemple corrigé", description: "Trouver l'étape fausse ou compléter une correction." },
    4: { titre: "Type bac D", description: "Vraies questions d'annales de bac D découpées en QCM." },
    5: { titre: "Type bac C", description: "Vraies questions d'annales de bac C, les plus difficiles." },
  },
  erreurs: [
    { id: "C-I2", nom: "Écrire i² = 1", conseil: "i² = −1 : chaque i² change de signe en sortant du calcul." },
    { id: "C-PUISSANCES-I", nom: "Puissances de i fausses", conseil: "i² = −1, i³ = −i, i⁴ = 1 ; et (−i)² = −1, (−i)³ = i." },
    { id: "C-PARTIES", nom: "Confondre partie réelle, partie imaginaire et le nombre lui-même", conseil: "Re(a + ib) = a et Im(a + ib) = b : ce sont deux réels, sans i." },
    { id: "C-MODULE", nom: "Module mal calculé", conseil: "|a + ib| = √(a² + b²) : ni a + b, ni a² + b² sans la racine." },
    { id: "C-ARG-QUADRANT", nom: "Argument dans le mauvais quadrant", conseil: "Écrire cos θ = a/r et sin θ = b/r, puis regarder les DEUX signes avant de choisir θ." },
    { id: "C-ARG-COS-SIN", nom: "Inverser cosinus et sinus", conseil: "cos θ va avec la partie réelle, sin θ avec la partie imaginaire." },
    { id: "C-PROPRIETES", nom: "Propriétés du module et de l'argument mélangées", conseil: "|zz'| = |z||z'| et arg(zz') = arg z + arg z' ; pour une somme, aucune formule de ce genre." },
    { id: "C-EXP-FORME", nom: "Forme exponentielle avec un module négatif", conseil: r`Le module est positif : $-2e^{i\theta} = 2e^{i(\theta + \pi)}$.` },
    { id: "C-MOIVRE", nom: "Formule de Moivre mal appliquée", conseil: r`$(re^{i\theta})^n = r^n e^{in\theta}$ : le module à la puissance $n$, l'argument multiplié par $n$.` },
    { id: "C-ANGLE-ORDRE", nom: "Angle orienté dans le mauvais sens", conseil: "arg((c − a)/(b − a)) = (AB→, AC→) : le vecteur du dénominateur vient en premier." },
    { id: "C-ANGLE-SOMMET", nom: "Angle lu au mauvais sommet", conseil: "Le point soustrait en haut ET en bas (ici a) est le sommet de l'angle." },
    { id: "C-RACINE", nom: "Racines carrées d'un complexe mal trouvées", conseil: "Dans ℂ, tout nombre non nul a deux racines carrées opposées ; pour Δ < 0 réel, √Δ = i√|Δ|." },
    { id: "C-RACINE-SIGNES", nom: "Signes faux dans une racine carrée complexe", conseil: "Avec δ = x + iy : x² − y² = Re Δ, x² + y² = |Δ|, et 2xy a le signe de Im Δ." },
    { id: "C-QUOTIENT", nom: "Quotient mal mis sous forme algébrique", conseil: "Multiplier en haut ET en bas par le conjugué du dénominateur." },
    { id: "C-CONJUGUE-PRODUIT", nom: "(a − ib)(a + ib) mal calculé", conseil: "(a − ib)(a + ib) = a² + b², un réel positif." },
    { id: "C-AFFIXE-SIGNE", nom: "Mauvaise lecture du point dans |z − a|", conseil: "|z − 2 + i| = |z − (2 − i)| : le point a pour affixe 2 − i." },
    { id: "C-MEDIATRICE-CERCLE", nom: "Confondre médiatrice et cercle", conseil: "|z − a| = |z − b| : médiatrice de [AB] ; |z − a| = r : cercle de centre A." },
    { id: "C-REEL-IMAGINAIRE", nom: "Confondre « réel » et « imaginaire pur »", conseil: "(z − a)/(z − b) réel : droite (AB) ; imaginaire pur : cercle de diamètre [AB]." },
    { id: "C-POINTS-EXCLUS", nom: "Oublier d'exclure des points", conseil: "Exclure le point qui annule le dénominateur, et celui qui annule le numérateur si 0 ne convient pas." },
    { id: "C-PARALLELOGRAMME", nom: "Mauvaise relation pour un parallélogramme", conseil: "ABCD parallélogramme ⟺ z_B − z_A = z_C − z_D ⟺ z_A + z_C = z_B + z_D (mêmes milieux des diagonales)." },
    { id: "C-NATURE-TRIANGLE", nom: "Nature du triangle mal lue sur le quotient", conseil: "Le module donne le rapport des longueurs, l'argument donne l'angle : (c − b)/(a − b) = i ⟹ rectangle ET isocèle en B." },
    { id: "C-DEGRE3", nom: "Méthode inadaptée pour un polynôme de degré 3", conseil: "Racine connue z₀, puis factorisation (z − z₀)(z² + az + b) par identification, puis discriminant." },
    { id: "C-IDENTIFICATION", nom: "Erreur dans l'identification des coefficients", conseil: "Développer (z − z₀)(z² + az + b) proprement, puis égaler les coefficients un par un et vérifier le dernier." },
    { id: "C-SOLUTIONS", nom: "Solutions de l'équation mal écrites", conseil: "Les solutions sont (−b ± δ)/(2a), pas δ ; et il y a trois racines pour un degré 3." },
    { id: "C-BARYCENTRE", nom: "Barycentre : oubli de la somme des coefficients", conseil: "z_G = (αz_A + βz_B + γz_C)/(α + β + γ), y compris quand la somme est négative." },
    { id: "C-ELLIPSE", nom: "Équation d'ellipse mal écrite", conseil: "x = x₀ + a cos θ et y = y₀ + b sin θ donnent (x − x₀)²/a² + (y − y₀)²/b² = 1." },
    { id: "C-TRANSFORMATION", nom: "Transformation mal identifiée", conseil: "z' = az + b avec a réel ≠ 1 : homothétie de rapport a, de centre ω solution de ω = aω + b." },
    { id: "C-SIMILITUDE", nom: "Rapport ou angle de similitude faux", conseil: "z' − ω = k(z − ω) : rapport |k| et angle arg k, avec k = (z_C − z_A)/(z_B − z_A) si S(B) = C." },
    { id: "C-INEGALITE", nom: "Inégalité avec des puissances mal résolue", conseil: "Écrire |z|ⁿ comme une puissance de 2 avant de comparer, et tester les deux entiers voisins." },
    { id: "C-ERREUR-PROPAGEE", nom: "Repérer la conséquence d'une erreur au lieu de sa cause", conseil: "Remonter à la première ligne fausse." },
    { id: "C-VERIF", nom: "Ne pas vérifier le résultat", conseil: r`Remplacer pour contrôler : $2e^{i\pi/3} = 1 + i\sqrt3$, ce n'est pas $1 - i\sqrt3$.` },
    { id: "C-CALCUL", nom: "Erreur de calcul", conseil: "Refaire le calcul ligne par ligne." },
  ],
  qcm: [
    // ─── Niveau 1 : cours ────────────────────────────────────────────────
    {
      id: "cplx-1-01",
      niveau: 1,
      enonce: r`Quelle est la partie réelle de $(1 + 2i)^2$ ?`,
      choix: [
        { texte: r`$-3$`, juste: true },
        { texte: r`$5$`, erreur: "C-I2" },
        { texte: r`$4$`, erreur: "C-PARTIES" },
        { texte: r`$-3 + 4i$`, erreur: "C-PARTIES" },
      ],
      explication: r`$(1 + 2i)^2 = 1 + 4i + 4i^2 = 1 + 4i - 4 = -3 + 4i$. La partie réelle est le réel $-3$ ; $4$ est la partie imaginaire.`,
      relu: false,
    },
    {
      id: "cplx-1-02",
      niveau: 1,
      enonce: r`Quel est le module de $z = -3 + 4i$ ?`,
      choix: [
        { texte: r`$5$`, juste: true },
        { texte: r`$7$`, erreur: "C-MODULE" },
        { texte: r`$1$`, erreur: "C-MODULE" },
        { texte: r`$25$`, erreur: "C-MODULE" },
      ],
      explication: r`$|z| = \sqrt{(-3)^2 + 4^2} = \sqrt{25} = 5$. Le signe de la partie réelle disparaît dans le carré.`,
      relu: false,
    },
    {
      id: "cplx-1-03",
      niveau: 1,
      enonce: r`Quel est un argument de $z = -1 + i\sqrt{3}$ ?`,
      choix: [
        { texte: r`$\dfrac{2\pi}{3}$`, juste: true },
        { texte: r`$-\dfrac{\pi}{3}$`, erreur: "C-ARG-QUADRANT" },
        { texte: r`$\dfrac{\pi}{3}$`, erreur: "C-ARG-QUADRANT" },
        { texte: r`$\dfrac{5\pi}{6}$`, erreur: "C-ARG-COS-SIN" },
      ],
      explication: r`$|z| = 2$, $\cos\theta = -\frac12$ et $\sin\theta = \frac{\sqrt3}{2}$ : $\theta = \frac{2\pi}{3}$. Avec $-\frac{\pi}{3}$, le cosinus serait positif ; avec $\frac{5\pi}{6}$, on a $\cos = -\frac{\sqrt3}{2}$ (cosinus et sinus échangés).`,
      relu: false,
    },
    {
      id: "cplx-1-04",
      niveau: 1,
      enonce: r`$z$ et $z'$ sont deux complexes non nuls. Laquelle de ces égalités est **toujours vraie** ?`,
      choix: [
        { texte: r`$\arg(zz') \equiv \arg z + \arg z' \ [2\pi]$`, juste: true },
        { texte: r`$|z + z'| = |z| + |z'|$`, erreur: "C-PROPRIETES" },
        { texte: r`$\arg(z + z') \equiv \arg z + \arg z' \ [2\pi]$`, erreur: "C-PROPRIETES" },
        { texte: r`$|zz'| = |z| + |z'|$`, erreur: "C-PROPRIETES" },
      ],
      explication: r`Le module d'un produit est le produit des modules, l'argument d'un produit est la somme des arguments. Pour une somme, il n'y a qu'une inégalité : $|z + z'| \leq |z| + |z'|$ (par exemple $|1 + (-1)| = 0$).`,
      relu: false,
    },
    {
      id: "cplx-1-05",
      niveau: 1,
      enonce: r`Quelle est la forme exponentielle de $z = -2e^{i\pi/3}$ ?`,
      choix: [
        { texte: r`$2e^{i4\pi/3}$`, juste: true },
        { texte: r`$-2e^{i\pi/3}$, c'est déjà la forme exponentielle`, erreur: "C-EXP-FORME" },
        { texte: r`$2e^{-i\pi/3}$`, erreur: "C-EXP-FORME" },
        { texte: r`$2e^{i\pi/3}$`, erreur: "C-EXP-FORME" },
      ],
      explication: r`$-1 = e^{i\pi}$, donc $-2e^{i\pi/3} = 2e^{i(\pi/3 + \pi)} = 2e^{i4\pi/3}$ (ou $2e^{-i2\pi/3}$). Une forme exponentielle a un module strictement positif devant.`,
      relu: false,
    },
    {
      id: "cplx-1-06",
      niveau: 1,
      enonce: r`Combien vaut $(1 + i)^8$ ?`,
      choix: [
        { texte: r`$16$`, juste: true },
        { texte: r`$256$`, erreur: "C-MODULE" },
        { texte: r`$-16$`, erreur: "C-MOIVRE" },
        { texte: r`$16i$`, erreur: "C-MOIVRE" },
      ],
      explication: r`$1 + i = \sqrt2\,e^{i\pi/4}$, donc $(1 + i)^8 = (\sqrt2)^8 e^{i8\pi/4} = 16e^{i2\pi} = 16$. Le module est $\sqrt2$, pas $2$.`,
      relu: false,
    },
    {
      id: "cplx-1-07",
      niveau: 1,
      enonce: r`$A$, $B$, $C$ sont trois points distincts d'affixes $a$, $b$, $c$. Que représente $\arg\left(\dfrac{c - a}{b - a}\right)$ ?`,
      choix: [
        { texte: r`Une mesure de l'angle $(\overrightarrow{AB}, \overrightarrow{AC})$`, juste: true },
        { texte: r`Une mesure de l'angle $(\overrightarrow{AC}, \overrightarrow{AB})$`, erreur: "C-ANGLE-ORDRE" },
        { texte: r`Une mesure de l'angle $(\overrightarrow{BA}, \overrightarrow{BC})$`, erreur: "C-ANGLE-SOMMET" },
        { texte: r`Le rapport $\dfrac{AC}{AB}$`, erreur: "C-PARTIES" },
      ],
      explication: r`$\arg(c - a) - \arg(b - a) = (\vec u, \overrightarrow{AC}) - (\vec u, \overrightarrow{AB}) = (\overrightarrow{AB}, \overrightarrow{AC})$. Le rapport $\frac{AC}{AB}$ est le **module** du quotient.`,
      relu: false,
    },
    {
      id: "cplx-1-08",
      niveau: 1,
      enonce: r`Quelles sont les racines carrées complexes de $-9$ ?`,
      choix: [
        { texte: r`$3i$ et $-3i$`, juste: true },
        { texte: r`$3$ et $-3$`, erreur: "C-RACINE" },
        { texte: r`Il n'y en a pas, car $-9 < 0$`, erreur: "C-RACINE" },
        { texte: r`$3i$ seulement`, erreur: "C-RACINE" },
      ],
      explication: r`$(3i)^2 = 9i^2 = -9$ et $(-3i)^2 = -9$. Dans $\mathbb{C}$, tout nombre non nul a exactement deux racines carrées, opposées.`,
      relu: false,
    },

    // ─── Niveau 2 : méthode ──────────────────────────────────────────────
    {
      id: "cplx-2-01",
      niveau: 2,
      enonce: r`Comment écrire $\dfrac{2 + i}{1 - i}$ sous forme algébrique ?`,
      choix: [
        { texte: r`Multiplier le numérateur et le dénominateur par $1 + i$`, juste: true },
        { texte: r`Multiplier le numérateur et le dénominateur par $1 - i$`, erreur: "C-QUOTIENT" },
        { texte: r`Diviser les parties réelles entre elles et les parties imaginaires entre elles`, erreur: "C-QUOTIENT" },
        { texte: r`Multiplier seulement le dénominateur par $1 + i$`, erreur: "C-QUOTIENT" },
      ],
      explication: r`$\dfrac{(2 + i)(1 + i)}{(1 - i)(1 + i)} = \dfrac{1 + 3i}{2}$. Le conjugué de $1 - i$ est $1 + i$ ; multiplier par $1 - i$ ne rend pas le dénominateur réel.`,
      relu: false,
    },
    {
      id: "cplx-2-02",
      niveau: 2,
      enonce: r`Quel est l'ensemble des points $M$ d'affixe $z$ tels que $|z - 2 + i| = |z + 3i|$ ?`,
      choix: [
        { texte: r`La médiatrice de $[AB]$, avec $A(2 - i)$ et $B(-3i)$`, juste: true },
        { texte: r`La médiatrice de $[AB]$, avec $A(-2 + i)$ et $B(3i)$`, erreur: "C-AFFIXE-SIGNE" },
        { texte: r`Le cercle de centre $A(2 - i)$ passant par $B(-3i)$`, erreur: "C-MEDIATRICE-CERCLE" },
        { texte: r`La droite $(AB)$, avec $A(2 - i)$ et $B(-3i)$`, erreur: "C-MEDIATRICE-CERCLE" },
      ],
      explication: r`$|z - (2 - i)| = |z - (-3i)|$ s'écrit $MA = MB$ : $M$ est à égale distance de $A$ et $B$, c'est la médiatrice de $[AB]$.`,
      relu: false,
    },
    {
      id: "cplx-2-03",
      niveau: 2,
      enonce: r`Comment résoudre $z^2 - 2z + 5 = 0$ dans $\mathbb{C}$ ?`,
      choix: [
        { texte: r`$\Delta = -16 = (4i)^2$, donc $z = 1 + 2i$ ou $z = 1 - 2i$`, juste: true },
        { texte: r`$\Delta < 0$, donc il n'y a pas de solution`, erreur: "C-RACINE" },
        { texte: r`$\sqrt{\Delta} = 4$, donc $z = 3$ ou $z = -1$`, erreur: "C-RACINE" },
        { texte: r`$\Delta = -16$, donc $z = 1 + 4i$ ou $z = 1 - 4i$`, erreur: "C-CALCUL" },
      ],
      explication: r`$\Delta = 4 - 20 = -16 = (4i)^2$ ; $z = \dfrac{2 \pm 4i}{2} = 1 \pm 2i$. Ne pas oublier de diviser par $2a = 2$. Dans $\mathbb{C}$, un discriminant négatif donne deux solutions conjuguées.`,
      relu: false,
    },
    {
      id: "cplx-2-04",
      niveau: 2,
      enonce: r`$P$ est un polynôme de degré $3$ dont on connaît une racine $z_0$. Comment résoudre $P(z) = 0$ ?`,
      choix: [
        { texte: r`Écrire $P(z) = (z - z_0)(z^2 + az + b)$, trouver $a$ et $b$ par identification, puis résoudre l'équation du second degré`, juste: true },
        { texte: r`Calculer le discriminant de $P$`, erreur: "C-DEGRE3" },
        { texte: r`Diviser chaque coefficient de $P$ par $z_0$`, erreur: "C-DEGRE3" },
        { texte: r`Chercher les solutions réelles seulement, puisque $z_0$ est connu`, erreur: "C-DEGRE3" },
      ],
      explication: r`Le discriminant sert pour le second degré seulement. Une racine connue permet de factoriser par $z - z_0$ ; il reste un trinôme du second degré.`,
      relu: false,
    },
    {
      id: "cplx-2-05",
      niveau: 2,
      enonce: r`$A$, $B$, $C$ ont pour affixes $a$, $b$, $c$ et $\dfrac{c - b}{a - b} = i$. Quelle est la nature du triangle $ABC$ ?`,
      choix: [
        { texte: r`Rectangle et isocèle en $B$`, juste: true },
        { texte: r`Rectangle en $B$, sans plus`, erreur: "C-NATURE-TRIANGLE" },
        { texte: r`Rectangle et isocèle en $A$`, erreur: "C-ANGLE-SOMMET" },
        { texte: r`Équilatéral`, erreur: "C-NATURE-TRIANGLE" },
      ],
      explication: r`Le module $|i| = 1$ donne $BC = BA$ ; l'argument $\frac{\pi}{2}$ donne $(\overrightarrow{BA}, \overrightarrow{BC}) = \frac{\pi}{2}$. Un triangle équilatéral correspondrait à $e^{\pm i\pi/3}$.`,
      relu: false,
    },
    {
      id: "cplx-2-06",
      niveau: 2,
      enonce: r`$A$ et $B$ ont pour affixes $a$ et $b$. Quel est l'ensemble des points $M$ d'affixe $z \neq b$ tels que $\dfrac{z - a}{z - b}$ soit **réel** ?`,
      choix: [
        { texte: r`La droite $(AB)$ privée de $B$`, juste: true },
        { texte: r`Le cercle de diamètre $[AB]$ privé de $A$ et $B$`, erreur: "C-REEL-IMAGINAIRE" },
        { texte: r`La médiatrice de $[AB]$`, erreur: "C-MEDIATRICE-CERCLE" },
        { texte: r`La droite $(AB)$ tout entière`, erreur: "C-POINTS-EXCLUS" },
      ],
      explication: r`Le quotient est réel quand il est nul ($M = A$) ou quand $(\overrightarrow{MB}, \overrightarrow{MA}) \equiv 0 \ [\pi]$ : $M$, $A$, $B$ alignés. $B$ est exclu (dénominateur nul) ; $A$ est gardé car $0$ est réel.`,
      relu: false,
    },
    {
      id: "cplx-2-07",
      niveau: 2,
      enonce: r`Quelle égalité prouve que $ABCD$ est un parallélogramme ?`,
      choix: [
        { texte: r`$z_B - z_A = z_C - z_D$`, juste: true },
        { texte: r`$z_B - z_A = z_D - z_C$`, erreur: "C-PARALLELOGRAMME" },
        { texte: r`$|z_B - z_A| = |z_C - z_D|$`, erreur: "C-PARALLELOGRAMME" },
        { texte: r`$z_A + z_B = z_C + z_D$`, erreur: "C-PARALLELOGRAMME" },
      ],
      explication: r`$ABCD$ est un parallélogramme quand $\overrightarrow{AB} = \overrightarrow{DC}$, soit $z_B - z_A = z_C - z_D$ (équivalent à $z_A + z_C = z_B + z_D$ : les diagonales $[AC]$ et $[BD]$ ont le même milieu). Des longueurs égales ne suffisent pas.`,
      relu: false,
    },
    {
      id: "cplx-2-08",
      niveau: 2,
      enonce: r`Quelle est la méthode la plus efficace pour trouver les entiers $n$ tels que $(1 + i)^n$ soit réel ?`,
      choix: [
        { texte: r`Écrire $1 + i = \sqrt2\,e^{i\pi/4}$, puis chercher $n$ tel que $\sin\dfrac{n\pi}{4} = 0$`, juste: true },
        { texte: r`Écrire $(1 + i)^n = 1 + i^n$`, erreur: "C-MOIVRE" },
        { texte: r`Comme $(1 + i)^2 = 2$, conclure que $n$ doit être pair`, erreur: "C-I2" },
        { texte: r`Calculer $(1 + i)^n$ pour $n = 1, 2, 3, 4$ et conclure`, erreur: "C-VERIF" },
      ],
      explication: r`$(1 + i)^n = (\sqrt2)^n e^{in\pi/4}$ est réel si et seulement si $\sin\frac{n\pi}{4} = 0$, c'est-à-dire $n$ multiple de $4$. Attention : $(1 + i)^2 = 2i$, pas $2$.`,
      relu: false,
    },

    // ─── Niveau 3 : exemple corrigé ──────────────────────────────────────
    {
      id: "cplx-3-01",
      niveau: 3,
      enonce: r`Un élève calcule $\dfrac{3 + i}{1 - 3i}$ :

1. On multiplie en haut et en bas par $1 + 3i$.
2. Numérateur : $(3 + i)(1 + 3i) = 3 + 9i + i + 3i^2 = 10i$.
3. Dénominateur : $(1 - 3i)(1 + 3i) = 1 - 9 = -8$.
4. Donc le quotient vaut $-\dfrac{5}{4}i$.

Quelle est la première étape fausse ?`,
      choix: [
        { texte: r`L'étape 3`, juste: true },
        { texte: r`L'étape 1`, erreur: "C-QUOTIENT" },
        { texte: r`L'étape 2`, erreur: "C-I2" },
        { texte: r`L'étape 4`, erreur: "C-ERREUR-PROPAGEE" },
      ],
      explication: r`$(1 - 3i)(1 + 3i) = 1 - 9i^2 = 1 + 9 = 10$. Le quotient vaut $\frac{10i}{10} = i$ (c'est le calcul du bac D 2021).`,
      relu: false,
    },
    {
      id: "cplx-3-02",
      niveau: 3,
      enonce: r`Un élève écrit $z = 1 - i\sqrt{3}$ sous forme exponentielle :

1. $|z| = \sqrt{1 + 3} = 2$.
2. $\cos\theta = \dfrac12$ et $\sin\theta = \dfrac{\sqrt3}{2}$.
3. Donc $\theta = \dfrac{\pi}{3}$.
4. $z = 2e^{i\pi/3}$.

Quelle est la première étape fausse ?`,
      choix: [
        { texte: r`L'étape 2`, juste: true },
        { texte: r`L'étape 1`, erreur: "C-MODULE" },
        { texte: r`L'étape 3`, erreur: "C-ERREUR-PROPAGEE" },
        { texte: r`Aucune, la correction est juste`, erreur: "C-VERIF" },
      ],
      explication: r`La partie imaginaire est $-\sqrt3$, donc $\sin\theta = -\frac{\sqrt3}{2}$ et $\theta = -\frac{\pi}{3}$ : $z = 2e^{-i\pi/3}$. La vérification aurait suffi : $2e^{i\pi/3} = 1 + i\sqrt3$.`,
      relu: false,
    },
    {
      id: "cplx-3-03",
      niveau: 3,
      enonce: r`Correction (bac D 2021) : on cherche $\delta = x + iy$ tel que $\delta^2 = 8 + 6i$. On écrit $x^2 - y^2 = 8$, $2xy = 6$ et $x^2 + y^2 = \ ?$

Compléter.`,
      choix: [
        { texte: r`$10$`, juste: true },
        { texte: r`$14$`, erreur: "C-MODULE" },
        { texte: r`$100$`, erreur: "C-MODULE" },
        { texte: r`$\sqrt{14}$`, erreur: "C-MODULE" },
      ],
      explication: r`$x^2 + y^2 = |\delta|^2 = |\delta^2| = |8 + 6i| = \sqrt{64 + 36} = 10$. Avec $x^2 - y^2 = 8$ : $x^2 = 9$, $y^2 = 1$, et $xy > 0$ donne $\delta = \pm(3 + i)$.`,
      source: "bac-d-2021-sn-math-ex2 (1.c)",
      relu: false,
    },
    {
      id: "cplx-3-04",
      niveau: 3,
      enonce: r`Correction (bac D 2023) : ensemble $\Gamma_1$ des points $M$ tels que $|z - 1 + 2i| = |z - 3 - 2i|$.

1. $z - 1 + 2i = z - z_A$ avec $z_A = 1 - 2i$.
2. $z - 3 - 2i = z - z_C$ avec $z_C = 3 + 2i$.
3. Donc $MA = MC$.
4. $\Gamma_1$ est le cercle de centre $A$ passant par $C$.

Quelle étape est fausse ?`,
      choix: [
        { texte: r`L'étape 4`, juste: true },
        { texte: r`L'étape 1`, erreur: "C-AFFIXE-SIGNE" },
        { texte: r`L'étape 2`, erreur: "C-AFFIXE-SIGNE" },
        { texte: r`L'étape 3`, erreur: "C-MODULE" },
      ],
      explication: r`$MA = MC$ : $M$ est à égale distance de $A$ et $C$, donc $\Gamma_1$ est la médiatrice de $[AC]$. Le cercle de centre $A$ passant par $C$ serait $MA = AC$.`,
      source: "bac-d-2023-sn-math-ex4 (4.a)",
      relu: false,
    },
    {
      id: "cplx-3-05",
      niveau: 3,
      enonce: r`Correction (bac D 2024) : $P(z) = z^3 - (8 + i)z^2 + 21z - 8 + 19i$ et
$$(z + i)(z^2 + az + b) = z^3 + (a + i)z^2 + (b + ia)z + ib.$$
Par identification, que vaut $a$ ?`,
      choix: [
        { texte: r`$a = -8 - 2i$`, juste: true },
        { texte: r`$a = -8 - i$`, erreur: "C-IDENTIFICATION" },
        { texte: r`$a = 8 + 2i$`, erreur: "C-IDENTIFICATION" },
        { texte: r`$a = -8$`, erreur: "C-IDENTIFICATION" },
      ],
      explication: r`$a + i = -(8 + i)$ donne $a = -8 - 2i$. Puis $b + ia = 21$ donne $b = 19 + 8i$, et on vérifie le terme constant : $ib = -8 + 19i$.`,
      source: "bac-d-2024-sc-math-ex2 (1.b)",
      relu: false,
    },
    {
      id: "cplx-3-06",
      niveau: 3,
      enonce: r`Correction (bac D 2025) : $z_A = 1 - i$ et $z_n = (z_A)^n$.

1. $z_A = \sqrt2\,e^{-i\pi/4}$.
2. $z_n = (\sqrt2)^n e^{-in\pi/4}$.
3. $M_n$ est sur l'axe des abscisses si et seulement si $\cos\dfrac{n\pi}{4} = 0$.
4. Donc $n \equiv 2 \pmod 4$.

Quelle est la première étape fausse ?`,
      choix: [
        { texte: r`L'étape 3`, juste: true },
        { texte: r`L'étape 1`, erreur: "C-ARG-QUADRANT" },
        { texte: r`L'étape 2`, erreur: "C-MOIVRE" },
        { texte: r`L'étape 4`, erreur: "C-ERREUR-PROPAGEE" },
      ],
      explication: r`Un point est sur l'axe des abscisses quand sa partie **imaginaire** est nulle : $\sin\frac{n\pi}{4} = 0$, soit $n$ multiple de $4$.`,
      source: "bac-d-2025-sn-math-ex2 (4.a)",
      relu: false,
    },
    {
      id: "cplx-3-07",
      niveau: 3,
      enonce: r`Correction (bac D 2022) : $A(-1 + i)$, $B(2i)$, $C(3 - i)$ et l'on a trouvé $\dfrac{z_C - z_B}{z_A - z_B} = 3i$.

Compléter la conclusion : le triangle $ABC$ est…`,
      choix: [
        { texte: r`rectangle en $B$, avec $BC = 3BA$`, juste: true },
        { texte: r`rectangle et isocèle en $B$`, erreur: "C-NATURE-TRIANGLE" },
        { texte: r`rectangle en $A$`, erreur: "C-ANGLE-SOMMET" },
        { texte: r`rectangle en $B$, avec $BA = 3BC$`, erreur: "C-ANGLE-ORDRE" },
      ],
      explication: r`$|3i| = 3$ donne $\frac{BC}{BA} = 3$ et $\arg(3i) = \frac{\pi}{2}$ donne $(\overrightarrow{BA}, \overrightarrow{BC}) = \frac{\pi}{2}$. Le module $3$ empêche le triangle d'être isocèle.`,
      source: "bac-d-2022-sn-math-ex2 (2.d)",
      relu: false,
    },
    {
      id: "cplx-3-08",
      niveau: 3,
      enonce: r`Correction (bac D 2025) : $f(z) = \dfrac{z - z_C}{z - z_A}$ et l'on cherche les points $M$ tels que $f(z)$ soit imaginaire pur (non nul).

1. $\arg f(z) \equiv (\overrightarrow{MA}, \overrightarrow{MC}) \ [2\pi]$.
2. $f(z)$ imaginaire pur $\iff \arg f(z) \equiv \dfrac{\pi}{2} \ [\pi]$.
3. Donc $(MA) \perp (MC)$.
4. L'ensemble est le cercle de diamètre $[AC]$, $A$ et $C$ compris.

Quelle étape est fausse ?`,
      choix: [
        { texte: r`L'étape 4`, juste: true },
        { texte: r`L'étape 1`, erreur: "C-ANGLE-ORDRE" },
        { texte: r`L'étape 2`, erreur: "C-REEL-IMAGINAIRE" },
        { texte: r`L'étape 3`, erreur: "C-REEL-IMAGINAIRE" },
      ],
      explication: r`$A$ est exclu (dénominateur nul) et $C$ aussi (alors $f(z) = 0$, qui n'est pas imaginaire pur non nul). L'ensemble est le cercle de diamètre $[AC]$ privé de $A$ et $C$.`,
      source: "bac-d-2025-sn-math-ex2 (3.b)",
      relu: false,
    },

    // ─── Niveau 4 : type bac D ───────────────────────────────────────────
    {
      id: "cplx-4-01",
      niveau: 4,
      enonce: r`**Bac D 2021 (session normale), exercice 2.** $P(z) = z^3 - (1 + 4i)z^2 - 3z - 1 - 8i$. Combien vaut $P(-i)$ ?`,
      choix: [
        { texte: r`$0$`, juste: true },
        { texte: r`$-2i$`, erreur: "C-PUISSANCES-I" },
        { texte: r`$-2 - 8i$`, erreur: "C-I2" },
        { texte: r`$2$`, erreur: "C-CALCUL" },
      ],
      explication: r`$(-i)^2 = -1$ et $(-i)^3 = i$. $P(-i) = i - (1 + 4i)(-1) - 3(-i) - 1 - 8i = i + 1 + 4i + 3i - 1 - 8i = 0$ : $-i$ est racine.`,
      source: "bac-d-2021-sn-math-ex2 (1.a)",
      relu: false,
    },
    {
      id: "cplx-4-02",
      niveau: 4,
      enonce: r`**Bac D 2021 (session normale), exercice 2.** $P(z) = (z + i)\big(z^2 - (1 + 5i)z - 8 + i\big)$ et le discriminant du second facteur vaut $8 + 6i = (3 + i)^2$. Quelles sont les solutions de $P(z) = 0$ ?`,
      choix: [
        { texte: r`$-i$, $-1 + 2i$ et $2 + 3i$`, juste: true },
        { texte: r`$-i$, $3 + i$ et $-3 - i$`, erreur: "C-SOLUTIONS" },
        { texte: r`$-i$, $1 - 2i$ et $-2 - 3i$`, erreur: "C-SOLUTIONS" },
        { texte: r`$-1 + 2i$ et $2 + 3i$`, erreur: "C-SOLUTIONS" },
      ],
      explication: r`$z = \dfrac{1 + 5i \pm (3 + i)}{2}$ : $2 + 3i$ ou $-1 + 2i$. Sans oublier la racine $-i$ du premier facteur : trois solutions. $\pm(3 + i)$ sont les racines de $\Delta$, pas les solutions.`,
      source: "bac-d-2021-sn-math-ex2 (1.c)",
      relu: false,
    },
    {
      id: "cplx-4-03",
      niveau: 4,
      enonce: r`**Bac D 2022 (session normale), exercice 2.** $A(-1 + i)$, $B(2i)$, $C(3 - i)$. Quelle est l'affixe du point $D$ tel que $ABCD$ soit un parallélogramme ?`,
      choix: [
        { texte: r`$2 - 2i$`, juste: true },
        { texte: r`$-4 + 4i$`, erreur: "C-PARALLELOGRAMME" },
        { texte: r`$4$`, erreur: "C-PARALLELOGRAMME" },
        { texte: r`$1$`, erreur: "C-PARALLELOGRAMME" },
      ],
      explication: r`$\overrightarrow{AB} = \overrightarrow{DC}$ donne $z_D = z_A + z_C - z_B = -1 + i + 3 - i - 2i = 2 - 2i$. $-4 + 4i = z_A + z_B - z_C$ et $4 = z_B + z_C - z_A$ correspondent à d'autres parallélogrammes ; $1$ est le centre.`,
      source: "bac-d-2022-sn-math-ex2 (2.b)",
      relu: false,
    },
    {
      id: "cplx-4-04",
      niveau: 4,
      enonce: r`**Bac D 2022 (session normale), exercice 2.** Quelle est la forme exponentielle de $z_A = -1 + i$ ?`,
      choix: [
        { texte: r`$\sqrt2\,e^{i3\pi/4}$`, juste: true },
        { texte: r`$\sqrt2\,e^{-i\pi/4}$`, erreur: "C-ARG-QUADRANT" },
        { texte: r`$2\,e^{i3\pi/4}$`, erreur: "C-MODULE" },
        { texte: r`$\sqrt2\,e^{i\pi/4}$`, erreur: "C-ARG-QUADRANT" },
      ],
      explication: r`$|z_A| = \sqrt2$, $\cos\theta = -\frac{\sqrt2}{2}$ et $\sin\theta = \frac{\sqrt2}{2}$ : $\theta = \frac{3\pi}{4}$ (deuxième quadrant). $-\frac{\pi}{4}$ correspond à $1 - i$.`,
      source: "bac-d-2022-sn-math-ex2 (2.c)",
      relu: false,
    },
    {
      id: "cplx-4-05",
      niveau: 4,
      enonce: r`**Bac D 2023 (session normale), exercice 4.** $z_I = \dfrac{1 - i}{2}$. Quel est le plus petit entier $n$ tel que $2023 \times |z_I|^n \leq 1$ ?`,
      choix: [
        { texte: r`$22$`, juste: true },
        { texte: r`$11$`, erreur: "C-MODULE" },
        { texte: r`$21$`, erreur: "C-INEGALITE" },
        { texte: r`$23$`, erreur: "C-INEGALITE" },
      ],
      explication: r`$|z_I| = \frac{\sqrt2}{2} = 2^{-1/2}$, donc $|z_I|^n = 2^{-n/2}$. On veut $2^{n/2} \geq 2023$ : $2^{11} = 2048 \geq 2023$ mais $2^{10{,}5} \approx 1448 < 2023$. Donc $n = 22$. Avec $|z_I| = \frac12$ par erreur, on trouverait $11$.`,
      source: "bac-d-2023-sn-math-ex4 (3.b)",
      relu: false,
    },
    {
      id: "cplx-4-06",
      niveau: 4,
      enonce: r`**Bac D 2024 (session complémentaire), exercice 2.** $ABCD$ est le carré de sommets $A(-i)$, $B(4 - i)$, $C(4 + 3i)$, $D(3i)$. $\Gamma_1$ est la médiatrice de $[AC]$ et $\Gamma_2$ le cercle de diamètre $[AC]$ privé de $A$ et $C$. Que vaut $\Gamma_1 \cap \Gamma_2$ ?`,
      choix: [
        { texte: r`$\{B ; D\}$`, juste: true },
        { texte: r`$\{A ; C\}$`, erreur: "C-POINTS-EXCLUS" },
        { texte: r`Le seul point d'affixe $2 + i$`, erreur: "C-MEDIATRICE-CERCLE" },
        { texte: r`L'ensemble vide`, erreur: "C-CALCUL" },
      ],
      explication: r`La médiatrice de la diagonale $[AC]$ est l'autre diagonale $(BD)$ ; elle passe par le centre $2 + i$ du cercle et coupe le cercle en $B$ et $D$ (à distance $2\sqrt2$ du centre). $A$ et $C$ ne sont pas sur la médiatrice, et sont exclus de $\Gamma_2$.`,
      source: "bac-d-2024-sc-math-ex2 (3.c)",
      relu: false,
    },
    {
      id: "cplx-4-07",
      niveau: 4,
      enonce: r`**Bac D 2025 (session normale), exercice 2.** Quelles sont les racines carrées du nombre complexe $-8 + 6i$ ?`,
      choix: [
        { texte: r`$1 + 3i$ et $-1 - 3i$`, juste: true },
        { texte: r`$3 + i$ et $-3 - i$`, erreur: "C-RACINE-SIGNES" },
        { texte: r`$1 - 3i$ et $-1 + 3i$`, erreur: "C-RACINE-SIGNES" },
        { texte: r`$1 + 3i$ seulement`, erreur: "C-RACINE" },
      ],
      explication: r`$x^2 - y^2 = -8$, $x^2 + y^2 = 10$, donc $x^2 = 1$, $y^2 = 9$, et $2xy = 6 > 0$ : $x$ et $y$ de même signe. $(1 + 3i)^2 = -8 + 6i$. Alors que $(3 + i)^2 = 8 + 6i$ et $(1 - 3i)^2 = -8 - 6i$.`,
      source: "bac-d-2025-sn-math-ex2 (1.a)",
      relu: false,
    },
    {
      id: "cplx-4-08",
      niveau: 4,
      enonce: r`**Bac D 2025 (session normale), exercice 2.** $z_A = 1 - i$, $z_n = (z_A)^n$ et $M_n$ est le point d'affixe $z_n$. Pourquoi $M_{2025}$ appartient-il à la droite $(OA)$ ?`,
      choix: [
        { texte: r`$(z_A)^4 = -4$ et $2025 = 4 \times 506 + 1$, donc $z_{2025} = 4^{506}\,z_A$`, juste: true },
        { texte: r`$z_{2025} = 2^{2025}\,z_A$`, erreur: "C-MOIVRE" },
        { texte: r`$(z_A)^4 = 4$, donc $z_{2025} = 4^{506}\,z_A$`, erreur: "C-PUISSANCES-I" },
        { texte: r`Il n'y appartient pas, car $2025$ n'est pas un multiple de $4$`, erreur: "C-VERIF" },
      ],
      explication: r`$(1 - i)^2 = -2i$ et $(-2i)^2 = -4$. Donc $z_{2025} = (-4)^{506} z_A = 4^{506} z_A$ : $\overrightarrow{OM_{2025}} = 4^{506}\,\overrightarrow{OA}$, les points $O$, $A$, $M_{2025}$ sont alignés. La conclusion « $4^{506} z_A$ » de la troisième réponse est juste mais s'appuie sur un calcul faux.`,
      source: "bac-d-2025-sn-math-ex2 (4.b)",
      relu: false,
    },

    // ─── Niveau 5 : type bac C ───────────────────────────────────────────
    {
      id: "cplx-5-01",
      niveau: 5,
      enonce: r`**Bac C 2011 (session normale), exercice 1.** $\theta \in [0 ; 2\pi[$ et $P(z) = z^3 - (1 + 2\cos\theta)z^2 + (1 + 2\cos\theta)z - 1$. Sachant que $P(1) = 0$, quelles sont les solutions de $P(z) = 0$ ?`,
      choix: [
        { texte: r`$1$, $e^{i\theta}$ et $e^{-i\theta}$`, juste: true },
        { texte: r`$1$, $\cos\theta + \sin\theta$ et $\cos\theta - \sin\theta$`, erreur: "C-RACINE" },
        { texte: r`$-1$, $e^{i\theta}$ et $e^{-i\theta}$`, erreur: "C-SOLUTIONS" },
        { texte: r`$1$ et $2\cos\theta$`, erreur: "C-IDENTIFICATION" },
      ],
      explication: r`$P(z) = (z - 1)(z^2 - 2\cos\theta\,z + 1)$. $\Delta = 4\cos^2\theta - 4 = -4\sin^2\theta = (2i\sin\theta)^2$, d'où $z = \cos\theta \pm i\sin\theta = e^{\pm i\theta}$. Le $i$ vient de la racine d'un discriminant négatif.`,
      source: "bac-c-2011-sn-math-ex1 (1)",
      relu: false,
    },
    {
      id: "cplx-5-02",
      niveau: 5,
      enonce: r`**Bac C 2011 (session normale), exercice 1.** $M_0(1)$, $M_1(e^{i\theta})$, $M_2(e^{-i\theta})$ et $G$ est le barycentre de $\{(M_0, 1) ; (M_1, 1) ; (M_2, -3)\}$. Quelle est l'affixe de $G$ ?`,
      choix: [
        { texte: r`$-1 + 2\cos\theta - 4i\sin\theta$`, juste: true },
        { texte: r`$1 - 2\cos\theta + 4i\sin\theta$`, erreur: "C-BARYCENTRE" },
        { texte: r`$\dfrac{1 + e^{i\theta} - 3e^{-i\theta}}{5}$`, erreur: "C-BARYCENTRE" },
        { texte: r`$-1 + 2\cos\theta + 4i\sin\theta$`, erreur: "C-CALCUL" },
      ],
      explication: r`La somme des coefficients vaut $1 + 1 - 3 = -1$ : $z_G = \dfrac{1 + e^{i\theta} - 3e^{-i\theta}}{-1} = -1 - e^{i\theta} + 3e^{-i\theta} = -1 + 2\cos\theta - 4i\sin\theta$.`,
      source: "bac-c-2011-sn-math-ex1 (3.a)",
      relu: false,
    },
    {
      id: "cplx-5-03",
      niveau: 5,
      enonce: r`**Bac C 2011 (session normale), exercice 1.** $G$ a pour coordonnées $x = -1 + 2\cos\theta$ et $y = -4\sin\theta$. Quelle équation cartésienne décrit le lieu de $G$ quand $\theta$ décrit $[0 ; 2\pi[$ ?`,
      choix: [
        { texte: r`$\dfrac{(x + 1)^2}{4} + \dfrac{y^2}{16} = 1$`, juste: true },
        { texte: r`$\dfrac{(x - 1)^2}{4} + \dfrac{y^2}{16} = 1$`, erreur: "C-ELLIPSE" },
        { texte: r`$\dfrac{(x + 1)^2}{2} + \dfrac{y^2}{4} = 1$`, erreur: "C-ELLIPSE" },
        { texte: r`$\dfrac{(x + 1)^2}{16} + \dfrac{y^2}{4} = 1$`, erreur: "C-ELLIPSE" },
      ],
      explication: r`$\cos\theta = \frac{x + 1}{2}$ et $\sin\theta = -\frac{y}{4}$, puis $\cos^2\theta + \sin^2\theta = 1$. C'est une ellipse de centre $(-1 ; 0)$, de demi-axes $2$ (horizontal) et $4$ (vertical), d'excentricité $\frac{\sqrt3}{2}$.`,
      source: "bac-c-2011-sn-math-ex1 (3.a)",
      relu: false,
    },
    {
      id: "cplx-5-04",
      niveau: 5,
      enonce: r`**Bac C 2012 (session normale), exercice 3.** $A_1(3)$, $B_1(2i)$ et $f$ associe à $M(z)$ le point $M'(z')$, barycentre de $\{(A_1, -4) ; (B_1, 2) ; (M, 3)\}$. Quelle est la nature de $f$ ?`,
      choix: [
        { texte: r`L'homothétie de rapport $3$ et de centre d'affixe $6 - 2i$`, juste: true },
        { texte: r`L'homothétie de rapport $3$ et de centre d'affixe $-12 + 4i$`, erreur: "C-TRANSFORMATION" },
        { texte: r`La translation de vecteur d'affixe $-12 + 4i$`, erreur: "C-TRANSFORMATION" },
        { texte: r`L'homothétie de rapport $3$ et de centre d'affixe $-6 + 2i$`, erreur: "C-CALCUL" },
      ],
      explication: r`La somme des coefficients vaut $1$ : $z' = -4 \times 3 + 2 \times 2i + 3z = 3z - 12 + 4i$. Le centre vérifie $\omega = 3\omega - 12 + 4i$, soit $\omega = 6 - 2i$. $-12 + 4i$ est l'image de $O$, pas le centre.`,
      source: "bac-c-2012-sn-math-ex3 (3.a)",
      relu: false,
    },
    {
      id: "cplx-5-05",
      niveau: 5,
      enonce: r`**Bac C 2020 (session complémentaire), exercice 3.** $P(z) = z^3 - (3\sqrt3 + 7i)z^2 + (-8 + 12i\sqrt3)z + 12\sqrt3 - 4i$ et $P(2i) = 0$. Le second facteur a pour discriminant $(\sqrt3 + 3i)^2$. Quelles sont les solutions de $P(z) = 0$ ?`,
      choix: [
        { texte: r`$2i$, $\sqrt3 + i$ et $2\sqrt3 + 4i$`, juste: true },
        { texte: r`$2i$, $\sqrt3 + 3i$ et $-\sqrt3 - 3i$`, erreur: "C-SOLUTIONS" },
        { texte: r`$-2i$, $-\sqrt3 - i$ et $-2\sqrt3 - 4i$`, erreur: "C-SOLUTIONS" },
        { texte: r`$\sqrt3 + i$ et $2\sqrt3 + 4i$`, erreur: "C-SOLUTIONS" },
      ],
      explication: r`$P(z) = (z - 2i)\big(z^2 - (3\sqrt3 + 5i)z + 2 + 6i\sqrt3\big)$ et $z = \dfrac{3\sqrt3 + 5i \pm (\sqrt3 + 3i)}{2}$, soit $2\sqrt3 + 4i$ ou $\sqrt3 + i$.`,
      source: "bac-c-2020-sc-math-ex3 (1.a)",
      relu: false,
    },
    {
      id: "cplx-5-06",
      niveau: 5,
      enonce: r`**Bac C 2020 (session complémentaire), exercice 3.** $A(2i)$ et $B(\sqrt3 + i)$. Quelle est la nature du triangle $OAB$ ?`,
      choix: [
        { texte: r`Équilatéral`, juste: true },
        { texte: r`Isocèle en $O$ seulement`, erreur: "C-NATURE-TRIANGLE" },
        { texte: r`Rectangle en $O$`, erreur: "C-NATURE-TRIANGLE" },
        { texte: r`Rectangle et isocèle en $O$`, erreur: "C-MODULE" },
      ],
      explication: r`$OA = |2i| = 2$, $OB = |\sqrt3 + i| = 2$ et $AB = |\sqrt3 - i| = 2$. Autre façon : $\dfrac{z_A}{z_B} = \dfrac{2i}{\sqrt3 + i} = e^{i\pi/3}$.`,
      source: "bac-c-2020-sc-math-ex3 (1.d)",
      relu: false,
    },
    {
      id: "cplx-5-07",
      niveau: 5,
      enonce: r`**Bac C 2020 (session complémentaire), exercice 3.** $A(2i)$, $B(\sqrt3 + i)$, $C(2\sqrt3 + 4i)$. $S$ est la similitude directe de centre $A$ qui transforme $B$ en $C$. Quels sont son rapport et son angle ?`,
      choix: [
        { texte: r`Rapport $2$, angle $\dfrac{\pi}{3}$`, juste: true },
        { texte: r`Rapport $1 + i\sqrt3$, angle $\dfrac{\pi}{3}$`, erreur: "C-SIMILITUDE" },
        { texte: r`Rapport $\dfrac12$, angle $-\dfrac{\pi}{3}$`, erreur: "C-ANGLE-ORDRE" },
        { texte: r`Rapport $4$, angle $\dfrac{\pi}{3}$`, erreur: "C-MODULE" },
      ],
      explication: r`$k = \dfrac{z_C - z_A}{z_B - z_A} = \dfrac{2\sqrt3 + 2i}{\sqrt3 - i} = 1 + i\sqrt3 = 2e^{i\pi/3}$. Le rapport est le module $|k| = 2$ (un réel positif), l'angle est $\arg k$. $S$ s'écrit $z' - 2i = (1 + i\sqrt3)(z - 2i)$.`,
      source: "bac-c-2020-sc-math-ex3 (3.a, 3.b)",
      relu: false,
    },
    {
      id: "cplx-5-08",
      niveau: 5,
      enonce: r`**Bac C 2020 (session complémentaire), exercice 3.** $A(2i)$, $B(\sqrt3 + i)$, $C(2\sqrt3 + 4i)$ et $O$ est le barycentre de $\{(A ; 1) ; (B ; 2) ; (C ; -1)\}$. Quel est l'ensemble $\Gamma_1$ des points $M$ tels que $MA^2 + 2MB^2 - MC^2 = -8$ ?`,
      choix: [
        { texte: r`Le cercle de centre $O$ et de rayon $2$`, juste: true },
        { texte: r`Le cercle de centre $O$ et de rayon $2\sqrt2$`, erreur: "C-BARYCENTRE" },
        { texte: r`Une droite parallèle à l'axe des abscisses`, erreur: "C-BARYCENTRE" },
        { texte: r`L'ensemble vide`, erreur: "C-CALCUL" },
      ],
      explication: r`La somme des coefficients vaut $2$ : $MA^2 + 2MB^2 - MC^2 = 2MO^2 + OA^2 + 2OB^2 - OC^2 = 2MO^2 + 4 + 8 - 28 = 2MO^2 - 16$. L'égalité donne $MO^2 = 4$. En oubliant le coefficient $2$ devant $MO^2$, on trouverait un rayon $2\sqrt2$.`,
      source: "bac-c-2020-sc-math-ex3 (2.a)",
      relu: false,
    },
  ],
  exercices: [
    {
      id: "cplx-ecrit-01",
      titre: "Équation, carré et lieux de points",
      source: "bac-d-2024-sc-math-ex2",
      difficulte: 2,
      enonce: r`On considère le polynôme $P(z) = z^3 - (8 + i)z^2 + 21z - 8 + 19i$.

**1. a)** Montrer que $z_0 = -i$ est une solution de $P(z) = 0$.

**b)** Déterminer $a$ et $b$ tels que $P(z) = (z + i)(z^2 + az + b)$.

**c)** Résoudre dans $\mathbb{C}$ l'équation $P(z) = 0$.

**2.** On considère les points $A(-i)$, $B(4 - i)$, $C(4 + 3i)$ et $D(3i)$. Écrire sous forme trigonométrique $\dfrac{z_A - 4 + i}{z_C - 4 + i}$ et en déduire la nature du quadrilatère $ABCD$.

**3.** Déterminer l'ensemble $\Gamma_1$ des points $M$ d'affixe $z$ tels que $|z - 4 - 3i| = |z + i|$.`,
      corrige: r`**1. a)** $P(-i) = i + (8 + i) - 21i - 8 + 19i = 0$.

**b)** Identification : $a + i = -(8 + i)$ donc $a = -8 - 2i$ ; $b + ia = 21$ donc $b = 19 + 8i$ ; vérification $ib = -8 + 19i$.

**c)** $\Delta = (8 + 2i)^2 - 4(19 + 8i) = -16 = (4i)^2$ : $z = 4 + 3i$ ou $4 - i$. $S = \{-i ; 4 - i ; 4 + 3i\}$.

**2.** $\dfrac{-4}{4i} = i = \cos\frac{\pi}{2} + i\sin\frac{\pi}{2}$. C'est $\dfrac{z_A - z_B}{z_C - z_B}$ : $BA = BC$ et angle droit en $B$. Les diagonales ont le même milieu $2 + i$ : $ABCD$ est un carré.

**3.** $MC = MA$ : $\Gamma_1$ est la médiatrice de $[AC]$, la droite $(BD)$.`,
      bareme: [
        { question: "1.a", critere: "P(−i) = 0 avec les puissances de i justes", points: 0.5 },
        { question: "1.b", critere: "a = −8 − 2i et b = 19 + 8i par identification", points: 0.75 },
        { question: "1.c", critere: "Δ = (4i)² et les trois solutions", points: 0.75 },
        { question: "2", critere: "Quotient égal à i, sous forme trigonométrique", points: 0.5 },
        { question: "2", critere: "Carré justifié (angle droit, côtés égaux, parallélogramme)", points: 0.75 },
        { question: "3", critere: "Médiatrice de [AC]", points: 0.75 },
      ],
      relu: false,
    },
    {
      id: "cplx-ecrit-02",
      titre: "Racines carrées et puissances",
      source: "bac-d-2025-sn-math-ex2",
      difficulte: 2,
      enonce: r`**1.** $P(z) = z^3 - (2 + 4i)z^2 - (2 - 8i)z + 4 - 12i$.

**a)** Calculer les racines carrées de $-8 + 6i$.

**b)** Résoudre dans $\mathbb{C}$ l'équation $z^2 - (3 + i)z + 4 = 0$.

**c)** Déterminer $z_0$ tel que $P(z) = (z - z_0)\big(z^2 - (3 + i)z + 4\big)$.

**2.** On pose $z_A = 1 - i$, $z_n = (z_A)^n$ pour $n \in \mathbb{N}^*$, et $M_n$ le point d'affixe $z_n$.

**a)** Déterminer les entiers $n$ pour lesquels $M_n$ appartient à l'axe des abscisses.

**b)** Montrer que $M_{2025}$ appartient à la droite $(OA)$.`,
      corrige: r`**1. a)** $(1 + 3i)^2 = -8 + 6i$ : les racines sont $1 + 3i$ et $-1 - 3i$.

**b)** $\Delta = (3 + i)^2 - 16 = -8 + 6i = (1 + 3i)^2$ : $z = 1 - i$ ou $z = 2 + 2i$.

**c)** Termes constants : $-4z_0 = 4 - 12i$, donc $z_0 = -1 + 3i$ ; vérification sur le terme en $z^2$.

**2. a)** $z_A = \sqrt2\,e^{-i\pi/4}$, $z_n = (\sqrt2)^n e^{-in\pi/4}$ ; $M_n \in (Ox) \iff \sin\frac{n\pi}{4} = 0 \iff n$ multiple de $4$.

**b)** $(z_A)^4 = -4$ et $2025 = 4 \times 506 + 1$ : $z_{2025} = 4^{506} z_A$, donc $O$, $A$, $M_{2025}$ alignés.`,
      bareme: [
        { question: "1.a", critere: "Système x² − y² = −8, x² + y² = 10, xy > 0 et les deux racines", points: 0.75 },
        { question: "1.b", critere: "Δ et les deux solutions", points: 0.75 },
        { question: "1.c", critere: "z₀ = −1 + 3i avec vérification", points: 0.5 },
        { question: "2.a", critere: "Forme exponentielle de z_A et Moivre", points: 0.5 },
        { question: "2.a", critere: "n multiple de 4", points: 0.5 },
        { question: "2.b", critere: "z₂₀₂₅ = 4⁵⁰⁶ z_A et conclusion", points: 1 },
      ],
      relu: false,
    },
    {
      id: "cplx-ecrit-03",
      titre: "Triangle et ensembles de points",
      source: "bac-d-2023-sn-math-ex4",
      difficulte: 2,
      enonce: r`**1.** $P(z) = z^3 - (4 + i)z^2 + 7z - 4 - 7i$.

**a)** Écrire $(2 + 4i)^2$ sous forme algébrique.

**b)** Calculer $P(i)$ et déterminer $a$ et $b$ tels que $P(z) = (z - i)(z^2 + az + b)$.

**c)** Résoudre $P(z) = 0$.

**2.** $A(1 - 2i)$, $B(i)$, $C(3 + 2i)$. Écrire sous forme trigonométrique $\dfrac{z_C - i}{z_A - i}$ et en déduire la nature de $ABC$.

**3. a)** Déterminer l'ensemble $\Gamma_1$ des points $M$ tels que $|z - 1 + 2i| = |z - 3 - 2i|$.

**b)** Déterminer l'ensemble $\Gamma_2$ des points $M$ tels que $\arg\left(\dfrac{z - 3 - 2i}{z - 1 + 2i}\right) \equiv \dfrac{\pi}{2} \ [\pi]$.`,
      corrige: r`**1. a)** $(2 + 4i)^2 = -12 + 16i$.

**b)** $P(i) = -i + 4 + i + 7i - 4 - 7i = 0$. Identification : $a = -4$, $b = 7 - 4i$.

**c)** $\Delta = 16 - 4(7 - 4i) = -12 + 16i = (2 + 4i)^2$ : $z = 3 + 2i$ ou $1 - 2i$. Solutions : $i$, $1 - 2i$, $3 + 2i$.

**2.** $\dfrac{3 + i}{1 - 3i} = i = \cos\frac{\pi}{2} + i\sin\frac{\pi}{2}$ : $BC = BA$ et angle droit en $B$, $ABC$ est rectangle isocèle en $B$.

**3. a)** $MA = MC$ : médiatrice de $[AC]$.

**b)** $(\overrightarrow{MA}, \overrightarrow{MC}) \equiv \frac{\pi}{2} \ [\pi]$ : cercle de diamètre $[AC]$ privé de $A$ et $C$.`,
      bareme: [
        { question: "1.a", critere: "(2 + 4i)² = −12 + 16i", points: 0.25 },
        { question: "1.b", critere: "P(i) = 0, puis a = −4 et b = 7 − 4i", points: 0.75 },
        { question: "1.c", critere: "Les trois solutions", points: 0.5 },
        { question: "2", critere: "Quotient i et triangle rectangle isocèle en B", points: 1 },
        { question: "3.a", critere: "Médiatrice de [AC]", points: 0.5 },
        { question: "3.b", critere: "Cercle de diamètre [AC], A et C exclus", points: 1 },
      ],
      relu: false,
    },
    {
      id: "cplx-ecrit-04",
      titre: "Forme algébrique, module, argument",
      difficulte: 1,
      enonce: r`**1.** Écrire sous forme algébrique $z_1 = (2 - 3i)(1 + i)$ et $z_2 = \dfrac{2 + i}{1 - i}$.

**2.** Écrire sous forme exponentielle $a = -1 + i\sqrt3$ et $b = 1 - i$.

**3.** En déduire la forme exponentielle de $ab$, puis calculer $a^6$.

**4.** Résoudre dans $\mathbb{C}$ l'équation $z^2 - 2z + 5 = 0$.`,
      corrige: r`**1.** $z_1 = 2 + 2i - 3i - 3i^2 = 5 - i$. $z_2 = \dfrac{(2 + i)(1 + i)}{(1 - i)(1 + i)} = \dfrac{1 + 3i}{2}$.

**2.** $|a| = 2$, $\cos = -\frac12$, $\sin = \frac{\sqrt3}{2}$ : $a = 2e^{i2\pi/3}$. $|b| = \sqrt2$ : $b = \sqrt2\,e^{-i\pi/4}$.

**3.** $ab = 2\sqrt2\,e^{i(2\pi/3 - \pi/4)} = 2\sqrt2\,e^{i5\pi/12}$. $a^6 = 2^6 e^{i4\pi} = 64$.

**4.** $\Delta = -16 = (4i)^2$ : $z = 1 + 2i$ ou $z = 1 - 2i$.`,
      bareme: [
        { question: "1", critere: "z₁ = 5 − i", points: 0.5 },
        { question: "1", critere: "z₂ = (1 + 3i)/2 avec le conjugué", points: 0.5 },
        { question: "2", critere: "a = 2e^{i2π/3} (quadrant justifié)", points: 0.5 },
        { question: "2", critere: "b = √2 e^{−iπ/4}", points: 0.5 },
        { question: "3", critere: "ab = 2√2 e^{i5π/12} et a⁶ = 64", points: 1 },
        { question: "4", critere: "Δ = (4i)² et les deux solutions", points: 1 },
      ],
      relu: false,
    },
    {
      id: "cplx-ecrit-05",
      titre: "Racines et similitude",
      source: "bac-c-2020-sc-math-ex3",
      difficulte: 3,
      enonce: r`$P(z) = z^3 - (3\sqrt3 + 7i)z^2 + (-8 + 12i\sqrt3)z + 12\sqrt3 - 4i$.

**1. a)** Calculer $P(2i)$ puis résoudre $P(z) = 0$. On note $A$, $B$, $C$ les images des solutions avec $\text{Im}(z_B) < \text{Im}(z_A) < \text{Im}(z_C)$.

**b)** Préciser la nature du triangle $ABC$.

**c)** Montrer que $O$ est le barycentre de $\{(A ; 1) ; (B ; 2) ; (C ; -1)\}$.

**2.** Déterminer l'ensemble $\Gamma_1$ des points $M$ tels que $MA^2 + 2MB^2 - MC^2 = -8$.

**3.** Déterminer l'écriture complexe de la similitude directe $S$ de centre $A$ qui transforme $B$ en $C$, puis son rapport et son angle.`,
      corrige: r`**1. a)** $P(2i) = 0$. $P(z) = (z - 2i)\big(z^2 - (3\sqrt3 + 5i)z + 2 + 6i\sqrt3\big)$, $\Delta = (\sqrt3 + 3i)^2$ : solutions $2i$, $\sqrt3 + i$, $2\sqrt3 + 4i$. Donc $A(2i)$, $B(\sqrt3 + i)$, $C(2\sqrt3 + 4i)$.

**b)** $AB = 2$, $BC = 2\sqrt3$, $AC = 4$ et $AB^2 + BC^2 = AC^2$ : rectangle en $B$.

**c)** $z_A + 2z_B - z_C = 0$ et $1 + 2 - 1 = 2 \neq 0$.

**2.** $MA^2 + 2MB^2 - MC^2 = 2MO^2 - 16$ : $MO^2 = 4$, cercle de centre $O$ et de rayon $2$.

**3.** $k = \dfrac{z_C - z_A}{z_B - z_A} = 1 + i\sqrt3$ : $z' = (1 + i\sqrt3)(z - 2i) + 2i$. Rapport $2$, angle $\frac{\pi}{3}$.`,
      bareme: [
        { question: "1.a", critere: "P(2i) = 0 et factorisation", points: 0.75 },
        { question: "1.a", critere: "Les trois solutions et le placement de A, B, C", points: 0.75 },
        { question: "1.b", critere: "Triangle rectangle en B, justifié", points: 0.5 },
        { question: "1.c", critere: "Barycentre justifié", points: 0.5 },
        { question: "2", critere: "Réduction avec le barycentre et cercle de rayon 2", points: 1 },
        { question: "3", critere: "Écriture complexe, rapport 2 et angle π/3", points: 1 },
      ],
      relu: false,
    },
    {
      id: "cplx-ecrit-06",
      titre: "Lieu de points et ellipse",
      source: "bac-c-2012-sn-math-ex3",
      difficulte: 3,
      enonce: r`Pour $\theta \in [0 ; 2\pi[$, on considère l'équation $E_\theta : z^2 - (6\cos\theta)z + 4 + 5\cos^2\theta = 0$.

**1.** Résoudre $E_\theta$ dans $\mathbb{C}$. On note $z_1$ et $z_2$ les solutions.

**2.** On note $M_1$ et $M_2$ les points d'affixes $z_1$ et $z_2$. Déterminer le lieu $\Gamma$ des points $M_1$ et $M_2$ quand $\theta$ décrit $[0 ; 2\pi[$, et préciser sa nature et ses éléments caractéristiques.

**3.** $f$ associe à $M(z)$ le point $M'(z')$, barycentre de $\{(A_1, -4) ; (B_1, 2) ; (M, 3)\}$ avec $A_1(3)$ et $B_1(2i)$. Écrire $z'$ en fonction de $z$ et reconnaître $f$.`,
      corrige: r`**1.** $\Delta = 36\cos^2\theta - 16 - 20\cos^2\theta = -16\sin^2\theta = (4i\sin\theta)^2$ : $z = 3\cos\theta \pm 2i\sin\theta$.

**2.** $x = 3\cos\theta$, $y = \pm 2\sin\theta$ : $\dfrac{x^2}{9} + \dfrac{y^2}{4} = 1$. Ellipse de centre $O$, $a = 3$, $b = 2$, $c = \sqrt5$, foyers $(\pm\sqrt5 ; 0)$, excentricité $\frac{\sqrt5}{3}$.

**3.** $z' = 3z - 12 + 4i$ : homothétie de rapport $3$ et de centre $6 - 2i$.`,
      bareme: [
        { question: "1", critere: "Δ = (4i sin θ)² et les deux solutions", points: 1 },
        { question: "2", critere: "Équation de l'ellipse", points: 0.75 },
        { question: "2", critere: "Centre, sommets, foyers et excentricité", points: 0.75 },
        { question: "3", critere: "z' = 3z − 12 + 4i", points: 0.5 },
        { question: "3", critere: "Homothétie de rapport 3 et de centre 6 − 2i", points: 0.5 },
      ],
      relu: false,
    },
  ],
};
