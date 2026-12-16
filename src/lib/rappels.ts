/**
 * Rappels de 5e et 6e (prérequis du bac C et D).
 *
 * Une liste FERMÉE de 30 notions de 5e et 6e (manuels IPN), choisies parce
 * qu'elles servent le plus dans les annales. Dans une correction, l'IA peut
 * marquer l'étape où un élève bloque souvent sur l'une d'elles en écrivant
 * `[[rappel:N33]]` ; le serveur remplace ce repère par une ligne
 * « Ça vient de la 6e : … → voir le rappel », qui ouvre /rappels/N33.
 *
 * Ce module est PUR (aucun accès réseau ni disque) : la route /api/hint,
 * les pages /rappels et les tests (rappels.test.ts) l'utilisent directement.
 * Un identifiant hors de la liste est simplement retiré : l'IA ne peut pas
 * inventer de notion.
 */

export type Rappel = {
  /** Identifiant stable, ex. "N33". */
  id: string;
  /** Classe où la notion est vue pour la première fois. */
  niveau: "5e" | "6e";
  titre: string;
  /** Chapitre et pages du manuel IPN. */
  manuel: string;
  /** Fiche en Markdown + LaTeX : À retenir, Exemple éclair, Le piège, Au bac. */
  contenu: string;
};

export const RAPPELS: readonly Rappel[] = [
  {
    id: "N01",
    niveau: "5e",
    titre: "Puissances et racines carrées",
    manuel: "Vu en 5e : chapitre 1 « Calcul dans ℝ », p. 9 à 13.",
    contenu: "**À retenir**\n- Pour $a, b \\neq 0$ et $m, n$ entiers : $a^m \\times a^n = a^{m+n}$, $\\dfrac{a^m}{a^n} = a^{m-n}$, $(a^m)^n = a^{mn}$, $(ab)^n = a^n b^n$, $a^{-n} = \\dfrac{1}{a^n}$.\n- Pour $a \\geq 0$ : $\\sqrt{a} \\geq 0$ et $(\\sqrt{a})^2 = a$. Pour tout réel $x$ : $\\sqrt{x^2} = |x|$.\n- Pour $a, b \\geq 0$ : $\\sqrt{ab} = \\sqrt{a}\\sqrt{b}$ ; et $\\sqrt{\\dfrac{a}{b}} = \\dfrac{\\sqrt{a}}{\\sqrt{b}}$ si $b > 0$.\n- Pour enlever une racine du dénominateur, on multiplie par l'expression conjuguée.\n\n**Exemple éclair**\n$\\dfrac{2}{\\sqrt{3} - 1} = \\dfrac{2(\\sqrt{3} + 1)}{(\\sqrt{3} - 1)(\\sqrt{3} + 1)} = \\dfrac{2(\\sqrt{3} + 1)}{3 - 1} = \\sqrt{3} + 1$.\n\n**Le piège**\n$\\sqrt{a + b} \\neq \\sqrt{a} + \\sqrt{b}$ : $\\sqrt{9 + 16} = 5$, pas $7$. Et $\\sqrt{x^2}$ vaut $|x|$, pas $x$.\n\n**Au bac**\nLe module $|a + ib| = \\sqrt{a^2 + b^2}$, et les limites avec une racine, qu'on lève avec l'expression conjuguée.\n",
  },
  {
    id: "N02",
    niveau: "5e",
    titre: "Intervalles, encadrements et ordre",
    manuel: "Vu en 5e : chapitre 1 « Calcul dans ℝ », p. 13 à 15.",
    contenu: "**À retenir**\n- $x \\in [a ; b]$ veut dire $a \\leq x \\leq b$ ; dans $]a ; b[$, les bornes sont exclues.\n- On peut ajouter un même nombre aux deux membres d'une inégalité.\n- Multiplier par un nombre strictement positif garde le sens ; par un nombre strictement négatif, on change le sens.\n- Si $0 < a \\leq b$, alors $\\dfrac{1}{a} \\geq \\dfrac{1}{b}$ : l'inverse renverse l'ordre.\n- On peut additionner deux encadrements membre à membre. On ne les soustrait jamais : pour $x - y$, on encadre d'abord $-y$.\n\n**Exemple éclair**\n$2 \\leq x \\leq 3$ et $1 \\leq y \\leq 2$. Alors $-2 \\leq -y \\leq -1$, et en additionnant : $0 \\leq x - y \\leq 2$.\n\n**Le piège**\nSoustraire les encadrements donnerait $2 - 1 \\leq x - y \\leq 3 - 2$, soit $x - y = 1$ : c'est faux, prends $x = 2$ et $y = 2$.\n\n**Au bac**\nEncadrer une intégrale $I_n$, une solution $\\alpha$ ou un terme $u_n$, puis en déduire une limite.\n",
  },
  {
    id: "N04",
    niveau: "5e",
    titre: "Polynômes : degré, coefficients, identification",
    manuel: "Vu en 5e : chapitre 2 « Polynômes », p. 17 et 18. Repris en 6e : chapitre 2, p. 16.",
    contenu: "**À retenir**\n- Un polynôme est une somme de monômes $a x^n$. Son degré est la plus grande puissance dont le coefficient n'est pas nul.\n- Le degré d'un produit est la somme des degrés.\n- Deux polynômes sont égaux pour tout $x$ si et seulement s'ils ont les mêmes coefficients, degré par degré : c'est l'**identification**.\n\n**Exemple éclair**\nTrouver $a$ et $b$ tels que $x^2 + 3x + 2 = (x + 1)(ax + b)$ pour tout $x$.\nOn développe : $(x + 1)(ax + b) = ax^2 + (a + b)x + b$.\nOn identifie : $a = 1$, $a + b = 3$, $b = 2$. Donc $x^2 + 3x + 2 = (x + 1)(x + 2)$.\n\n**Le piège**\nRanger les deux membres par puissances décroissantes avant de comparer, et écrire les coefficients nuls : sinon on oublie une équation.\n\n**Au bac**\nÉcrire $P(z) = (z - a)(z^2 + bz + c)$ dans l'exercice de complexes, ou décomposer une fraction rationnelle avant d'intégrer.\n",
  },
  {
    id: "N05",
    niveau: "5e",
    titre: "Racine d'un polynôme et factorisation",
    manuel: "Vu en 5e : chapitre 2 « Polynômes », p. 20. Repris en 6e : chapitre 2, p. 16.",
    contenu: "**À retenir**\n- $a$ est une racine de $P$ si $P(a) = 0$.\n- Si $P(a) = 0$, alors $P(x) = (x - a)\\,Q(x)$, avec $Q$ de degré un de moins que $P$.\n- On trouve $Q$ par identification des coefficients, par division, ou avec le tableau de Horner.\n- Les racines « évidentes » à tester d'abord : $1$, $-1$, $2$, $-2$ (et $i$, $-i$ en complexes).\n\n**Exemple éclair**\n$P(x) = x^3 - 2x^2 - x + 2$. On teste : $P(1) = 1 - 2 - 1 + 2 = 0$.\nDonc $P(x) = (x - 1)(x^2 - x - 2) = (x - 1)(x + 1)(x - 2)$.\n\n**Le piège**\nSi $a$ est racine, le facteur est $(x - a)$, pas $(x + a)$ : pour la racine $-2$, c'est $(x + 2)$. Toujours vérifier $P(a) = 0$ avant de factoriser.\n\n**Au bac**\nL'équation du troisième degré de l'exercice de complexes : on trouve une racine, on factorise, puis on résout le second degré qui reste.\n",
  },
  {
    id: "N06",
    niveau: "5e",
    titre: "Équation du second degré et discriminant",
    manuel: "Vu en 5e : chapitre 5 « Équations et inéquations », p. 45. Repris en 6e : chapitre 2, p. 13.",
    contenu: "**À retenir**\nPour $ax^2 + bx + c = 0$ avec $a \\neq 0$, on calcule $\\Delta = b^2 - 4ac$.\n- $\\Delta > 0$ : deux solutions $x_1 = \\dfrac{-b - \\sqrt{\\Delta}}{2a}$ et $x_2 = \\dfrac{-b + \\sqrt{\\Delta}}{2a}$.\n- $\\Delta = 0$ : une solution double $x_0 = -\\dfrac{b}{2a}$.\n- $\\Delta < 0$ : pas de solution réelle. En complexes : $\\dfrac{-b \\pm i\\sqrt{-\\Delta}}{2a}$.\n- Quand $\\Delta \\geq 0$ : $ax^2 + bx + c = a(x - x_1)(x - x_2)$, et $x_1 + x_2 = -\\dfrac{b}{a}$, $x_1 x_2 = \\dfrac{c}{a}$.\n\n**Exemple éclair**\n$e^{2x} - 3e^x + 2 = 0$. On pose $X = e^x$ : $X^2 - 3X + 2 = 0$, $\\Delta = 9 - 8 = 1$, donc $X = 1$ ou $X = 2$.\nOn revient à $x$ : $e^x = 1$ donne $x = 0$, et $e^x = 2$ donne $x = \\ln 2$.\n\n**Le piège**\nAprès un changement de variable, on revient toujours à $x$. Et comme $X = e^x > 0$, une valeur de $X$ négative est rejetée.\n\n**Au bac**\nÉquations en $e^x$, en $\\ln x$ et en $z$ : presque chaque sujet en contient une.\n",
  },
  {
    id: "N07",
    niveau: "5e",
    titre: "Signe d'un trinôme et tableau de signes",
    manuel: "Vu en 5e : chapitre 5 « Équations et inéquations », p. 51 à 53. Repris en 6e : chapitre 2, p. 14.",
    contenu: "**À retenir**\n- $ax + b$ a le signe de $a$ à droite de sa racine $-\\dfrac{b}{a}$, et le signe contraire à gauche.\n- $ax^2 + bx + c$ a le signe de $a$, sauf strictement entre ses deux racines quand $\\Delta > 0$ ; il s'annule aux racines.\n- Pour un produit ou un quotient : une ligne par facteur dans le tableau, puis la règle des signes. Une double barre marque une valeur interdite.\n- On ne multiplie jamais une inéquation par une expression dont on ne connaît pas le signe.\n\n**Exemple éclair**\nSigne de $\\dfrac{x^2 - 1}{x - 2}$ : racines $-1$ et $1$, valeur interdite $2$.\nNégatif sur $]-\\infty ; -1[$, positif sur $]-1 ; 1[$, négatif sur $]1 ; 2[$, positif sur $]2 ; +\\infty[$.\n\n**Le piège**\nPour $\\dfrac{x - 1}{x + 2} \\geq 0$, on ne « fait pas passer » $x + 2$ de l'autre côté : on fait le tableau. Et $-2$ reste exclu.\n\n**Au bac**\nLe signe de $f'(x)$ pour les variations, et le signe de $f(x) - (ax + b)$ pour la position par rapport à une asymptote.\n",
  },
  {
    id: "N08",
    niveau: "5e",
    titre: "Systèmes d'équations linéaires",
    manuel: "Vu en 5e : chapitre 5 « Équations et inéquations », p. 48. Repris en 6e : chapitre 2, p. 15.",
    contenu: "**À retenir**\n- **Substitution :** on exprime une inconnue dans une équation et on la remplace dans l'autre.\n- **Combinaison :** on multiplie les équations pour qu'une inconnue disparaisse quand on les additionne.\n- **Déterminant**, pour $\\begin{cases} ax + by = c \\\\ a'x + b'y = c' \\end{cases}$ : $D = ab' - a'b$. Si $D \\neq 0$, il y a une seule solution : $x = \\dfrac{cb' - c'b}{D}$ et $y = \\dfrac{ac' - a'c}{D}$.\n\n**Exemple éclair**\n$\\begin{cases} x + y = 5 \\\\ 2x - y = 1 \\end{cases}$. On additionne : $3x = 6$, donc $x = 2$, puis $y = 3$.\n\n**Le piège**\nSi $D = 0$, il n'y a aucune solution ou une infinité. Et on vérifie toujours la solution dans les deux équations.\n\n**Au bac**\nUne identification de coefficients donne un système : trouver $a$, $b$, $c$ pour factoriser un polynôme ou écrire une fonction.\n",
  },
  {
    id: "N09",
    niveau: "6e",
    titre: "Équations à paramètre : la discussion",
    manuel: "Vu en 6e : chapitre 2 « Équations, inéquations et systèmes », p. 13 à 22.",
    contenu: "**À retenir**\n- Une équation à paramètre $m$ : on donne les solutions selon les valeurs de $m$.\n- Si le coefficient de $x^2$ dépend de $m$, on traite à part le cas où il s'annule : l'équation devient du premier degré.\n- Sinon, on calcule $\\Delta$ en fonction de $m$ et on étudie son signe.\n- **Discussion graphique :** l'équation $f(x) = m$ a autant de solutions que la droite horizontale $y = m$ a de points communs avec la courbe de $f$.\n\n**Exemple éclair**\n$(m - 1)x^2 + 2x + 1 = 0$.\n- Si $m = 1$ : $2x + 1 = 0$, une solution $x = -\\dfrac12$.\n- Si $m \\neq 1$ : $\\Delta = 4 - 4(m - 1) = 8 - 4m$. Deux solutions si $m < 2$, une si $m = 2$, aucune si $m > 2$.\n\n**Le piège**\nOublier le cas où le coefficient de $x^2$ est nul.\n\n**Au bac**\n« Discuter graphiquement, suivant les valeurs de $m$, le nombre de solutions de $f(x) = m$ » : on lit le tableau de variations ou la courbe.\n",
  },
  {
    id: "N11",
    niveau: "5e",
    titre: "Coordonnées, déterminant, repère orthonormé",
    manuel: "Vu en 5e : chapitre 4 « Géométrie analytique », p. 33 à 35.",
    contenu: "**À retenir**\n- Si $A(x_A ; y_A)$ et $B(x_B ; y_B)$ : $\\overrightarrow{AB}\\begin{pmatrix} x_B - x_A \\\\ y_B - y_A \\end{pmatrix}$ et le milieu de $[AB]$ est $\\left(\\dfrac{x_A + x_B}{2} ; \\dfrac{y_A + y_B}{2}\\right)$.\n- **Déterminant** de $\\vec u\\begin{pmatrix} x \\\\ y \\end{pmatrix}$ et $\\vec v\\begin{pmatrix} x' \\\\ y' \\end{pmatrix}$ : $\\det(\\vec u, \\vec v) = xy' - x'y$. Il est nul si et seulement si $\\vec u$ et $\\vec v$ sont colinéaires.\n- Dans un repère **orthonormé** seulement : $AB = \\sqrt{(x_B - x_A)^2 + (y_B - y_A)^2}$, et $\\vec u \\perp \\vec v \\iff xx' + yy' = 0$.\n\n**Exemple éclair**\n$A(1 ; 2)$, $B(3 ; 6)$, $C(4 ; 8)$. $\\overrightarrow{AB}(2 ; 4)$, $\\overrightarrow{AC}(3 ; 6)$, $\\det = 2 \\times 6 - 3 \\times 4 = 0$ : les points sont alignés.\n\n**Le piège**\nÉcrire $\\overrightarrow{AB} = A - B$ : c'est **arrivée moins départ**, $B - A$.\n\n**Au bac**\nAvec les affixes : $z_{\\overrightarrow{AB}} = z_B - z_A$ et $AB = |z_B - z_A|$, c'est la même idée.\n",
  },
  {
    id: "N12",
    niveau: "5e",
    titre: "Équations de droites dans le plan",
    manuel: "Vu en 5e : chapitre 4 « Géométrie analytique », p. 37. Repris en 6e : chapitre 6, p. 53.",
    contenu: "**À retenir**\n- Forme réduite : $y = ax + b$, où $a$ est le coefficient directeur et $b$ l'ordonnée à l'origine.\n- Par deux points : $a = \\dfrac{y_B - y_A}{x_B - x_A}$, puis on trouve $b$ avec un des deux points.\n- Forme cartésienne : $\\alpha x + \\beta y + \\gamma = 0$, de vecteur directeur $\\vec u(-\\beta ; \\alpha)$ et, en repère orthonormé, de vecteur normal $\\vec n(\\alpha ; \\beta)$.\n- Deux droites sont parallèles si elles ont le même coefficient directeur. En repère orthonormé, elles sont perpendiculaires si le produit des coefficients directeurs vaut $-1$ (droites non verticales).\n\n**Exemple éclair**\nLa droite passant par $A(1 ; 3)$ et $B(3 ; 7)$ : $a = \\dfrac{7 - 3}{3 - 1} = 2$, et $3 = 2 \\times 1 + b$ donne $b = 1$. Donc $y = 2x + 1$.\n\n**Le piège**\nInverser le quotient : c'est $\\dfrac{\\Delta y}{\\Delta x}$, pas $\\dfrac{\\Delta x}{\\Delta y}$. Et une droite verticale s'écrit $x = c$ : elle n'a pas de forme $y = ax + b$.\n\n**Au bac**\nÉquation de la tangente, de l'asymptote oblique, et position de la courbe par rapport à elles.\n",
  },
  {
    id: "N15",
    niveau: "5e",
    titre: "Barycentre de deux ou trois points",
    manuel: "Vu en 5e : chapitre 6 « Barycentre », p. 57 à 61. Repris en 6e : chapitre 4, p. 31 à 34.",
    contenu: "**À retenir**\n- Si $\\alpha + \\beta \\neq 0$, le barycentre $G$ de $(A ; \\alpha)$ et $(B ; \\beta)$ vérifie $\\alpha\\overrightarrow{GA} + \\beta\\overrightarrow{GB} = \\vec 0$.\n- On le place avec $\\overrightarrow{AG} = \\dfrac{\\beta}{\\alpha + \\beta}\\overrightarrow{AB}$.\n- Pour tout point $M$ : $\\alpha\\overrightarrow{MA} + \\beta\\overrightarrow{MB} = (\\alpha + \\beta)\\overrightarrow{MG}$ (réduction vectorielle).\n- Coordonnées : $x_G = \\dfrac{\\alpha x_A + \\beta x_B}{\\alpha + \\beta}$, de même pour $y$. Pareil avec trois points.\n- On peut multiplier tous les coefficients par un même nombre non nul, et regrouper des points (barycentre partiel).\n\n**Exemple éclair**\n$G$ barycentre de $(A ; 1)$ et $(B ; 3)$ : $\\overrightarrow{AG} = \\dfrac{3}{4}\\overrightarrow{AB}$. $G$ est plus près de $B$, qui a le plus gros coefficient.\n\n**Le piège**\nÉcrire $\\overrightarrow{AG} = \\dfrac{\\alpha}{\\alpha + \\beta}\\overrightarrow{AB}$ : le coefficient de $B$ va au-dessus.\n\n**Au bac**\nEnsembles de points du type $\\|\\overrightarrow{MA} + 3\\overrightarrow{MB}\\| = 8$ : on réduit en $4\\|\\overrightarrow{MG}\\| = 8$, donc $MG = 2$, un cercle de centre $G$.\n",
  },
  {
    id: "N17",
    niveau: "5e",
    titre: "Cercle trigonométrique, radians, angles orientés",
    manuel: "Vu en 5e : chapitre 7 « Angles orientés et trigonométrie », p. 71. Repris en 6e : chapitre 9, p. 89 à 92.",
    contenu: "**À retenir**\n- $\\pi$ radians $= 180°$. Donc $\\dfrac{\\pi}{6} = 30°$, $\\dfrac{\\pi}{4} = 45°$, $\\dfrac{\\pi}{3} = 60°$, $\\dfrac{\\pi}{2} = 90°$.\n- Un angle orienté est défini à $2k\\pi$ près. Sa **mesure principale** est celle qui est dans $]-\\pi ; \\pi]$.\n- Chasles : $(\\vec u, \\vec v) + (\\vec v, \\vec w) = (\\vec u, \\vec w)$.\n- $(\\vec v, \\vec u) = -(\\vec u, \\vec v)$ et $(-\\vec u, \\vec v) = (\\vec u, \\vec v) + \\pi$.\n\n**Exemple éclair**\nMesure principale de $\\dfrac{17\\pi}{3}$ : $\\dfrac{17\\pi}{3} = 6\\pi - \\dfrac{\\pi}{3}$, donc c'est $-\\dfrac{\\pi}{3}$.\n\n**Le piège**\nDonner $\\dfrac{5\\pi}{3}$ comme mesure principale : elle n'est pas dans $]-\\pi ; \\pi]$. On enlève $2\\pi$ : $-\\dfrac{\\pi}{3}$.\n\n**Au bac**\nL'argument d'un nombre complexe est un angle orienté : $\\arg\\dfrac{z_C - z_A}{z_B - z_A} = (\\overrightarrow{AB}, \\overrightarrow{AC})$.\n",
  },
  {
    id: "N18",
    niveau: "5e",
    titre: "Cosinus et sinus : valeurs remarquables",
    manuel: "Vu en 5e : chapitre 7 « Angles orientés et trigonométrie », p. 73. Repris en 6e : chapitre 7, p. 63.",
    contenu: "**À retenir**\n\n| $x$ | $0$ | $\\dfrac{\\pi}{6}$ | $\\dfrac{\\pi}{4}$ | $\\dfrac{\\pi}{3}$ | $\\dfrac{\\pi}{2}$ |\n|---|---|---|---|---|---|\n| $\\cos x$ | $1$ | $\\dfrac{\\sqrt3}{2}$ | $\\dfrac{\\sqrt2}{2}$ | $\\dfrac12$ | $0$ |\n| $\\sin x$ | $0$ | $\\dfrac12$ | $\\dfrac{\\sqrt2}{2}$ | $\\dfrac{\\sqrt3}{2}$ | $1$ |\n\n- $\\cos^2 x + \\sin^2 x = 1$.\n- $\\cos(-x) = \\cos x$, $\\sin(-x) = -\\sin x$, $\\cos(\\pi - x) = -\\cos x$, $\\sin(\\pi - x) = \\sin x$.\n\n**Exemple éclair**\nUn argument de $z = -1 + i\\sqrt3$ : $|z| = 2$, $\\cos\\theta = -\\dfrac12$ et $\\sin\\theta = \\dfrac{\\sqrt3}{2}$. Le sinus est positif et le cosinus négatif, donc $\\theta = \\pi - \\dfrac{\\pi}{3} = \\dfrac{2\\pi}{3}$.\n\n**Le piège**\nConfondre $\\dfrac{\\pi}{6}$ et $\\dfrac{\\pi}{3}$. Astuce : à $\\dfrac{\\pi}{3}$ (60°), on est « haut » sur le cercle, donc le sinus est le grand, $\\dfrac{\\sqrt3}{2}$. Et on regarde **les deux** signes, cosinus et sinus, avant de conclure.\n\n**Au bac**\nForme trigonométrique et exponentielle d'un nombre complexe : presque chaque exercice de complexes.\n",
  },
  {
    id: "N20",
    niveau: "5e",
    titre: "Équations et inéquations trigonométriques",
    manuel: "Vu en 5e : chapitre 7, p. 75. Repris en 6e : chapitre 7 « Trigonométrie », p. 67 et 68.",
    contenu: "**À retenir**\n- $\\cos x = \\cos a \\iff x = a + 2k\\pi$ ou $x = -a + 2k\\pi$, avec $k \\in \\mathbb{Z}$.\n- $\\sin x = \\sin a \\iff x = a + 2k\\pi$ ou $x = \\pi - a + 2k\\pi$.\n- On écrit d'abord le nombre comme un cosinus ou un sinus connu : $\\dfrac12 = \\cos\\dfrac{\\pi}{3}$.\n- Pour une inéquation, on lit la solution sur le cercle trigonométrique.\n\n**Exemple éclair**\n$\\cos x = \\dfrac12$ sur $]-\\pi ; \\pi]$ : $x = \\dfrac{\\pi}{3}$ ou $x = -\\dfrac{\\pi}{3}$.\n\n**Le piège**\nOublier la deuxième famille de solutions, ou garder des solutions en dehors de l'intervalle demandé.\n\n**Au bac**\nÉquations avec paramètre $\\theta$ dans les complexes, et l'ensemble des $\\theta$ pour lesquels un nombre est réel ou imaginaire pur.\n",
  },
  {
    id: "N21",
    niveau: "6e",
    titre: "Angle inscrit, points cocycliques, ensembles de points",
    manuel: "Vu en 6e : chapitre 9 « Angles orientés », p. 93 et 94.",
    contenu: "**À retenir**\n- Un angle inscrit vaut la moitié de l'angle au centre qui intercepte le même arc.\n- Quatre points distincts $A$, $B$, $C$, $D$ sont cocycliques ou alignés si et seulement si $(\\overrightarrow{CA}, \\overrightarrow{CB}) = (\\overrightarrow{DA}, \\overrightarrow{DB}) \\pmod{\\pi}$.\n- Les ensembles de points à reconnaître :\n  - $MA = MB$ : la médiatrice de $[AB]$ ;\n  - $MA = r$ : le cercle de centre $A$ et de rayon $r$ ;\n  - $\\overrightarrow{MA} \\cdot \\overrightarrow{MB} = 0$ : le cercle de diamètre $[AB]$.\n\n**Exemple éclair**\n$|z - 2| = |z + i|$ : on lit $MA = MB$ avec $A(2)$ et $B(-i)$. C'est la médiatrice de $[AB]$.\n\n**Le piège**\nLire $|z + i|$ comme la distance à $i$ : c'est la distance au point d'affixe $-i$, car $z + i = z - (-i)$.\n\n**Au bac**\n« Déterminer l'ensemble des points $M$ d'affixe $z$ tels que… » : on se ramène à une distance ou à un angle connu.\n",
  },
  {
    id: "N22",
    niveau: "5e",
    titre: "Ensemble de définition et courbe représentative",
    manuel: "Vu en 5e : chapitre 8 « Généralités sur les fonctions », p. 83 et 84. Repris en 6e : chapitre 8, p. 75.",
    contenu: "**À retenir**\nOn cherche les $x$ pour lesquels l'expression a un sens :\n- un dénominateur doit être **non nul** ;\n- sous une racine carrée, il faut un nombre **positif ou nul** ;\n- dans un $\\ln$, il faut un nombre **strictement positif**.\n\nLe point $M(x ; y)$ est sur la courbe $(C)$ de $f$ si et seulement si $y = f(x)$.\n- Parité : $f$ est paire si $f(-x) = f(x)$ (symétrie par rapport à l'axe des ordonnées), impaire si $f(-x) = -f(x)$ (symétrie par rapport à $O$). Il faut d'abord un domaine symétrique.\n\n**Exemple éclair**\n$f(x) = \\dfrac{\\sqrt{x + 1}}{x - 2}$ : il faut $x + 1 \\geq 0$ et $x \\neq 2$, donc $D_f = [-1 ; 2[ \\,\\cup\\, ]2 ; +\\infty[$.\n\n**Le piège**\nOublier une des conditions, ou écrire $\\geq$ quand le $\\ln$ demande $>$.\n\n**Au bac**\nC'est la première ligne de chaque étude de fonction : un domaine faux fausse toutes les limites.\n",
  },
  {
    id: "N26",
    niveau: "5e",
    titre: "Fonctions de référence",
    manuel: "Vu en 5e : chapitre 8 « Généralités sur les fonctions », p. 91 à 95. Repris en 6e : chapitre 8, p. 81.",
    contenu: "**À retenir**\n- $x \\mapsto x^2$ : décroissante sur $]-\\infty ; 0]$, croissante sur $[0 ; +\\infty[$. Sa courbe est une parabole.\n- $x \\mapsto \\dfrac{1}{x}$ : définie sur $\\mathbb{R}^*$, décroissante sur $]-\\infty ; 0[$ et sur $]0 ; +\\infty[$, mais **pas** sur $\\mathbb{R}^*$ tout entier. Sa courbe est une hyperbole.\n- $x \\mapsto \\sqrt{x}$ : définie et croissante sur $[0 ; +\\infty[$.\n- $x \\mapsto |x|$ : vaut $x$ si $x \\geq 0$ et $-x$ si $x < 0$.\n- La courbe de $x \\mapsto f(x - a) + b$ est celle de $f$ translatée du vecteur $\\vec u(a ; b)$.\n\n**Exemple éclair**\n$1 < 2$ mais $\\dfrac11 > \\dfrac12$ : la fonction inverse renverse l'ordre sur $]0 ; +\\infty[$.\n\n**Le piège**\nDire « $\\dfrac1x$ est décroissante sur $\\mathbb{R}^*$ » : $-1 < 1$ et pourtant $\\dfrac{1}{-1} < \\dfrac11$.\n\n**Au bac**\nReconnaître une translation de courbe, et comparer des images sans calcul.\n",
  },
  {
    id: "N28",
    niveau: "6e",
    titre: "Limites à l'infini et en un réel",
    manuel: "Vu en 6e : chapitre 3 « Limites et continuité », p. 23 et 24.",
    contenu: "**À retenir**\n- Les formes indéterminées : $\\infty - \\infty$, $0 \\times \\infty$, $\\dfrac{\\infty}{\\infty}$, $\\dfrac00$. Pour elles, on transforme l'expression avant de conclure.\n- En l'infini, un polynôme se comporte comme son terme de plus haut degré, et une fraction rationnelle comme le quotient des termes de plus haut degré.\n- $\\dfrac{1}{0^+} = +\\infty$ et $\\dfrac{1}{0^-} = -\\infty$ : en un réel où le dénominateur s'annule, on étudie le signe à gauche et à droite.\n\n**Exemple éclair**\n$\\lim\\limits_{x \\to +\\infty} \\dfrac{2x + 1}{x + 1} = \\lim\\limits_{x \\to +\\infty} \\dfrac{2x}{x} = 2$.\n$\\lim\\limits_{x \\to +\\infty} (x^2 - 3x) = \\lim\\limits_{x \\to +\\infty} x^2 = +\\infty$.\n\n**Le piège**\nÉcrire $\\infty - \\infty = 0$ ou $\\dfrac{\\infty}{\\infty} = 1$ : ce ne sont pas des nombres, ce sont des formes indéterminées.\n\n**Au bac**\nLa première question de chaque étude de fonction, et l'interprétation graphique (asymptotes).\n",
  },
  {
    id: "N30",
    niveau: "6e",
    titre: "Continuité et prolongement par continuité",
    manuel: "Vu en 6e : chapitre 3 « Limites et continuité », p. 26.",
    contenu: "**À retenir**\n- $f$ est continue en $a$ si $\\lim\\limits_{x \\to a} f(x) = f(a)$.\n- Les polynômes, les fractions rationnelles (sur leur domaine), $\\sqrt{x}$, $\\sin$ et $\\cos$ sont continues. Sommes, produits et composées de fonctions continues aussi.\n- Si $f$ n'est pas définie en $a$ mais que $\\lim\\limits_{x \\to a} f(x) = \\ell$ (un réel), on la **prolonge par continuité** en posant $f(a) = \\ell$.\n- **Théorème des valeurs intermédiaires** : si $f$ est continue sur $[a ; b]$ et que $f(a)$ et $f(b)$ sont de signes contraires, alors $f(x) = 0$ a au moins une solution dans $[a ; b]$. Si de plus $f$ est strictement monotone, cette solution est unique.\n\n**Exemple éclair**\n$f(x) = \\dfrac{x^2 - 1}{x - 1}$ pour $x \\neq 1$ : $f(x) = x + 1$, donc $\\lim\\limits_{x \\to 1} f(x) = 2$. On prolonge en posant $f(1) = 2$.\n\n**Le piège**\nPour une fonction définie par morceaux, comparer **les deux** limites (gauche et droite) à $f(a)$.\n\n**Au bac**\n« Montrer que $f(x) = 0$ admet une unique solution $\\alpha$ et que $0{,}6 < \\alpha < 0{,}7$ » : continuité, stricte monotonie, puis signe de $f(0{,}6)$ et $f(0{,}7)$.\n",
  },
  {
    id: "N31",
    niveau: "6e",
    titre: "Asymptotes et branches infinies",
    manuel: "Vu en 6e : chapitre 8 « Étude de fonctions », p. 76.",
    contenu: "**À retenir**\n- $\\lim\\limits_{x \\to a} f(x) = \\pm\\infty$ : la droite $x = a$ est **asymptote verticale**.\n- $\\lim\\limits_{x \\to \\pm\\infty} f(x) = b$ : la droite $y = b$ est **asymptote horizontale**.\n- $\\lim\\limits_{x \\to \\pm\\infty} [f(x) - (ax + b)] = 0$ : la droite $y = ax + b$ est **asymptote oblique**.\n- Le signe de $f(x) - (ax + b)$ donne la position de la courbe : positif, la courbe est au-dessus.\n- Si $\\lim\\limits_{x \\to \\pm\\infty} f(x) = \\pm\\infty$ : quand $\\dfrac{f(x)}{x}$ tend vers $\\pm\\infty$, branche parabolique de direction l'axe des ordonnées ; quand il tend vers $0$, direction l'axe des abscisses.\n\n**Exemple éclair**\n$f(x) = x + 1 + \\dfrac{2}{x - 3}$ : $f(x) - (x + 1) = \\dfrac{2}{x - 3} \\to 0$ en $\\pm\\infty$, donc $y = x + 1$ est asymptote oblique. Et $x = 3$ est asymptote verticale.\n\n**Le piège**\nUne limite infinie en $+\\infty$ ne donne pas d'asymptote verticale : il faut regarder $\\dfrac{f(x)}{x}$.\n\n**Au bac**\n« Justifier et interpréter graphiquement les limites » : chaque limite se traduit en une droite ou une branche.\n",
  },
  {
    id: "N32",
    niveau: "6e",
    titre: "Nombre dérivé, dérivabilité, tangente",
    manuel: "Vu en 6e : chapitre 5 « Dérivation et primitives », p. 39 et 40.",
    contenu: "**À retenir**\n- $f$ est dérivable en $a$ si $\\lim\\limits_{h \\to 0} \\dfrac{f(a + h) - f(a)}{h}$ existe et est un réel. Ce réel est $f'(a)$.\n- Tangente au point d'abscisse $a$ : $y = f'(a)(x - a) + f(a)$.\n- Si la limite est infinie, la courbe a une **tangente verticale** en ce point. Si les limites à gauche et à droite sont finies et différentes, on a un **point anguleux** (deux demi-tangentes).\n\n**Exemple éclair**\n$f(x) = x^2$ en $a = 1$ : $f(1) = 1$, $f'(1) = 2$, donc la tangente est $y = 2(x - 1) + 1 = 2x - 1$.\n\n**Le piège**\nÉcrire $y = f'(a)x + f(a)$ : on oublie le $(x - a)$. Et $f'(a)$ est un nombre : on le calcule avant de l'écrire.\n\n**Au bac**\n« Étudier la dérivabilité de $f$ à droite de $0$ et interpréter graphiquement », et l'équation de la tangente $T$.\n",
  },
  {
    id: "N33",
    niveau: "6e",
    titre: "Dérivées usuelles et règles de calcul",
    manuel: "Vu en 6e : chapitre 5 « Dérivation et primitives », p. 42 à 44.",
    contenu: "**À retenir**\n- $(x^n)' = nx^{n-1}$, $\\left(\\dfrac1x\\right)' = -\\dfrac{1}{x^2}$, $(\\sqrt x)' = \\dfrac{1}{2\\sqrt x}$, $(\\sin x)' = \\cos x$, $(\\cos x)' = -\\sin x$.\n- $(uv)' = u'v + uv'$.\n- $\\left(\\dfrac uv\\right)' = \\dfrac{u'v - uv'}{v^2}$, avec un **moins**.\n- $(u^n)' = nu'u^{n-1}$, et pour une composée : $(f \\circ u)' = u' \\times f' \\circ u$.\n\n**Exemple éclair**\n$f(x) = \\dfrac{x}{x + 1}$ : $u = x$, $v = x + 1$, $u' = 1$, $v' = 1$.\n$f'(x) = \\dfrac{1 \\times (x + 1) - x \\times 1}{(x + 1)^2} = \\dfrac{1}{(x + 1)^2}$.\n\n**Le piège**\nMettre $+$ au lieu de $-$ dans le quotient, ou dériver $(2x + 1)^3$ en $3(2x + 1)^2$ en oubliant le facteur $2$.\n\n**Au bac**\nChaque étude de fonction, et chaque « Montrer que $f'(x) = \\dots$ ».\n",
  },
  {
    id: "N34",
    niveau: "6e",
    titre: "Variations et extremums à l'aide de la dérivée",
    manuel: "Vu en 6e : chapitre 5 « Dérivation et primitives », p. 45.",
    contenu: "**À retenir**\n- Sur un intervalle : si $f' \\geq 0$ et ne s'annule qu'en des points isolés, $f$ est strictement croissante ; si $f' \\leq 0$ et ne s'annule qu'en des points isolés, $f$ est strictement décroissante.\n- Si $f'$ s'annule **en changeant de signe** en $a$, alors $f$ a un extremum local en $a$.\n- Le tableau de variations : une ligne pour le signe de $f'(x)$, une ligne pour les flèches, avec les limites et les extremums aux bouts.\n\n**Exemple éclair**\n$f(x) = x^3 - 3x$ : $f'(x) = 3(x - 1)(x + 1)$. Positive sur $]-\\infty ; -1[$, négative sur $]-1 ; 1[$, positive sur $]1 ; +\\infty[$.\nMaximum local $f(-1) = 2$, minimum local $f(1) = -2$.\n\n**Le piège**\n$f'(a) = 0$ ne suffit pas pour un extremum : $x^3$ a une dérivée nulle en $0$ et pourtant elle est croissante.\n\n**Au bac**\nLe tableau de variations, puis le nombre de solutions de $f(x) = m$ et le théorème des valeurs intermédiaires.\n",
  },
  {
    id: "N35",
    niveau: "6e",
    titre: "Primitives usuelles",
    manuel: "Vu en 6e : chapitre 5 « Dérivation et primitives », p. 46.",
    contenu: "**À retenir**\n$F$ est une primitive de $f$ si $F' = f$. On vérifie toujours en dérivant.\n\n| $f(x)$ | une primitive $F(x)$ |\n|---|---|\n| $x^n$ ($n \\neq -1$) | $\\dfrac{x^{n+1}}{n + 1}$ |\n| $\\dfrac{1}{x^2}$ | $-\\dfrac1x$ |\n| $\\dfrac{1}{\\sqrt x}$ | $2\\sqrt x$ |\n| $u'u^n$ ($n \\neq -1$) | $\\dfrac{u^{n+1}}{n + 1}$ |\n| $\\cos(ax + b)$ ($a \\neq 0$) | $\\dfrac1a \\sin(ax + b)$ |\n| $\\sin(ax + b)$ ($a \\neq 0$) | $-\\dfrac1a \\cos(ax + b)$ |\n\nEn terminale, on ajoute $\\dfrac{u'}{u} \\to \\ln|u|$ et $u'e^u \\to e^u$.\n\n**Exemple éclair**\nUne primitive de $\\dfrac{1}{2x + 1}$ : on veut $\\dfrac{u'}{u}$ avec $u = 2x + 1$ et $u' = 2$. Donc $\\dfrac{1}{2x + 1} = \\dfrac12 \\times \\dfrac{2}{2x + 1}$ et $F(x) = \\dfrac12 \\ln(2x + 1)$ sur $\\left]-\\dfrac12 ; +\\infty\\right[$.\n\n**Le piège**\nOublier le facteur $\\dfrac1a$ devant une fonction de $ax + b$. On le voit tout de suite en dérivant la réponse.\n\n**Au bac**\nCalcul d'intégrales et d'aires, et « Déterminer la primitive $G$ de $g$ qui vérifie $G(0) = 1$ ».\n",
  },
  {
    id: "N49",
    niveau: "5e",
    titre: "Injection, surjection, bijection, réciproque",
    manuel: "Vu en 5e : chapitre 13 « Applications », p. 149 à 151.",
    contenu: "**À retenir**\n- $f : E \\to F$ est **injective** si deux éléments différents ont des images différentes.\n- **Surjective** si tout élément de $F$ a au moins un antécédent.\n- **Bijective** si elle est les deux : tout $y$ de $F$ a exactement un antécédent $x$. On note alors $x = f^{-1}(y)$.\n- Pour une fonction numérique : si $f$ est continue et strictement monotone sur un intervalle $I$, elle réalise une bijection de $I$ sur $J = f(I)$.\n- Dans un repère orthonormé, les courbes de $f$ et de $f^{-1}$ sont symétriques par rapport à la droite $y = x$.\n\n**Exemple éclair**\n$f(x) = 2x + 3$ de $\\mathbb{R}$ dans $\\mathbb{R}$ : $y = 2x + 3 \\iff x = \\dfrac{y - 3}{2}$. Donc $f^{-1}(x) = \\dfrac{x - 3}{2}$.\n\n**Le piège**\nConfondre $f^{-1}(x)$ et $\\dfrac{1}{f(x)}$ : la réciproque n'est pas l'inverse.\n\n**Au bac**\n« Montrer que $f$ réalise une bijection de $I$ sur un intervalle $J$ à déterminer », puis tracer $(C')$, la courbe de $f^{-1}$.\n",
  },
  {
    id: "N50",
    niveau: "5e",
    titre: "Composée de deux fonctions",
    manuel: "Vu en 5e : chapitre 13 « Applications », p. 153.",
    contenu: "**À retenir**\n- $(g \\circ f)(x) = g(f(x))$ : on applique d'abord $f$, puis $g$.\n- En général, $g \\circ f \\neq f \\circ g$.\n- $g \\circ f$ est définie quand $x$ est dans le domaine de $f$ **et** $f(x)$ dans le domaine de $g$.\n- Si $f$ est bijective : $f^{-1}(f(x)) = x$ et $f(f^{-1}(y)) = y$.\n\n**Exemple éclair**\n$f(x) = x + 1$ et $g(x) = x^2$ : $(g \\circ f)(x) = (x + 1)^2$ mais $(f \\circ g)(x) = x^2 + 1$.\n\n**Le piège**\nLire $g \\circ f$ de gauche à droite : on commence par la fonction **de droite**.\n\n**Au bac**\nDérivée d'une composée, comme $\\ln(u(x))$ ou $e^{u(x)}$, et limites par composition.\n",
  },
  {
    id: "N54",
    niveau: "6e",
    titre: "Généralités sur les suites",
    manuel: "Vu en 6e : chapitre 10 « Suites », p. 99 à 101.",
    contenu: "**À retenir**\n- Une suite peut être donnée par une formule $u_n = f(n)$, ou par récurrence $u_{n+1} = f(u_n)$ avec un premier terme.\n- **Sens de variation** : on étudie le signe de $u_{n+1} - u_n$. Si les termes sont strictement positifs, on peut aussi comparer $\\dfrac{u_{n+1}}{u_n}$ à $1$.\n- Si $u_n = f(n)$ et que $f$ est croissante sur $[0 ; +\\infty[$, alors $(u_n)$ est croissante.\n- Suite majorée : $u_n \\leq M$ pour tout $n$ ; minorée : $u_n \\geq m$ ; bornée : les deux.\n- Le **raisonnement par récurrence** : on vérifie au premier rang, puis on montre que si c'est vrai au rang $n$, c'est vrai au rang $n + 1$.\n\n**Exemple éclair**\n$u_n = \\dfrac{n}{n + 1}$ : $u_{n+1} - u_n = \\dfrac{n + 1}{n + 2} - \\dfrac{n}{n + 1} = \\dfrac{1}{(n + 1)(n + 2)} > 0$. La suite est croissante.\n\n**Le piège**\nPour une suite récurrente $u_{n+1} = f(u_n)$, $f$ croissante ne veut pas dire que la suite est croissante : il faut comparer $u_0$ et $u_1$, puis faire une récurrence.\n\n**Au bac**\nSuites d'intégrales $I_n$ : montrer qu'elle est décroissante et positive, puis en déduire qu'elle converge.\n",
  },
  {
    id: "N55",
    niveau: "6e",
    titre: "Suites arithmétiques",
    manuel: "Vu en 6e : chapitre 10 « Suites », p. 102.",
    contenu: "**À retenir**\n- $(u_n)$ est arithmétique de raison $r$ si $u_{n+1} = u_n + r$ pour tout $n$.\n- $u_n = u_0 + nr$, et plus généralement $u_n = u_p + (n - p)r$.\n- Somme de termes consécutifs : $S = (\\text{nombre de termes}) \\times \\dfrac{\\text{premier} + \\text{dernier}}{2}$.\n- $1 + 2 + \\dots + n = \\dfrac{n(n + 1)}{2}$.\n\n**Exemple éclair**\n$u_0 = 3$ et $r = 2$ : $u_{10} = 3 + 10 \\times 2 = 23$. Et $u_0 + u_1 + \\dots + u_{10} = 11 \\times \\dfrac{3 + 23}{2} = 143$.\n\n**Le piège**\nDe $u_0$ à $u_{10}$, il y a **11** termes, pas 10.\n\n**Au bac**\nMontrer qu'une suite auxiliaire $v_n = u_n - \\dots$ est arithmétique, ou que $\\ln(u_n)$ forme une suite arithmétique.\n",
  },
  {
    id: "N56",
    niveau: "6e",
    titre: "Suites géométriques et somme de termes",
    manuel: "Vu en 6e : chapitre 10 « Suites », p. 103.",
    contenu: "**À retenir**\n- $(u_n)$ est géométrique de raison $q$ si $u_{n+1} = q\\,u_n$ pour tout $n$.\n- $u_n = u_0\\,q^n$, et plus généralement $u_n = u_p\\,q^{n-p}$.\n- Pour $q \\neq 1$ : $S = (\\text{premier terme}) \\times \\dfrac{1 - q^{\\text{nombre de termes}}}{1 - q}$.\n- De l'indice $0$ à l'indice $n$, il y a $n + 1$ termes.\n\n**Exemple éclair**\n$S_n = 1 + \\dfrac12 + \\dfrac14 + \\dots + \\left(\\dfrac12\\right)^n$ : premier terme $1$, raison $\\dfrac12$, $n + 1$ termes.\n$S_n = \\dfrac{1 - \\left(\\frac12\\right)^{n+1}}{1 - \\frac12} = 2\\left(1 - \\left(\\dfrac12\\right)^{n+1}\\right)$, qui tend vers $2$.\n\n**Le piège**\nMettre $q^n$ au lieu de $q^{n+1}$ : on compte les termes avant d'écrire la formule.\n\n**Au bac**\nMontrer que $v_n = u_n - \\ell$ est géométrique, exprimer $u_n$ en fonction de $n$, puis calculer une somme et sa limite.\n",
  },
  {
    id: "N57",
    niveau: "6e",
    titre: "Limite d'une suite, suites de référence",
    manuel: "Vu en 6e : chapitre 10 « Suites », p. 104 et 105.",
    contenu: "**À retenir**\n- $q^n$ : tend vers $0$ si $-1 < q < 1$, vers $+\\infty$ si $q > 1$, vaut $1$ si $q = 1$ ; pas de limite si $q \\leq -1$.\n- $\\dfrac1n$, $\\dfrac{1}{n^2}$, $\\dfrac{1}{\\sqrt n}$ tendent vers $0$ ; $n$, $n^2$, $\\sqrt n$ tendent vers $+\\infty$.\n- **Gendarmes** : si $v_n \\leq u_n \\leq w_n$ et que $v_n$ et $w_n$ tendent vers la même limite $\\ell$, alors $u_n$ aussi.\n- Une suite croissante et majorée converge ; une suite décroissante et minorée converge.\n- Si $u_{n+1} = f(u_n)$, que $(u_n)$ converge vers $\\ell$ et que $f$ est continue en $\\ell$, alors $\\ell = f(\\ell)$.\n\n**Exemple éclair**\n$0 \\leq I_n \\leq \\dfrac{1}{n + 1}$ et $\\dfrac{1}{n + 1} \\to 0$, donc $\\lim I_n = 0$ par les gendarmes.\n\n**Le piège**\n« Croissante donc tend vers $+\\infty$ » : faux, $\\dfrac{n}{n + 1}$ est croissante et tend vers $1$.\n\n**Au bac**\n« Donner un encadrement de $I_n$ qui permet de calculer sa limite », et la limite d'une suite géométrique.\n",
  },
];

const PAR_ID = new Map(RAPPELS.map((r) => [r.id, r]));

export function rappelParId(id: string): Rappel | undefined {
  return PAR_ID.get(id.toUpperCase());
}

/** Au plus 3 rappels par correction : au-delà, ils noient la correction. */
export const MAX_RAPPELS = 3;

/** Repère écrit par l'IA : `[[rappel:N33]]` (espaces et casse tolérés). */
const REPERE = /\[\[\s*rappel\s*:\s*([A-Z]\d{2})\s*\]\]/gi;

export function ligneRappel(r: Rappel): string {
  return `> Ça vient de la ${r.niveau} : ${r.titre} → [voir le rappel](/rappels/${r.id})`;
}

/**
 * Remplace chaque repère `[[rappel:NXX]]` par sa ligne de rappel, sur un
 * paragraphe à part. Un identifiant inconnu, un doublon ou un repère au-delà
 * de MAX_RAPPELS est retiré sans laisser de trace.
 */
export function appliquerRappels(texte: string): string {
  if (!texte.includes("[[")) return texte;
  const vus = new Set<string>();
  let trouve = false;
  const out = texte.replace(REPERE, (_m, id: string) => {
    trouve = true;
    const r = rappelParId(id);
    if (!r || vus.has(r.id) || vus.size >= MAX_RAPPELS) return "";
    vus.add(r.id);
    return `\n\n${ligneRappel(r)}\n\n`;
  });
  if (!trouve) return texte;
  return out
    .replace(/[ \t]+\n/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trimEnd();
}

/** Bloc ajouté au prompt système de la correction (mode « corriger »). */
export const REGLE_RAPPELS = [
  "=== RAPPELS DE 5e ET 6e (facultatif) ===",
  "Si, dans une question, une étape repose sur une notion de 5e ou 6e de la liste ci-dessous et que c'est là qu'un élève bloque souvent,",
  "écris à la fin de la correction de cette question, sur une ligne seule, le repère `[[rappel:NXX]]` (NXX = numéro de la liste).",
  `Au plus un repère par question et au plus ${MAX_RAPPELS} dans toute la réponse. Aucun repère si aucune notion de la liste n'est vraiment en jeu.`,
  "N'utilise JAMAIS un numéro absent de la liste et n'écris rien d'autre autour du repère : le site le transforme lui-même en lien.",
  ...RAPPELS.map((r) => `${r.id} : ${r.titre}`),
].join("\n");

// ─── Repérage sans IA ───────────────────────────────────────────────────
// L'IA oublie souvent le repère facultatif, et les réponses déjà en cache ou
// les corrigés vérifiés n'en ont aucun. On repère donc aussi les notions par
// mots-clés, dans la correction finale, sans aucun appel IA.
// Chaque motif est volontairement précis : mieux vaut une ligne de moins
// qu'un rappel hors sujet.
export const MOTS_CLES: Readonly<Record<string, RegExp>> = {
  N01: /propriétés? des puissances|racines? carrées?/gi,
  N02: /encadr(?:ement|er|é|ée|és|ées)\b/gi,
  N04: /par identification|identifi(?:ant|cation des) (?:les )?coefficients|degré du polynôme/gi,
  N05: /racine évidente|division euclidienne|factoris\w* par \(?x/gi,
  N06: /discriminant|\\Delta\s*=/gi,
  N07: /tableau de signes?|signe du trinôme/gi,
  N08: /système (?:d'équations|linéaire)|méthode (?:de substitution|par combinaison)/gi,
  N09: /(?:discut\w+|discussion) (?:selon|suivant)|selon les valeurs (?:du paramètre|de m)\b/gi,
  N11: /déterminant|\\det\b|repère orthonormé/gi,
  N12: /équation (?:cartésienne|réduite) de (?:la )?droite|coefficient directeur|vecteur directeur/gi,
  N15: /barycentre/gi,
  N17: /cercle trigonométrique|angles? orientés?|mesure principale/gi,
  N18: /valeurs? remarquables?|\\(?:cos|sin)\s*\\?(?:left)?\(?\s*\\frac\{\\pi\}\{[346]\}/gi,
  N20: /(?:in)?équations? trigonométriques?|2k\\pi/gi,
  N21: /angles? inscrits?|cocycliques?|ensemble des points/gi,
  N22: /(?:ensemble|domaine) de définition|\bD_\{?f\}?/gi,
  N26: /fonctions? de référence/gi,
  N28: /\\lim_\{?\s*x\s*\\to|limites? (?:en|à|aux bornes)/gi,
  N30: /continu(?:e|ité)\b|prolong\w* par continuité/gi,
  N31: /asymptotes?|branches? (?:infinies?|paraboliques?)/gi,
  N32: /nombre dérivé|dérivable en|tangente|taux d'accroissement/gi,
  N33: /dérivée d'un (?:produit|quotient)|\(u\s*v\)'|u'\s*v\s*[-+]\s*u\s*v'|\(\s*\\frac\{u\}\{v\}\s*\)'/gi,
  N34: /tableau de variations?|sens de variation|extremums?\b/gi,
  N35: /primitives?\b/gi,
  N49: /bijecti\w*|injecti\w*|surjecti\w*|(?:fonction|application) réciproque/gi,
  N50: /fonction composée|\\circ\b/gi,
  N54: /suite (?:majorée|minorée|bornée|monotone)|par récurrence/gi,
  N55: /suite arithmétique/gi,
  N56: /suite géométrique|somme des termes/gi,
  N57: /suite convergente|converge vers|\\lim_\{?n\s*\\to/gi,
};

const LIGNE_RAPPEL = /^> Ça vient de la [56]e : .*\(\/rappels\/(N\d{2})\)\s*$/gm;

/** Notions repérées par mots-clés : les plus présentes d'abord (3 au plus). */
export function detecterRappels(texte: string, max = MAX_RAPPELS): Rappel[] {
  const scores: { r: Rappel; n: number; pos: number }[] = [];
  for (const r of RAPPELS) {
    const motif = MOTS_CLES[r.id];
    if (!motif) continue;
    const hits = [...texte.matchAll(new RegExp(motif.source, motif.flags))];
    if (hits.length) scores.push({ r, n: Math.min(hits.length, 3), pos: hits[0].index ?? 0 });
  }
  scores.sort((a, b) => b.n - a.n || a.pos - b.pos);
  return scores.slice(0, Math.max(0, max)).map((s) => s.r);
}

/**
 * Correction finale → repères de l'IA remplacés, puis complétés par le
 * repérage sans IA, en bas de la réponse. 3 lignes au plus en tout, jamais
 * deux fois la même : appliquer la fonction deux fois ne change rien.
 */
export function ajouterRappels(texte: string): string {
  const avecReperes = appliquerRappels(texte);
  const dejaLa = new Set([...avecReperes.matchAll(LIGNE_RAPPEL)].map((m) => m[1]));
  if (dejaLa.size >= MAX_RAPPELS) return avecReperes;
  const corps = avecReperes.replace(LIGNE_RAPPEL, "");
  const nouveaux = detecterRappels(corps, MAX_RAPPELS + dejaLa.size)
    .filter((r) => !dejaLa.has(r.id))
    .slice(0, MAX_RAPPELS - dejaLa.size);
  if (!nouveaux.length) return avecReperes;
  return `${avecReperes.trimEnd()}\n\n${nouveaux.map(ligneRappel).join("\n>\n")}`;
}
