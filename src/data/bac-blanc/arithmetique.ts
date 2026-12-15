/**
 * Banque « bac blanc quotidien » : Arithmétique (bac C).
 *
 * Banque DE DÉPART : recopiée sur le serveur (BAC_BLANC_DIR) au premier
 * enregistrement dans /admin/qcm, puis relue et modifiée depuis l'admin.
 * Modifier ce fichier ne change plus rien une fois la banque recopiée. Le premier choix de chaque QCM est le bon (l'ordre est
 * mélangé à l'affichage) ; chaque mauvais choix nomme l'erreur qu'il piège.
 *
 * Les niveaux 4 et 5 sont pris dans les annales de la base (champ source).
 * Dans la base, l'arithmétique n'apparaît qu'au bac C : les niveaux 4 et 5
 * sont donc « début » et « fin » d'exercice de bac C.
 */
import type { ChapitreBanque } from "../../lib/bac-blanc";

const r = String.raw;

export const ARITHMETIQUE: ChapitreBanque = {
  id: "arithmetique",
  nom: "Arithmétique",
  series: "C",
  filieres: ["C"],
  niveaux: {
    1: { titre: "Cours", description: "Définitions et théorèmes : division euclidienne, Bézout, Gauss, congruences." },
    2: { titre: "Méthode", description: "Choisir la bonne méthode avant de calculer." },
    3: { titre: "Exemple corrigé", description: "Trouver l'étape fausse ou compléter une correction." },
    4: { titre: "Bac C, début d'exercice", description: "Vraies questions d'annales : Euclide, équation diophantienne, PGCD." },
    5: { titre: "Bac C, fin d'exercice", description: "Les questions qui font la différence au bac C." },
  },
  erreurs: [
    { id: "A-RESTE", nom: "Reste hors de 0 ≤ r < b dans la division euclidienne", conseil: "Le reste est toujours positif et strictement plus petit que le diviseur, même quand le dividende est négatif." },
    { id: "A-NEGATIF", nom: "Traiter un nombre négatif comme son opposé", conseil: "Pour −17, on cherche q tel que 5q ≤ −17 < 5q + 5 : q = −4, pas −3." },
    { id: "A-DIV-SENS", nom: "Confondre « a divise b » et « b divise a »", conseil: "a | b signifie b = ka : c'est b qui est le multiple." },
    { id: "A-DEF", nom: "Définition approximative", conseil: "Réciter la définition exacte avec « il existe un entier k tel que… »." },
    { id: "A-COMBINAISON", nom: "Mauvaise combinaison linéaire", conseil: "Choisir les coefficients pour faire disparaître n : un diviseur commun de a et b divise toute combinaison au + bv." },
    { id: "A-PREMIERS-ENTRE-EUX", nom: "Confondre « premier » et « premiers entre eux »", conseil: "a et b premiers entre eux veut dire PGCD(a ; b) = 1 ; aucun des deux n'a besoin d'être premier." },
    { id: "A-BEZOUT-RECIPROQUE", nom: "Croire que au + bv = d donne PGCD(a ; b) = d", conseil: "au + bv = d prouve seulement que le PGCD divise d. La réciproque n'est vraie que pour d = 1." },
    { id: "A-GAUSS-HYP", nom: "Gauss appliqué sans vérifier que les nombres sont premiers entre eux", conseil: "Si a | bc ET PGCD(a ; b) = 1, alors a | c. Sans l'hypothèse, c'est faux : 4 | 2 × 6 mais 4 ne divise pas 6." },
    { id: "A-CONG-DEF", nom: "Définition de la congruence mal connue", conseil: "a ≡ b (mod n) signifie que n divise a − b (même reste dans la division par n)." },
    { id: "A-CONG-REGLES", nom: "Règles de calcul des congruences mal connues", conseil: "On peut ajouter, multiplier et élever à une puissance ; on ne peut pas diviser n'importe comment." },
    { id: "A-CONG-DIVISION", nom: "Diviser une congruence", conseil: "On ne divise pas : on multiplie par un inverse modulo n, qui existe seulement si le nombre est premier avec n." },
    { id: "A-CONG-PRODUIT-NUL", nom: "Croire que ab ≡ 0 (mod n) impose a ≡ 0 ou b ≡ 0", conseil: "C'est vrai modulo un nombre premier seulement. Modulo 6 : 2 × 3 ≡ 0. Faire un tableau de congruences." },
    { id: "A-EUCLIDE", nom: "Lemme d'Euclide mal cité", conseil: "Si a = bq + r, alors PGCD(a ; b) = PGCD(b ; r), et ce pour n'importe quels entiers q et r." },
    { id: "A-PREMIER-TEST", nom: "Mauvaise limite pour tester si un nombre est premier", conseil: "On teste les nombres premiers p tels que p² ≤ n, pas au-delà et pas moins." },
    { id: "A-PUISSANCE-CYCLE", nom: "Mauvaise période pour les restes des puissances", conseil: "Chercher le plus petit k tel que a^k ≡ 1 (mod n), puis prendre le reste de l'exposant par k (pas par n)." },
    { id: "A-PUISSANCE-PRODUIT", nom: "Confondre puissance et produit", conseil: "a^n n'est pas n × a : 7^2026 ≡ 2^2026, pas 2 × 2026." },
    { id: "A-MODULE-CHOIX", nom: "Travailler avec le mauvais modulo", conseil: "Le chiffre des unités, c'est le reste modulo 10." },
    { id: "A-SOL-PARTICULIERE", nom: "Erreur sur la solution particulière", conseil: "Vérifier en remplaçant dans l'équation, et multiplier la relation de Bézout par le second membre." },
    { id: "A-SOL-SEULE", nom: "Donner une seule solution au lieu de toutes", conseil: "Une équation ax + by = c a une infinité de solutions, avec un paramètre k ∈ ℤ." },
    { id: "A-SOL-COEFF", nom: "Coefficients inversés dans la solution générale", conseil: "Dans 25x − 9y = 5, c'est 9 qui divise x − x₀ : x = x₀ + 9k et y = y₀ + 25k." },
    { id: "A-SOL-SIGNE", nom: "Mauvais signe dans la solution générale", conseil: "Remplacer la solution générale dans l'équation : les termes en k doivent s'annuler." },
    { id: "A-EUCLIDE-REMONTEE", nom: "Erreur de signe en remontant l'algorithme d'Euclide", conseil: "Vérifier à la fin : 25u + 9v doit valoir exactement 1." },
    { id: "A-LOGIQUE-EXEMPLES", nom: "Croire que quelques exemples prouvent une propriété", conseil: "Des exemples ne démontrent pas un « pour tout n » ; un seul contre-exemple suffit à la réfuter." },
    { id: "A-PREUVE", nom: "Ne pas reconnaître une vraie preuve", conseil: "Une preuve traite tous les cas (tableau de congruences, factorisation, récurrence) ; une liste d'exemples n'en est pas une." },
    { id: "A-RECIPROQUE", nom: "Condition nécessaire prise pour une équivalence", conseil: "Après une analyse, vérifier la réciproque (synthèse)." },
    { id: "A-CAS-OUBLIE", nom: "Un cas oublié dans la discussion", conseil: "Quand le PGCD peut prendre plusieurs valeurs, la réponse dépend de n : faire les cas." },
    { id: "A-FACTORISATION", nom: "Factorisation fausse", conseil: "Redévelopper la factorisation pour la vérifier." },
    { id: "A-PROPRIETE", nom: "Mauvais théorème cité", conseil: "Bézout pour « premiers entre eux », Gauss pour « divise un produit », Euclide pour « p premier divise ab »." },
    { id: "A-ERREUR-PROPAGEE", nom: "Repérer la conséquence d'une erreur au lieu de sa cause", conseil: "Remonter à la première ligne fausse : c'est elle qui coûte les points." },
    { id: "A-VERIF", nom: "Ne pas vérifier le résultat", conseil: "Remplacer la solution dans l'énoncé : 30 secondes qui évitent de perdre la question." },
    { id: "A-CALCUL", nom: "Erreur de calcul", conseil: "Refaire le calcul ligne par ligne et vérifier le résultat final." },
  ],
  qcm: [
    // ─── Niveau 1 : cours ────────────────────────────────────────────────
    {
      id: "arith-1-01",
      niveau: 1,
      enonce: r`Dans la division euclidienne de $-17$ par $5$, quels sont le quotient $q$ et le reste $r$ ?`,
      choix: [
        { texte: r`$q = -4$ et $r = 3$`, juste: true },
        { texte: r`$q = -3$ et $r = -2$`, erreur: "A-RESTE" },
        { texte: r`$q = 3$ et $r = 2$`, erreur: "A-NEGATIF" },
        { texte: r`$q = -4$ et $r = -3$`, erreur: "A-CALCUL" },
      ],
      explication: r`$-17 = 5 \times (-4) + 3$ avec $0 \leq 3 < 5$. Le reste doit être positif : $-17 = 5 \times (-3) - 2$ est une égalité vraie, mais $-2$ n'est pas un reste.`,
      relu: false,
    },
    {
      id: "arith-1-02",
      niveau: 1,
      enonce: r`$a$ et $b$ sont deux entiers, $a \neq 0$. Que signifie « $a$ divise $b$ » ?`,
      choix: [
        { texte: r`Il existe un entier $k$ tel que $b = ka$`, juste: true },
        { texte: r`Il existe un entier $k$ tel que $a = kb$`, erreur: "A-DIV-SENS" },
        { texte: r`$\dfrac{b}{a}$ est un nombre décimal`, erreur: "A-DEF" },
        { texte: r`$a \leq b$ et $b - a$ est pair`, erreur: "A-DEF" },
      ],
      explication: r`$a \mid b$ signifie que $b$ est un multiple de $a$ : $b = ka$ avec $k \in \mathbb{Z}$. Par exemple $3 \mid -12$ car $-12 = (-4) \times 3$, et $\frac{7}{2} = 3{,}5$ est décimal sans que $2$ divise $7$.`,
      relu: false,
    },
    {
      id: "arith-1-03",
      niveau: 1,
      enonce: r`Théorème de Bézout : deux entiers $a$ et $b$ sont premiers entre eux si et seulement si…`,
      choix: [
        { texte: r`il existe deux entiers $u$ et $v$ tels que $au + bv = 1$`, juste: true },
        { texte: r`il existe deux entiers $u$ et $v$ tels que $au + bv = \text{PGCD}(a ; b)$`, erreur: "A-BEZOUT-RECIPROQUE" },
        { texte: r`$a$ et $b$ sont tous les deux premiers`, erreur: "A-PREMIERS-ENTRE-EUX" },
        { texte: r`$a$ ne divise pas $b$ et $b$ ne divise pas $a$`, erreur: "A-PREMIERS-ENTRE-EUX" },
      ],
      explication: r`L'égalité $au + bv = \text{PGCD}(a ; b)$ (identité de Bézout) existe pour tous les couples, elle ne caractérise rien. $4$ et $6$ ne se divisent pas l'un l'autre et pourtant $\text{PGCD}(4 ; 6) = 2$ ; $8$ et $9$ ne sont pas premiers mais sont premiers entre eux.`,
      relu: false,
    },
    {
      id: "arith-1-04",
      niveau: 1,
      enonce: r`Théorème de Gauss : si $a$ divise $bc$, quelle hypothèse permet de conclure que $a$ divise $c$ ?`,
      choix: [
        { texte: r`$a$ et $b$ sont premiers entre eux`, juste: true },
        { texte: r`$a$ et $c$ sont premiers entre eux`, erreur: "A-GAUSS-HYP" },
        { texte: r`$a$ ne divise pas $b$`, erreur: "A-GAUSS-HYP" },
        { texte: r`$b$ est un nombre premier`, erreur: "A-GAUSS-HYP" },
      ],
      explication: r`Gauss : $a \mid bc$ et $\text{PGCD}(a ; b) = 1$ donnent $a \mid c$. Contre-exemple quand on oublie l'hypothèse : $4 \mid 2 \times 6$, $4$ ne divise pas $2$, et pourtant $4$ ne divise pas $6$.`,
      relu: false,
    },
    {
      id: "arith-1-05",
      niveau: 1,
      enonce: r`$n \geq 2$. Que signifie $a \equiv b \pmod{n}$ ?`,
      choix: [
        { texte: r`$n$ divise $a - b$`, juste: true },
        { texte: r`$a - b$ divise $n$`, erreur: "A-DIV-SENS" },
        { texte: r`$a$ et $b$ ont le même quotient dans la division par $n$`, erreur: "A-CONG-DEF" },
        { texte: r`$n$ divise $a + b$`, erreur: "A-CONG-DEF" },
      ],
      explication: r`$a \equiv b \pmod{n}$ équivaut à « $a$ et $b$ ont le même reste dans la division par $n$ », c'est-à-dire $n \mid a - b$. Exemple : $17 \equiv 2 \pmod 5$ car $5 \mid 15$.`,
      relu: false,
    },
    {
      id: "arith-1-06",
      niveau: 1,
      enonce: r`$n \geq 2$ et $a, b, c, d$ sont des entiers. Laquelle de ces propriétés est **fausse** en général ?`,
      choix: [
        { texte: r`Si $ac \equiv bc \pmod n$, alors $a \equiv b \pmod n$`, juste: true },
        { texte: r`Si $a \equiv b \pmod n$, alors $a^k \equiv b^k \pmod n$ pour tout $k \in \mathbb{N}$`, erreur: "A-CONG-REGLES" },
        { texte: r`Si $a \equiv b$ et $c \equiv d \pmod n$, alors $a + c \equiv b + d \pmod n$`, erreur: "A-CONG-REGLES" },
        { texte: r`Si $a \equiv b \pmod n$, alors $ac \equiv bc \pmod n$`, erreur: "A-CONG-REGLES" },
      ],
      explication: r`On ne simplifie pas une congruence : $2 \times 3 \equiv 4 \times 3 \pmod 6$ (car $6 \equiv 12$) mais $2 \not\equiv 4 \pmod 6$. On peut simplifier par $c$ seulement si $c$ est premier avec $n$.`,
      relu: false,
    },
    {
      id: "arith-1-07",
      niveau: 1,
      enonce: r`$a$, $b$, $q$, $r$ sont des entiers avec $a = bq + r$. Que peut-on affirmer ?`,
      choix: [
        { texte: r`$\text{PGCD}(a ; b) = \text{PGCD}(b ; r)$`, juste: true },
        { texte: r`$\text{PGCD}(a ; b) = r$`, erreur: "A-EUCLIDE" },
        { texte: r`$\text{PGCD}(a ; b) = \text{PGCD}(q ; r)$`, erreur: "A-EUCLIDE" },
        { texte: r`$\text{PGCD}(a ; b) = \text{PGCD}(b ; r)$ seulement si $0 \leq r < b$`, erreur: "A-EUCLIDE" },
      ],
      explication: r`Tout diviseur commun de $a$ et $b$ divise $r = a - bq$, et tout diviseur commun de $b$ et $r$ divise $a = bq + r$ : les deux couples ont les mêmes diviseurs communs, quels que soient $q$ et $r$. C'est ce qui fait marcher l'algorithme d'Euclide, mais aussi les calculs du type $\text{PGCD}(2n+1 ; n) = \text{PGCD}(n ; 1)$.`,
      relu: false,
    },
    {
      id: "arith-1-08",
      niveau: 1,
      enonce: r`Pour démontrer que $223$ est premier, quels diviseurs doit-on tester, au minimum ?`,
      choix: [
        { texte: r`$2$, $3$, $5$, $7$, $11$ et $13$`, juste: true },
        { texte: r`$2$, $3$, $5$ et $7$`, erreur: "A-PREMIER-TEST" },
        { texte: r`$2$, $3$, $5$, $7$, $11$, $13$ et $17$`, erreur: "A-PREMIER-TEST" },
        { texte: r`Tous les entiers de $2$ à $111$`, erreur: "A-PREMIER-TEST" },
      ],
      explication: r`Si $223$ avait un diviseur, il en aurait un premier $p$ avec $p^2 \leq 223$. Or $13^2 = 169 \leq 223 < 17^2 = 289$ : il suffit de tester les premiers jusqu'à $13$. Aucun ne divise $223$, donc $223$ est premier.`,
      relu: false,
    },

    // ─── Niveau 2 : méthode ──────────────────────────────────────────────
    {
      id: "arith-2-01",
      niveau: 2,
      enonce: r`Quelle est la méthode attendue pour trouver le reste de $7^{2026}$ dans la division par $5$ ?`,
      choix: [
        { texte: r`Chercher la période des restes de $7^n$ modulo $5$ ($7^4 \equiv 1$), puis utiliser le reste de $2026$ par $4$`, juste: true },
        { texte: r`Utiliser le reste de $2026$ par $5$ comme nouvel exposant`, erreur: "A-PUISSANCE-CYCLE" },
        { texte: r`Écrire $7 \equiv 2$, donc $7^{2026} \equiv 2 \times 2026 \pmod 5$`, erreur: "A-PUISSANCE-PRODUIT" },
        { texte: r`Calculer $7^{2026}$ puis le diviser par $5$`, erreur: "A-MODULE-CHOIX" },
      ],
      explication: r`$7 \equiv 2$ et les restes de $2^n$ modulo $5$ sont $1, 2, 4, 3$ puis recommencent : période $4$. Comme $2026 = 4 \times 506 + 2$, $7^{2026} \equiv 2^2 = 4 \pmod 5$. La période ($4$) n'a rien à voir avec le modulo ($5$).`,
      relu: false,
    },
    {
      id: "arith-2-02",
      niveau: 2,
      enonce: r`Pour résoudre $(E) : 25x - 9y = 5$ dans $\mathbb{Z}^2$, quel est l'enchaînement attendu au bac ?`,
      choix: [
        { texte: r`Solution particulière, soustraction membre à membre, théorème de Gauss, puis vérification des solutions trouvées`, juste: true },
        { texte: r`Tester des valeurs de $x$ jusqu'à trouver une solution, puis conclure`, erreur: "A-SOL-SEULE" },
        { texte: r`Diviser l'équation par $5$, puis appliquer Bézout`, erreur: "A-CONG-DIVISION" },
        { texte: r`Théorème de Gauss directement sur $25x = 9y + 5$, sans solution particulière`, erreur: "A-GAUSS-HYP" },
      ],
      explication: r`Avec $(x_0 ; y_0)$ solution, on obtient $25(x - x_0) = 9(y - y_0)$ ; Gauss (car $\text{PGCD}(25 ; 9) = 1$) donne $9 \mid x - x_0$, puis on vérifie que tous les couples trouvés conviennent. Sur $25x = 9y + 5$, Gauss ne s'applique pas : le second membre n'est pas un produit.`,
      relu: false,
    },
    {
      id: "arith-2-03",
      niveau: 2,
      enonce: r`Comment démontrer que, pour tout entier naturel $n$, $n$ et $2n + 1$ sont premiers entre eux ?`,
      choix: [
        { texte: r`Écrire $1 \times (2n+1) - 2 \times n = 1$ et appliquer le théorème de Bézout`, juste: true },
        { texte: r`Vérifier pour $n = 1$, $2$ et $3$`, erreur: "A-LOGIQUE-EXEMPLES" },
        { texte: r`Dire que $2n + 1$ est impair, donc premier`, erreur: "A-PREMIERS-ENTRE-EUX" },
        { texte: r`Écrire $(2n + 1) - n = n + 1$ et appliquer le théorème de Bézout`, erreur: "A-COMBINAISON" },
      ],
      explication: r`Bézout demande une combinaison égale à $1$ : $(2n+1) \times 1 + n \times (-2) = 1$. Les exemples ne prouvent rien pour tout $n$, et un impair n'est pas forcément premier ($9$, $15$…).`,
      relu: false,
    },
    {
      id: "arith-2-04",
      niveau: 2,
      enonce: r`Soit $d = \text{PGCD}(n + 3 ; 2n + 1)$. Comment trouver les valeurs possibles de $d$ ?`,
      choix: [
        { texte: r`$d$ divise $2(n + 3) - (2n + 1)$, nombre qui ne dépend pas de $n$`, juste: true },
        { texte: r`$d$ divise $(n + 3) + (2n + 1) = 3n + 4$, donc $d$ est un diviseur de $3n + 4$`, erreur: "A-COMBINAISON" },
        { texte: r`$d = n + 3$, car c'est le plus petit des deux nombres`, erreur: "A-DEF" },
        { texte: r`$d$ divise $\dfrac{2n + 1}{n + 3}$`, erreur: "A-COMBINAISON" },
      ],
      explication: r`On cherche une combinaison où $n$ disparaît : $2(n+3) - (2n+1) = 5$, donc $d \in \{1 ; 5\}$. Ensuite on cherche pour quels $n$ on a $d = 5$.`,
      relu: false,
    },
    {
      id: "arith-2-05",
      niveau: 2,
      enonce: r`On veut démontrer que pour tout entier $n$, $n^3 - n$ est divisible par $3$. Laquelle de ces méthodes **ne prouve pas** le résultat ?`,
      choix: [
        { texte: r`Vérifier que $0^3 - 0$, $1^3 - 1$, … , $5^3 - 5$ sont divisibles par $3$`, juste: true },
        { texte: r`Faire un tableau des restes modulo $3$ selon que $n \equiv 0$, $1$ ou $2$`, erreur: "A-PREUVE" },
        { texte: r`Écrire $n^3 - n = (n - 1)n(n + 1)$, produit de trois entiers consécutifs`, erreur: "A-PREUVE" },
        { texte: r`Faire une récurrence sur $n \in \mathbb{N}$, puis utiliser $(-n)^3 - (-n) = -(n^3 - n)$`, erreur: "A-PREUVE" },
      ],
      explication: r`Six exemples ne couvrent pas tous les entiers. Le tableau de congruences, lui, traite tous les cas possibles ; trois entiers consécutifs contiennent toujours un multiple de $3$ ; la récurrence fonctionne aussi.`,
      relu: false,
    },
    {
      id: "arith-2-06",
      niveau: 2,
      enonce: r`Comment résoudre $3x \equiv 4 \pmod 7$ ?`,
      choix: [
        { texte: r`Multiplier les deux membres par un entier $k$ tel que $3k \equiv 1 \pmod 7$`, juste: true },
        { texte: r`Diviser par $3$ : $x \equiv \dfrac{4}{3} \pmod 7$`, erreur: "A-CONG-DIVISION" },
        { texte: r`Soustraire $3$ : $x \equiv 4 - 3 = 1 \pmod 7$`, erreur: "A-CONG-REGLES" },
        { texte: r`Conclure qu'il n'y a pas de solution car $3$ ne divise pas $4$`, erreur: "A-CONG-DIVISION" },
      ],
      explication: r`$3 \times 5 = 15 \equiv 1 \pmod 7$ : $5$ est un inverse de $3$. En multipliant par $5$ : $x \equiv 20 \equiv 6 \pmod 7$. Vérification : $3 \times 6 = 18 \equiv 4$.`,
      relu: false,
    },
    {
      id: "arith-2-07",
      niveau: 2,
      enonce: r`Comment trouver le chiffre des unités de $3^{2025}$ ?`,
      choix: [
        { texte: r`Travailler modulo $10$ : les restes de $3^n$ sont $3, 9, 7, 1$ (période $4$)`, juste: true },
        { texte: r`Travailler modulo $3$`, erreur: "A-MODULE-CHOIX" },
        { texte: r`Prendre le chiffre des unités de $2025$ comme exposant : $3^5$`, erreur: "A-PUISSANCE-CYCLE" },
        { texte: r`Prendre le chiffre des unités de $3 \times 2025$`, erreur: "A-PUISSANCE-PRODUIT" },
      ],
      explication: r`Le chiffre des unités est le reste modulo $10$. $3^4 = 81 \equiv 1 \pmod{10}$ et $2025 = 4 \times 506 + 1$, donc $3^{2025} \equiv 3 \pmod{10}$ : le chiffre des unités est $3$.`,
      relu: false,
    },
    {
      id: "arith-2-08",
      niveau: 2,
      enonce: r`Pour démontrer que $\text{PGCD}(a ; b) = \text{PGCD}(a ; b - ka)$ pour tout entier $k$, que faut-il montrer ?`,
      choix: [
        { texte: r`Que les couples $(a ; b)$ et $(a ; b - ka)$ ont exactement les mêmes diviseurs communs`, juste: true },
        { texte: r`Que $a$ divise $b - ka$`, erreur: "A-DIV-SENS" },
        { texte: r`Que l'égalité est vraie pour $a = 2$, $b = 6$ et $k = 1$`, erreur: "A-LOGIQUE-EXEMPLES" },
        { texte: r`Que $\text{PGCD}(a ; b)$ divise $b - ka$`, erreur: "A-RECIPROQUE" },
      ],
      explication: r`Montrer seulement que $\text{PGCD}(a ; b)$ divise $b - ka$ ne donne qu'un sens. Il faut les deux inclusions : un diviseur commun de $a$ et $b$ divise $b - ka$, et un diviseur commun de $a$ et $b - ka$ divise $b = (b - ka) + ka$.`,
      relu: false,
    },

    // ─── Niveau 3 : exemple corrigé ──────────────────────────────────────
    {
      id: "arith-3-01",
      niveau: 3,
      enonce: r`Un élève résout $7x \equiv 3 \pmod{12}$ :

1. $7 \times 7 = 49 = 4 \times 12 + 1$, donc $7 \times 7 \equiv 1 \pmod{12}$.
2. En multipliant par $7$ : $49x \equiv 21 \pmod{12}$.
3. Comme $49 \equiv 1$, on obtient $x \equiv 21 \equiv 7 \pmod{12}$.
4. Les solutions sont les entiers $x = 7 + 12k$, $k \in \mathbb{Z}$.

Quelle étape est fausse ?`,
      choix: [
        { texte: r`L'étape 3`, juste: true },
        { texte: r`L'étape 1`, erreur: "A-CONG-REGLES" },
        { texte: r`L'étape 2`, erreur: "A-CONG-REGLES" },
        { texte: r`Aucune, la correction est juste`, erreur: "A-VERIF" },
      ],
      explication: r`$21 = 12 + 9$, donc $21 \equiv 9 \pmod{12}$ et les solutions sont $x = 9 + 12k$. La vérification le montre tout de suite : $7 \times 7 = 49 \equiv 1$, pas $3$ ; alors que $7 \times 9 = 63 = 5 \times 12 + 3$.`,
      relu: false,
    },
    {
      id: "arith-3-02",
      niveau: 3,
      enonce: r`Correction (bac C 2013) : l'algorithme d'Euclide donne $25 = 2 \times 9 + 7$, $9 = 1 \times 7 + 2$, $7 = 3 \times 2 + 1$, puis en remontant $1 = 4 \times 25 - 11 \times 9$.

Quelle solution particulière de $(E) : 25x - 9y = 5$ faut-il écrire ensuite ?`,
      choix: [
        { texte: r`$(20 ; 55)$`, juste: true },
        { texte: r`$(4 ; 11)$`, erreur: "A-SOL-PARTICULIERE" },
        { texte: r`$(20 ; -55)$`, erreur: "A-SOL-SIGNE" },
        { texte: r`$(4 ; -11)$`, erreur: "A-SOL-PARTICULIERE" },
      ],
      explication: r`On multiplie l'égalité par $5$ : $25 \times 20 - 9 \times 55 = 5$. Attention au signe : l'équation contient $-9y$, donc $y_0 = 55$ (et non $-55$). $(4 ; 11)$ est solution de $25x - 9y = 1$, pas de $(E)$.`,
      source: "bac-c-2013-sn-math-ex1 (1.a)",
      relu: false,
    },
    {
      id: "arith-3-03",
      niveau: 3,
      enonce: r`Un élève résout $(E) : 25x - 9y = 5$, dont $(20 ; 55)$ est une solution :

1. $25(x - 20) = 9(y - 55)$.
2. $25$ divise $9(y - 55)$ et $\text{PGCD}(25 ; 9) = 1$, donc $25$ divise $y - 55$ (Gauss).
3. Donc $y = 55 + 9k$, avec $k \in \mathbb{Z}$.
4. En remplaçant, $x = 20 + 25k$.

Quelle est la première étape fausse ?`,
      choix: [
        { texte: r`L'étape 3`, juste: true },
        { texte: r`L'étape 2`, erreur: "A-GAUSS-HYP" },
        { texte: r`L'étape 4`, erreur: "A-ERREUR-PROPAGEE" },
        { texte: r`Aucune, la correction est juste`, erreur: "A-VERIF" },
      ],
      explication: r`$25 \mid y - 55$ donne $y = 55 + 25k$, et de même $9 \mid x - 20$ donne $x = 20 + 9k$. Les solutions sont $(20 + 9k ; 55 + 25k)$. L'étape 4 est fausse aussi, mais c'est une conséquence de l'étape 3.`,
      source: "bac-c-2013-sn-math-ex1 (1.b)",
      relu: false,
    },
    {
      id: "arith-3-04",
      niveau: 3,
      enonce: r`Soit $d = \text{PGCD}(n + 3 ; 2n + 1)$. Un élève écrit :

1. $d$ divise $n + 3$ et $d$ divise $2n + 1$.
2. Donc $d$ divise $2(n + 3) - (2n + 1) = 7$.
3. Donc $d \in \{1 ; 7\}$.
4. $d = 7$ si et seulement si $7$ divise $n + 3$.

Quelle est la première étape fausse ?`,
      choix: [
        { texte: r`L'étape 2`, juste: true },
        { texte: r`L'étape 1`, erreur: "A-DEF" },
        { texte: r`L'étape 3`, erreur: "A-ERREUR-PROPAGEE" },
        { texte: r`L'étape 4`, erreur: "A-ERREUR-PROPAGEE" },
      ],
      explication: r`$2(n + 3) - (2n + 1) = 2n + 6 - 2n - 1 = 5$. Donc $d \in \{1 ; 5\}$, et $d = 5$ si et seulement si $5 \mid n + 3$, c'est-à-dire $n \equiv 2 \pmod 5$ (alors $2n + 1 \equiv 5 \equiv 0$ aussi).`,
      relu: false,
    },
    {
      id: "arith-3-05",
      niveau: 3,
      enonce: r`On a montré que $2^3 = 8 \equiv 1 \pmod 7$. Compléter la correction : si $n = 3k + 2$ avec $k \in \mathbb{N}$, alors $2^n \equiv \ ?\ \pmod 7$.`,
      choix: [
        { texte: r`$4$`, juste: true },
        { texte: r`$2$`, erreur: "A-PUISSANCE-CYCLE" },
        { texte: r`$1$`, erreur: "A-PUISSANCE-CYCLE" },
        { texte: r`$6$`, erreur: "A-PUISSANCE-PRODUIT" },
      ],
      explication: r`$2^{3k+2} = (2^3)^k \times 2^2 \equiv 1^k \times 4 = 4 \pmod 7$. Les restes de $2^n$ modulo $7$ sont $1, 2, 4$ selon que $n \equiv 0, 1, 2 \pmod 3$.`,
      relu: false,
    },
    {
      id: "arith-3-06",
      niveau: 3,
      enonce: r`Correction (bac C 2013) : « $25x^2 - 9y^2 = 5$ n'a pas de solution entière ».

1. $9y^2 = 25x^2 - 5$ est un multiple de $5$.
2. $5$ est premier avec $9$, donc $5$ divise $y^2$ (Gauss).
3. Donc $5$ divise $y$.
4. Avec $y = 5y'$ : $5x^2 - 45y'^2 = 1$, impossible car $5$ divise le membre de gauche.

Quelle propriété justifie l'étape 3 ?`,
      choix: [
        { texte: r`Si un nombre premier $p$ divise $y^2$, alors $p$ divise $y$`, juste: true },
        { texte: r`Tout diviseur de $y^2$ divise $y$`, erreur: "A-PROPRIETE" },
        { texte: r`Le théorème de Bézout`, erreur: "A-PROPRIETE" },
        { texte: r`Si $5$ divise $y^2$, alors $25$ divise $y$`, erreur: "A-CALCUL" },
      ],
      explication: r`C'est le lemme d'Euclide (ou Gauss) avec $p$ premier : $p \mid y \times y$ donc $p \mid y$. Sans « premier », c'est faux : $4 \mid 2^2$ mais $4$ ne divise pas $2$.`,
      source: "bac-c-2013-sn-math-ex1 (2.c)",
      relu: false,
    },
    {
      id: "arith-3-07",
      niveau: 3,
      enonce: r`Correction (bac C 2020) : $n \geq 2$, $a = n - 2$, $b = 2n - 1$ et $d = \text{PGCD}(a ; b)$. On a $b - 2a = 3$, donc $d \in \{1 ; 3\}$.

Compléter : $d = 3$ si et seulement si…`,
      choix: [
        { texte: r`$n \equiv 2 \pmod 3$`, juste: true },
        { texte: r`$n \equiv 0 \pmod 3$`, erreur: "A-CALCUL" },
        { texte: r`$n \equiv 1 \pmod 3$`, erreur: "A-CALCUL" },
        { texte: r`toujours, puisque $d$ divise $3$`, erreur: "A-BEZOUT-RECIPROQUE" },
      ],
      explication: r`$d = 3$ demande $3 \mid n - 2$, soit $n \equiv 2 \pmod 3$ ; alors $2n - 1 \equiv 3 \equiv 0$ aussi. « $d$ divise $3$ » laisse deux possibilités, $1$ ou $3$ : pour $n = 3$, $\text{PGCD}(1 ; 5) = 1$.`,
      source: "bac-c-2020-sc-math-ex1 (2.b)",
      relu: false,
    },
    {
      id: "arith-3-08",
      niveau: 3,
      enonce: r`Un élève a trouvé deux entiers $u$ et $v$ tels que $au + bv = 3$, et il conclut : « donc $\text{PGCD}(a ; b) = 3$ ». Que penser de ce raisonnement ?`,
      choix: [
        { texte: r`Il est faux : on sait seulement que $\text{PGCD}(a ; b)$ divise $3$`, juste: true },
        { texte: r`Il est juste, c'est le théorème de Bézout`, erreur: "A-BEZOUT-RECIPROQUE" },
        { texte: r`Il est juste si $u$ et $v$ sont positifs`, erreur: "A-BEZOUT-RECIPROQUE" },
        { texte: r`Il est faux : on peut conclure que $\text{PGCD}(a ; b) = 1$`, erreur: "A-BEZOUT-RECIPROQUE" },
      ],
      explication: r`Le PGCD divise toute combinaison $au + bv$, donc il divise $3$ : il vaut $1$ ou $3$. Exemple : $2 \times 0 + 3 \times 1 = 3$ alors que $\text{PGCD}(2 ; 3) = 1$. Seul le cas $au + bv = 1$ permet de conclure.`,
      relu: false,
    },

    // ─── Niveau 4 : bac C, début d'exercice ──────────────────────────────
    {
      id: "arith-4-01",
      niveau: 4,
      enonce: r`**Bac C 2013 (session normale), exercice 1.** On considère $(E) : 25x - 9y = 5$.

En utilisant l'algorithme d'Euclide, quels entiers relatifs $u$ et $v$ vérifient $25u + 9v = 1$ ?`,
      choix: [
        { texte: r`$u = 4$ et $v = -11$`, juste: true },
        { texte: r`$u = -4$ et $v = 11$`, erreur: "A-EUCLIDE-REMONTEE" },
        { texte: r`$u = 4$ et $v = 11$`, erreur: "A-EUCLIDE-REMONTEE" },
        { texte: r`$u = 2$ et $v = -5$`, erreur: "A-CALCUL" },
      ],
      explication: r`$25 = 2 \times 9 + 7$ ; $9 = 7 + 2$ ; $7 = 3 \times 2 + 1$. Donc $1 = 7 - 3 \times 2 = 4 \times 7 - 3 \times 9 = 4 \times 25 - 11 \times 9$. Vérification : $100 - 99 = 1$.`,
      source: "bac-c-2013-sn-math-ex1 (1.a)",
      relu: false,
    },
    {
      id: "arith-4-02",
      niveau: 4,
      enonce: r`**Bac C 2013 (session normale), exercice 1.** $(20 ; 55)$ est une solution de $(E) : 25x - 9y = 5$. Quel est l'ensemble des solutions de $(E)$ ?`,
      choix: [
        { texte: r`$\{(20 + 9k ; 55 + 25k),\ k \in \mathbb{Z}\}$`, juste: true },
        { texte: r`$\{(20 + 25k ; 55 + 9k),\ k \in \mathbb{Z}\}$`, erreur: "A-SOL-COEFF" },
        { texte: r`$\{(20 + 9k ; 55 - 25k),\ k \in \mathbb{Z}\}$`, erreur: "A-SOL-SIGNE" },
        { texte: r`$\{(20 ; 55)\}$`, erreur: "A-SOL-SEULE" },
      ],
      explication: r`$25(x - 20) = 9(y - 55)$ et $\text{PGCD}(25 ; 9) = 1$ : Gauss donne $9 \mid x - 20$, donc $x = 20 + 9k$, puis $y = 55 + 25k$. Réciproquement, $25(20 + 9k) - 9(55 + 25k) = 500 - 495 = 5$.`,
      source: "bac-c-2013-sn-math-ex1 (1.b)",
      relu: false,
    },
    {
      id: "arith-4-03",
      niveau: 4,
      enonce: r`**Bac C 2013 (session normale), exercice 1.** $(x ; y)$ est une solution de $(E) : 25x - 9y = 5$ et $d = \text{PGCD}(x ; y)$. Quelles sont les valeurs possibles de $d$ ?`,
      choix: [
        { texte: r`$d \in \{1 ; 5\}$`, juste: true },
        { texte: r`$d = 1$ toujours`, erreur: "A-BEZOUT-RECIPROQUE" },
        { texte: r`$d \in \{1 ; 5 ; 25\}$`, erreur: "A-COMBINAISON" },
        { texte: r`$d \in \{1 ; 3 ; 5 ; 9\}$`, erreur: "A-COMBINAISON" },
      ],
      explication: r`$d$ divise $x$ et $y$, donc divise $25x - 9y = 5$ : $d \in \{1 ; 5\}$. Les deux valeurs sont atteintes : $(20 ; 55)$ donne $d = 5$, et $(29 ; 80)$ (pour $k = 1$) donne $d = 1$.`,
      source: "bac-c-2013-sn-math-ex1 (2.a)",
      relu: false,
    },
    {
      id: "arith-4-04",
      niveau: 4,
      enonce: r`**Bac C 2013 (session normale), exercice 1.** Les solutions de $(E)$ sont $(20 + 9k ; 55 + 25k)$, $k \in \mathbb{Z}$. Pour quelles valeurs de $k$ les nombres $x$ et $y$ sont-ils premiers entre eux ?`,
      choix: [
        { texte: r`Quand $k$ n'est pas un multiple de $5$`, juste: true },
        { texte: r`Quand $k$ est un multiple de $5$`, erreur: "A-CALCUL" },
        { texte: r`Pour tout $k$, car $\text{PGCD}(25 ; 9) = 1$`, erreur: "A-BEZOUT-RECIPROQUE" },
        { texte: r`Quand $k$ est impair`, erreur: "A-CALCUL" },
      ],
      explication: r`$y = 55 + 25k$ est toujours multiple de $5$. Donc $d = 5$ si et seulement si $5 \mid x = 20 + 9k$, c'est-à-dire $5 \mid 9k$, soit $5 \mid k$. Ainsi $x$ et $y$ sont premiers entre eux quand $k$ n'est pas multiple de $5$.`,
      source: "bac-c-2013-sn-math-ex1 (2.b)",
      relu: false,
    },
    {
      id: "arith-4-05",
      niveau: 4,
      enonce: r`**Bac C 2020 (session complémentaire), exercice 1.** $n \geq 2$. Quelle égalité justifie directement que $n$ et $2n - 1$ sont premiers entre eux ?`,
      choix: [
        { texte: r`$2 \times n - 1 \times (2n - 1) = 1$`, juste: true },
        { texte: r`$(2n - 1) - n = n - 1$`, erreur: "A-COMBINAISON" },
        { texte: r`$2n - 1$ est impair`, erreur: "A-PREMIERS-ENTRE-EUX" },
        { texte: r`$n(2n - 1) = 2n^2 - n$`, erreur: "A-PROPRIETE" },
      ],
      explication: r`Une combinaison à coefficients entiers égale à $1$ suffit, par le théorème de Bézout : $2 \times n + (-1) \times (2n - 1) = 1$.`,
      source: "bac-c-2020-sc-math-ex1 (1)",
      relu: false,
    },
    {
      id: "arith-4-06",
      niveau: 4,
      enonce: r`**Bac C 2020 (session complémentaire), exercice 1.** $p = n^3 + n^2 - 6n$ et $q = 2n^2 + 5n - 3$. Quelles factorisations montrent que $p$ et $q$ sont divisibles par $n + 3$ ?`,
      choix: [
        { texte: r`$p = n(n - 2)(n + 3)$ et $q = (2n - 1)(n + 3)$`, juste: true },
        { texte: r`$p = n(n + 2)(n - 3)$ et $q = (2n + 1)(n - 3)$`, erreur: "A-FACTORISATION" },
        { texte: r`$p = n(n - 2)(n + 3)$ et $q = (2n + 1)(n + 3)$`, erreur: "A-FACTORISATION" },
        { texte: r`$p = n^2(n + 3)$ et $q = (2n - 1)(n + 3)$`, erreur: "A-FACTORISATION" },
      ],
      explication: r`$n^2 + n - 6$ a pour racines $2$ et $-3$ : $p = n(n - 2)(n + 3)$. $2n^2 + 5n - 3$ a pour racines $\frac{1}{2}$ et $-3$ : $q = (2n - 1)(n + 3)$. En redéveloppant, $(2n + 1)(n + 3) = 2n^2 + 7n + 3 \neq q$.`,
      source: "bac-c-2020-sc-math-ex1 (2.c)",
      relu: false,
    },
    {
      id: "arith-4-07",
      niveau: 4,
      enonce: r`**Bac C 2020 (session complémentaire), exercice 1.** On a montré que $\text{PGCD}(p ; q) = 3(n + 3)$ si $n + 1$ est multiple de $3$, et $n + 3$ sinon. Que vaut $\text{PGCD}(p ; q)$ pour $n = 2020$ ?`,
      choix: [
        { texte: r`$2023$`, juste: true },
        { texte: r`$6069$`, erreur: "A-CALCUL" },
        { texte: r`$2021$`, erreur: "A-CALCUL" },
        { texte: r`$3$`, erreur: "A-CAS-OUBLIE" },
      ],
      explication: r`$n + 1 = 2021$ : la somme des chiffres vaut $5$, donc $2021$ n'est pas multiple de $3$. On est dans le cas « sinon » : $\text{PGCD}(p ; q) = 2020 + 3 = 2023$.`,
      source: "bac-c-2020-sc-math-ex1 (4)",
      relu: false,
    },
    {
      id: "arith-4-08",
      niveau: 4,
      enonce: r`**Bac C 2014 (session complémentaire), exercice 1.** $(-4 ; 7)$ est une solution de $(E) : 11x + 9y = 19$. Quel est l'ensemble des solutions de $(E)$ ?`,
      choix: [
        { texte: r`$\{(-4 + 9k ; 7 - 11k),\ k \in \mathbb{Z}\}$`, juste: true },
        { texte: r`$\{(-4 + 9k ; 7 + 11k),\ k \in \mathbb{Z}\}$`, erreur: "A-SOL-SIGNE" },
        { texte: r`$\{(-4 + 11k ; 7 - 9k),\ k \in \mathbb{Z}\}$`, erreur: "A-SOL-COEFF" },
        { texte: r`$\{(-4 ; 7)\}$`, erreur: "A-SOL-SEULE" },
      ],
      explication: r`$11(x + 4) = -9(y - 7)$ et $\text{PGCD}(11 ; 9) = 1$, donc $9 \mid x + 4$ : $x = -4 + 9k$, puis $11 \times 9k = -9(y - 7)$ donne $y = 7 - 11k$. Ici l'équation a un « $+$ » : les signes des deux termes en $k$ sont opposés.`,
      source: "bac-c-2014-sc-math-ex1 (1.b)",
      relu: false,
    },

    // ─── Niveau 5 : bac C, fin d'exercice ────────────────────────────────
    {
      id: "arith-5-01",
      niveau: 5,
      enonce: r`**Bac C 2013 (session normale), exercice 1.** Peut-on trouver un couple d'entiers $(x ; y)$ tel que $(x^2 ; y^2)$ soit solution de $(E) : 25x - 9y = 5$ ?`,
      choix: [
        { texte: r`Non : $5$ divise $y$, et en posant $y = 5y'$ on obtient $5x^2 - 45y'^2 = 1$, impossible`, juste: true },
        { texte: r`Non, car $25$ et $9$ sont des carrés`, erreur: "A-PROPRIETE" },
        { texte: r`Oui, il suffit de prendre $k$ tel que $20 + 9k$ et $55 + 25k$ soient des carrés`, erreur: "A-LOGIQUE-EXEMPLES" },
        { texte: r`On ne peut pas savoir sans essayer toutes les valeurs de $k$`, erreur: "A-LOGIQUE-EXEMPLES" },
      ],
      explication: r`$9y^2 = 25x^2 - 5$ est multiple de $5$ et $\text{PGCD}(5 ; 9) = 1$, donc $5 \mid y^2$, puis $5 \mid y$ car $5$ est premier. Ensuite $25x^2 - 225y'^2 = 5$ donne $5x^2 - 45y'^2 = 1$ : le membre de gauche est multiple de $5$, pas $1$. Aucun couple ne convient.`,
      source: "bac-c-2013-sn-math-ex1 (2.c)",
      relu: false,
    },
    {
      id: "arith-5-02",
      niveau: 5,
      enonce: r`**Bac C 2020 (session complémentaire), exercice 1.** $S = \text{PGCD}\big(n(n - 2) ; 2n - 1\big)$ et l'on sait que $S$ et $n$ sont premiers entre eux. Pourquoi $S$ divise-t-il $n - 2$ ?`,
      choix: [
        { texte: r`$S$ divise $n(n - 2)$ et $S$ est premier avec $n$ : c'est le théorème de Gauss`, juste: true },
        { texte: r`$S$ divise le produit $n(n - 2)$, donc il divise $n$ ou $n - 2$`, erreur: "A-GAUSS-HYP" },
        { texte: r`$S$ divise $2n - 1$, et $2n - 1$ divise $n - 2$`, erreur: "A-DIV-SENS" },
        { texte: r`Par le théorème de Bézout, puisque $S$ et $n$ sont premiers entre eux`, erreur: "A-PROPRIETE" },
      ],
      explication: r`Un diviseur d'un produit ne divise pas forcément l'un des facteurs ($6 \mid 4 \times 9$ sans diviser ni $4$ ni $9$). Ici l'hypothèse « $S$ premier avec $n$ » est exactement celle du théorème de Gauss.`,
      source: "bac-c-2020-sc-math-ex1 (3.c)",
      relu: false,
    },
    {
      id: "arith-5-03",
      niveau: 5,
      enonce: r`**Bac C 2020 (session complémentaire), exercice 1.** $p = n(n - 2)(n + 3)$, $q = (2n - 1)(n + 3)$ et $d = \text{PGCD}(n - 2 ; 2n - 1)$ vaut $3$ si $n + 1$ est multiple de $3$, $1$ sinon. On a aussi montré que $\text{PGCD}\big(n(n - 2) ; 2n - 1\big) = d$. Que vaut $\text{PGCD}(p ; q)$ ?`,
      choix: [
        { texte: r`$3(n + 3)$ si $n + 1$ est multiple de $3$, et $n + 3$ sinon`, juste: true },
        { texte: r`$n + 3$ dans tous les cas`, erreur: "A-CAS-OUBLIE" },
        { texte: r`$3$ si $n + 1$ est multiple de $3$, et $1$ sinon`, erreur: "A-CAS-OUBLIE" },
        { texte: r`$3(n + 3)$ dans tous les cas`, erreur: "A-CAS-OUBLIE" },
      ],
      explication: r`$\text{PGCD}(ka ; kb) = k\,\text{PGCD}(a ; b)$ pour $k > 0$ : $\text{PGCD}(p ; q) = (n + 3)\,\text{PGCD}\big(n(n - 2) ; 2n - 1\big) = (n + 3)d$. Il ne faut perdre ni le facteur commun $n + 3$, ni la discussion sur $d$.`,
      source: "bac-c-2020-sc-math-ex1 (3.d)",
      relu: false,
    },
    {
      id: "arith-5-04",
      niveau: 5,
      enonce: r`Pour quels entiers naturels $n$ le nombre $2^n + 1$ est-il divisible par $9$ ?`,
      choix: [
        { texte: r`Les $n$ de la forme $6k + 3$, $k \in \mathbb{N}$`, juste: true },
        { texte: r`Les $n$ de la forme $3k$, $k \in \mathbb{N}$`, erreur: "A-PUISSANCE-CYCLE" },
        { texte: r`Les $n$ de la forme $6k + 2$, $k \in \mathbb{N}$`, erreur: "A-CALCUL" },
        { texte: r`Aucun $n$`, erreur: "A-VERIF" },
      ],
      explication: r`Les restes de $2^n$ modulo $9$ sont $1, 2, 4, 8, 7, 5$ puis recommencent (période $6$). On veut $2^n \equiv -1 \equiv 8$, ce qui arrive pour $n \equiv 3 \pmod 6$. Vérification : $2^3 + 1 = 9$. Pour $n = 6$, $2^6 + 1 = 65$ n'est pas divisible par $9$.`,
      relu: false,
    },
    {
      id: "arith-5-05",
      niveau: 5,
      enonce: r`**Bac C 2014 (session complémentaire), exercice 1.** Les solutions de $11x + 9y = 19$ sont $(-4 + 9k ; 7 - 11k)$. Une variable aléatoire prend les valeurs $-4$, $7$ et $8$ avec les probabilités $p_1 = \dfrac{x - 4}{9}$, $p_2 = \dfrac{2x - y - 8}{9}$ et $p_3 = \dfrac{8x + 10y + 2}{9}$. Pour quel couple $(x ; y)$ ces nombres sont-ils des probabilités ?`,
      choix: [
        { texte: r`$(5 ; -4)$`, juste: true },
        { texte: r`$(-4 ; 7)$`, erreur: "A-SOL-PARTICULIERE" },
        { texte: r`$(14 ; -15)$`, erreur: "A-VERIF" },
        { texte: r`$(5 ; 4)$`, erreur: "A-SOL-SIGNE" },
      ],
      explication: r`Avec $x = -4 + 9k$ et $y = 7 - 11k$ : $9p_1 = 9k - 8$, $9p_2 = 29k - 23$, $9p_3 = 40 - 38k$. Les trois sont positifs seulement pour $k = 1$, d'où $(x ; y) = (5 ; -4)$ et $p_1 = \frac19$, $p_2 = \frac69$, $p_3 = \frac29$ (somme $1$). Pour $k = 0$, $p_1 < 0$ ; pour $k = 2$, $p_3 < 0$.`,
      source: "bac-c-2014-sc-math-ex1 (2.a)",
      relu: false,
    },
    {
      id: "arith-5-06",
      niveau: 5,
      enonce: r`Quel est le plus grand entier qui divise $n^5 - n$ pour **tout** entier $n$ ?`,
      choix: [
        { texte: r`$30$`, juste: true },
        { texte: r`$5$`, erreur: "A-CAS-OUBLIE" },
        { texte: r`$60$`, erreur: "A-LOGIQUE-EXEMPLES" },
        { texte: r`$120$`, erreur: "A-LOGIQUE-EXEMPLES" },
      ],
      explication: r`$n^5 - n = (n - 1)n(n + 1)(n^2 + 1)$ est divisible par $2$ et $3$ (trois entiers consécutifs) et par $5$ (petit théorème de Fermat, ou tableau modulo $5$), donc par $30$. Pour $n = 2$, $n^5 - n = 30$ : on ne peut pas faire mieux. $3^5 - 3 = 240$ est divisible par $120$, mais un exemple ne suffit pas.`,
      relu: false,
    },
    {
      id: "arith-5-07",
      niveau: 5,
      enonce: r`$n$ est un entier naturel. Que vaut $\text{PGCD}(n^2 + 1 ; n + 1)$ ?`,
      choix: [
        { texte: r`$2$ si $n$ est impair, $1$ si $n$ est pair`, juste: true },
        { texte: r`$1$ dans tous les cas`, erreur: "A-CAS-OUBLIE" },
        { texte: r`$2$ si $n$ est pair, $1$ si $n$ est impair`, erreur: "A-CALCUL" },
        { texte: r`$n + 1$`, erreur: "A-DEF" },
      ],
      explication: r`$n^2 + 1 = (n + 1)(n - 1) + 2$, donc $\text{PGCD}(n^2 + 1 ; n + 1) = \text{PGCD}(n + 1 ; 2)$, qui vaut $2$ quand $n + 1$ est pair, c'est-à-dire $n$ impair. Exemple : $n = 3$, $\text{PGCD}(10 ; 4) = 2$.`,
      relu: false,
    },
    {
      id: "arith-5-08",
      niveau: 5,
      enonce: r`Quelles sont les solutions de $x^2 + x \equiv 0 \pmod 6$ ?`,
      choix: [
        { texte: r`$x \equiv 0$, $2$, $3$ ou $5 \pmod 6$`, juste: true },
        { texte: r`$x \equiv 0$ ou $5 \pmod 6$`, erreur: "A-CONG-PRODUIT-NUL" },
        { texte: r`$x \equiv 0$ ou $3 \pmod 6$`, erreur: "A-CALCUL" },
        { texte: r`$x \equiv 0$, $2$ ou $4 \pmod 6$`, erreur: "A-CALCUL" },
      ],
      explication: r`$x^2 + x = x(x + 1)$. Tableau modulo $6$ : pour $x \equiv 0, 1, 2, 3, 4, 5$, $x(x+1) \equiv 0, 2, 0, 0, 2, 0$. Le produit peut être nul modulo $6$ sans qu'un facteur le soit : $2 \times 3 = 6 \equiv 0$.`,
      relu: false,
    },
  ],
  exercices: [
    {
      id: "arith-ecrit-01",
      titre: "Équation diophantienne et PGCD",
      source: "bac-c-2013-sn-math-ex1",
      difficulte: 2,
      enonce: r`On considère l'équation $(E) : 25x - 9y = 5$, où $x$ et $y$ sont des entiers relatifs.

**1. a)** En utilisant l'algorithme d'Euclide, déterminer deux entiers relatifs $u$ et $v$ tels que $25u + 9v = 1$. En déduire une solution particulière $(x_0 ; y_0)$ de $(E)$.

**b)** Déterminer l'ensemble des solutions de $(E)$.

**2.** On désigne par $d$ le PGCD de $x$ et $y$ où $(x ; y)$ est une solution de $(E)$.

**a)** Quelles sont les valeurs possibles de $d$ ?

**b)** Quelles sont les solutions $(x ; y)$ de $(E)$ telles que $x$ et $y$ soient premiers entre eux ?`,
      corrige: r`**1. a)** $25 = 2 \times 9 + 7$, $9 = 1 \times 7 + 2$, $7 = 3 \times 2 + 1$. En remontant : $1 = 4 \times 25 - 11 \times 9$, donc $u = 4$, $v = -11$. En multipliant par $5$ : $(x_0 ; y_0) = (20 ; 55)$.

**b)** $25(x - 20) = 9(y - 55)$ ; $\text{PGCD}(25 ; 9) = 1$ donc (Gauss) $9 \mid x - 20$ : $x = 20 + 9k$, $y = 55 + 25k$, $k \in \mathbb{Z}$. Réciproquement ces couples conviennent.

**2. a)** $d \mid 25x - 9y = 5$ : $d \in \{1 ; 5\}$.

**b)** $5$ divise toujours $y$ ; $5 \mid x \iff 5 \mid k$. Solutions : $(20 + 9k ; 55 + 25k)$ avec $k$ non multiple de $5$.`,
      bareme: [
        { question: "1.a", critere: "Divisions successives de l'algorithme d'Euclide justes", points: 0.5 },
        { question: "1.a", critere: "u = 4 et v = −11, puis (20 ; 55) solution", points: 0.5 },
        { question: "1.b", critere: "Égalité 25(x − 20) = 9(y − 55) et théorème de Gauss cité avec PGCD(25 ; 9) = 1", points: 0.5 },
        { question: "1.b", critere: "Ensemble des solutions juste, avec la réciproque", points: 0.5 },
        { question: "2.a", critere: "d divise 5, donc d ∈ {1 ; 5}", points: 0.5 },
        { question: "2.b", critere: "Condition « k non multiple de 5 » justifiée", points: 0.5 },
      ],
      relu: false,
    },
    {
      id: "arith-ecrit-02",
      titre: "Pas de solution au carré",
      source: "bac-c-2013-sn-math-ex1",
      difficulte: 3,
      enonce: r`On considère l'équation $(E) : 25x - 9y = 5$, où $x$ et $y$ sont des entiers relatifs.

**1.** Vérifier que $(20 ; 55)$ est solution de $(E)$, puis donner sans justification l'ensemble des solutions.

**2.** Peut-on trouver un couple $(x ; y)$ d'entiers relatifs tel que $(x^2 ; y^2)$ soit solution de $(E)$ ? Justifier votre réponse.`,
      corrige: r`**1.** $25 \times 20 - 9 \times 55 = 500 - 495 = 5$. Solutions : $(20 + 9k ; 55 + 25k)$, $k \in \mathbb{Z}$.

**2.** Supposons $25x^2 - 9y^2 = 5$. Alors $9y^2 = 25x^2 - 5$ est multiple de $5$ ; comme $\text{PGCD}(5 ; 9) = 1$, $5 \mid y^2$, et $5$ étant premier, $5 \mid y$. Avec $y = 5y'$ : $25x^2 - 225y'^2 = 5$, soit $5x^2 - 45y'^2 = 1$, impossible car le membre de gauche est multiple de $5$. Il n'existe pas de tel couple.`,
      bareme: [
        { question: "1", critere: "Vérification numérique et ensemble des solutions", points: 0.5 },
        { question: "2", critere: "5 divise 9y², puis 5 divise y² (Gauss)", points: 0.5 },
        { question: "2", critere: "5 divise y car 5 est premier", points: 0.5 },
        { question: "2", critere: "Contradiction 5x² − 45y'² = 1 et conclusion", points: 0.5 },
      ],
      relu: false,
    },
    {
      id: "arith-ecrit-03",
      titre: "PGCD qui dépend de n",
      source: "bac-c-2020-sc-math-ex1",
      difficulte: 2,
      enonce: r`Dans cet exercice $n$ est un entier naturel supérieur ou égal à $2$.

**1.** Montrer que $n$ et $2n - 1$ sont premiers entre eux.

**2.** On pose $a = n - 2$, $b = 2n - 1$ et $d = \text{PGCD}(a ; b)$.

**a)** Calculer $b - 2a$ et en déduire les valeurs possibles de $d$.

**b)** Montrer que $a$ et $b$ sont multiples de $3$ si et seulement si $n + 1$ est multiple de $3$.

**c)** Soit $p = n^3 + n^2 - 6n$ et $q = 2n^2 + 5n - 3$. Justifier que $p$ et $q$ sont divisibles par $n + 3$.`,
      corrige: r`**1.** $2 \times n - 1 \times (2n - 1) = 1$ : d'après Bézout, $n$ et $2n - 1$ sont premiers entre eux.

**2. a)** $b - 2a = 3$ ; $d$ divise $a$ et $b$ donc divise $3$ : $d \in \{1 ; 3\}$.

**b)** Si $3 \mid a$ et $3 \mid b$, alors $n \equiv 2 \pmod 3$, donc $3 \mid n + 1$. Réciproquement, si $n \equiv 2 \pmod 3$, alors $a \equiv 0$ et $b \equiv 3 \equiv 0 \pmod 3$.

**c)** $p = n(n - 2)(n + 3)$ et $q = (2n - 1)(n + 3)$.`,
      bareme: [
        { question: "1", critere: "Combinaison égale à 1 et théorème de Bézout cité", points: 0.5 },
        { question: "2.a", critere: "b − 2a = 3 et d ∈ {1 ; 3}", points: 0.5 },
        { question: "2.b", critere: "Sens direct : n ≡ 2 (mod 3)", points: 0.5 },
        { question: "2.b", critere: "Réciproque faite", points: 0.5 },
        { question: "2.c", critere: "Les deux factorisations justes", points: 1 },
      ],
      relu: false,
    },
    {
      id: "arith-ecrit-04",
      titre: "PGCD(p ; q) et Gauss",
      source: "bac-c-2020-sc-math-ex1",
      difficulte: 3,
      enonce: r`$n \geq 2$. On pose $d = \text{PGCD}(n - 2 ; 2n - 1)$ ; on admet que $d = 3$ si $n + 1$ est multiple de $3$ et $d = 1$ sinon, et que $n$ et $2n - 1$ sont premiers entre eux. On pose $p = n^3 + n^2 - 6n = n(n-2)(n+3)$, $q = 2n^2 + 5n - 3 = (2n-1)(n+3)$ et $S = \text{PGCD}\big(n(n - 2) ; 2n - 1\big)$.

**a)** Démontrer que $d$ divise $S$.

**b)** Démontrer que $S$ et $n$ sont premiers entre eux.

**c)** En déduire que $S = d$.

**d)** Déterminer $\text{PGCD}(p ; q)$ en fonction de $n$, puis pour $n = 2020$.`,
      corrige: r`**a)** $d \mid n - 2$ donc $d \mid n(n - 2)$, et $d \mid 2n - 1$ : $d$ est un diviseur commun, donc $d \mid S$.

**b)** Un diviseur commun de $S$ et $n$ divise $n$ et $2n - 1$ (car $S \mid 2n - 1$), donc vaut $1$.

**c)** $S \mid n(n - 2)$ et $S$ premier avec $n$ : Gauss donne $S \mid n - 2$. Comme $S \mid 2n - 1$, $S \mid d$. Avec a), $S = d$.

**d)** $\text{PGCD}(p ; q) = (n + 3)S = (n + 3)d$ : $3(n + 3)$ si $n + 1$ est multiple de $3$, $n + 3$ sinon. Pour $n = 2020$, $2021$ n'est pas multiple de $3$ : $\text{PGCD} = 2023$.`,
      bareme: [
        { question: "a", critere: "d diviseur commun de n(n − 2) et 2n − 1", points: 0.5 },
        { question: "b", critere: "Tout diviseur commun de S et n divise n et 2n − 1", points: 0.5 },
        { question: "c", critere: "Gauss cité correctement, puis S | d et d | S", points: 1 },
        { question: "d", critere: "PGCD(p ; q) = (n + 3)d avec la discussion", points: 0.5 },
        { question: "d", critere: "Valeur 2023 pour n = 2020, justifiée", points: 0.5 },
      ],
      relu: false,
    },
    {
      id: "arith-ecrit-05",
      titre: "Équation et loi de probabilité",
      source: "bac-c-2014-sc-math-ex1",
      difficulte: 2,
      enonce: r`On considère l'équation $(E) : 11x + 9y = 19$, où $x$ et $y$ sont des entiers relatifs.

**1. a)** Vérifier que $(-4 ; 7)$ est une solution particulière de $(E)$.

**b)** Déterminer l'ensemble des solutions de $(E)$.

**2.** Une variable aléatoire réelle $X$ ne prend que trois valeurs : $-4$, $7$ et $8$, avec les probabilités respectives
$$p_1 = \dfrac{x - 4}{9}, \qquad p_2 = \dfrac{2x - y - 8}{9}, \qquad p_3 = \dfrac{8x + 10y + 2}{9}.$$

**a)** Démontrer qu'il existe un unique couple d'entiers $(x ; y)$ solution de $(E)$ pour lequel ces nombres sont des probabilités. Le préciser.

**b)** Montrer que l'espérance mathématique de $X$ est $E(X) = 6$.`,
      corrige: r`**1. a)** $11 \times (-4) + 9 \times 7 = -44 + 63 = 19$.

**b)** $11(x + 4) = -9(y - 7)$ ; $\text{PGCD}(11 ; 9) = 1$ donc $9 \mid x + 4$ : $x = -4 + 9k$, $y = 7 - 11k$, $k \in \mathbb{Z}$, et ces couples conviennent.

**2. a)** $9p_1 = 9k - 8$, $9p_2 = 29k - 23$, $9p_3 = 40 - 38k$. Positifs $\iff k \geq 1$ et $k \leq 1$, donc $k = 1$ : $(x ; y) = (5 ; -4)$, $p_1 = \frac19$, $p_2 = \frac69$, $p_3 = \frac29$, de somme $1$.

**b)** $E(X) = \frac{-4 + 42 + 16}{9} = \frac{54}{9} = 6$.`,
      bareme: [
        { question: "1.a", critere: "Vérification", points: 0.25 },
        { question: "1.b", critere: "Gauss et ensemble des solutions juste", points: 0.75 },
        { question: "2.a", critere: "Expressions de p₁, p₂, p₃ en fonction de k", points: 0.5 },
        { question: "2.a", critere: "k = 1, couple (5 ; −4) et somme des probabilités égale à 1", points: 0.5 },
        { question: "2.b", critere: "E(X) = 6", points: 0.5 },
      ],
      relu: false,
    },
    {
      id: "arith-ecrit-06",
      titre: "Puissances et congruences",
      difficulte: 1,
      enonce: r`**1.** Déterminer, selon les valeurs de $n \in \mathbb{N}$, le reste de $2^n$ dans la division euclidienne par $7$.

**2.** En déduire le reste de $2^{2026}$ dans la division par $7$.

**3.** Déterminer les entiers naturels $n$ tels que $2^n + 3$ soit divisible par $7$.

**4.** Résoudre dans $\mathbb{Z}$ la congruence $3x \equiv 4 \pmod 7$.`,
      corrige: r`**1.** $2^0 = 1$, $2^1 = 2$, $2^2 = 4$, $2^3 = 8 \equiv 1 \pmod 7$. Donc pour $k \in \mathbb{N}$ : $2^{3k} \equiv 1$, $2^{3k+1} \equiv 2$, $2^{3k+2} \equiv 4 \pmod 7$.

**2.** $2026 = 3 \times 675 + 1$, donc $2^{2026} \equiv 2 \pmod 7$ : le reste est $2$.

**3.** $2^n + 3 \equiv 0 \iff 2^n \equiv 4 \pmod 7 \iff n = 3k + 2$, $k \in \mathbb{N}$.

**4.** $3 \times 5 = 15 \equiv 1 \pmod 7$. En multipliant par $5$ : $x \equiv 20 \equiv 6 \pmod 7$. Réciproquement $3 \times 6 = 18 \equiv 4$. Solutions : $x = 6 + 7k$, $k \in \mathbb{Z}$.`,
      bareme: [
        { question: "1", critere: "2³ ≡ 1 (mod 7) et les trois cas selon n modulo 3", points: 1 },
        { question: "2", critere: "Reste de 2026 par 3, puis reste 2", points: 0.5 },
        { question: "3", critere: "n = 3k + 2", points: 0.5 },
        { question: "4", critere: "Inverse de 3 modulo 7 et x ≡ 6 (mod 7)", points: 1 },
      ],
      relu: false,
    },
  ],
};
