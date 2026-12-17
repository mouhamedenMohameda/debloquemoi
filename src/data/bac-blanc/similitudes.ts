/**
 * Banque « bac blanc quotidien » : Similitudes planes et isométries (bac C).
 *
 * Banque DE DÉPART (voir complexes.ts). Dans la base, ce chapitre n'apparaît
 * qu'au bac C : le niveau 4 reprend les débuts d'exercices (rotation,
 * écriture complexe, rapport et angle), le niveau 5 les fins d'exercices
 * (centre, composées, symétrie glissante, puissances). Réponses recalculées
 * par scripts/qcm_checks/similitudes.py.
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
    id: "sim-ecrit-01",
    titre: "Écriture complexe d'une similitude directe",
    difficulte: 1,
    enonce: r`Dans le plan complexe, $S$ est la transformation d'écriture $z' = (1 + i)z - i$.

**1.** Montrer que $S$ est une similitude directe ; donner son rapport et une mesure de son angle.

**2.** Déterminer l'affixe de son centre $\Omega$.

**3.** Déterminer l'image par $S$ du point $A$ d'affixe $1$, puis l'antécédent du point $B$ d'affixe $2 + i$.`,
    corrige: r`**1.** $z' = az + b$ avec $a = 1 + i \ne 0$ : similitude directe de rapport $|a| = \sqrt2$ et d'angle $\arg a = \dfrac\pi4$.

**2.** $\omega = (1 + i)\omega - i \iff \omega - (1 + i)\omega = -i \iff -i\omega = -i \iff \omega = 1$ : le centre est le point $A$.

**3.** $S(A) = A$ (c'est le centre). Antécédent de $B$ : $(1 + i)z - i = 2 + i \iff z = \dfrac{2 + 2i}{1 + i} = 2$.`,
    bareme: [
      { question: "1", critere: "Forme az + b reconnue, rapport √2, angle π/4", points: 1.5 },
      { question: "2", critere: "Équation du point fixe résolue : ω = 1", points: 1 },
      { question: "3", critere: "Image et antécédent", points: 1.5 },
    ],
    relu: false,
  },
  {
    id: "sim-ecrit-02",
    titre: "Rotation, homothétie et similitude dans un triangle rectangle isocèle",
    source: "bac-c-2024-sc-math-ex3",
    difficulte: 2,
    enonce: r`$ABC$ est rectangle isocèle direct en $A$ ; $I$, $J$, $K$ sont les milieux de $[BC]$, $[CA]$, $[AB]$. On travaille dans le repère $\left(A ; \overrightarrow{AK}, \overrightarrow{AJ}\right)$. $r$ est la rotation de centre $I$ qui transforme $J$ en $K$, $h$ l'homothétie de centre $B$ et de rapport $2$, et $S = h \circ r$.

**1.** Donner l'angle de $r$, son écriture complexe, et vérifier que $r(A) = B$.

**2.** Donner l'écriture complexe de $S$, son rapport et son angle.

**3.** Déterminer $S(A)$, $S(I)$, $S(J)$ et l'affixe du centre $\Omega$ de $S$. Écrire $\Omega$ comme barycentre de $A$, $B$, $C$.`,
    corrige: r`$z_A = 0$, $z_B = 2$, $z_C = 2i$, $z_I = 1 + i$, $z_J = i$, $z_K = 1$.

**1.** $\dfrac{z_K - z_I}{z_J - z_I} = \dfrac{-i}{-1} = i$ : angle $\dfrac\pi2$, $r(z) = iz + 2$, $r(0) = 2 = z_B$.

**2.** $h(z) = 2z - 2$, donc $S(z) = 2(iz + 2) - 2 = 2iz + 2$ : rapport $2$, angle $\dfrac\pi2$.

**3.** $S(A) = B$, $S(I) = 2i(1 + i) + 2 = 2i = z_C$, $S(J) = 0 = z_A$. Centre : $z_\Omega = \dfrac{2}{1 - 2i} = \dfrac25 + \dfrac45 i$, et $\Omega = \text{bar}\{(A,2) ; (B,1) ; (C,2)\}$.`,
    bareme: [
      { question: "1", critere: "Angle π/2 par le quotient, écriture complexe, r(A) = B", points: 1.5 },
      { question: "2", critere: "Composée calculée, rapport 2, angle π/2", points: 1 },
      { question: "3", critere: "Images, centre et coefficients du barycentre", points: 2 },
    ],
    relu: false,
  },
  {
    id: "sim-ecrit-03",
    titre: "Antidéplacement, symétrie glissante et similitude",
    source: "bac-c-2025-sn-math-ex3",
    difficulte: 3,
    enonce: r`$ABC$ est rectangle isocèle direct en $A$. $I$, $J$, $K$, $L$ sont les milieux de $[BC]$, $[AI]$, $[AB]$, $[BI]$. Repère : $z_A = 0$, $z_B = 2$, $z_C = 2i$.

**1.** Caractériser la rotation $R$ qui transforme $A$ en $I$ et $I$ en $B$.

**2.** Soit $g$ l'antidéplacement qui transforme $A$ en $I$ et $I$ en $B$. Donner son écriture complexe, calculer $g \circ g$ et en déduire que $g$ est une symétrie glissante dont on donnera la forme réduite.

**3.** Soit $S$ la similitude directe qui transforme $A$ en $B$ et $I$ en $A$. Déterminer son rapport, son angle et l'affixe de son centre $\Omega$.`,
    corrige: r`**1.** $\dfrac{z_B - z_I}{z_I - z_A} = \dfrac{1 - i}{1 + i} = -i$ : angle $-\dfrac\pi2$, $R(z) = -iz + 1 + i$, centre $1 = z_K$.

**2.** $g(z) = \alpha\bar z + \beta$ ; $g(0) = 1 + i$ donne $\beta = 1 + i$ ; $g(1 + i) = 2$ donne $\alpha = 1$. $g(z) = \bar z + 1 + i$, $g \circ g(z) = z + 2$ : translation de vecteur $\overrightarrow{AB} \ne \vec 0$, donc symétrie glissante de vecteur $\overrightarrow{AK}$ et d'axe la droite $(JL)$ ($y = \frac12$) : $g = t_{\overrightarrow{AK}} \circ s_{(JL)}$.

**3.** $\dfrac{z_A - z_B}{z_I - z_A} = \dfrac{-2}{1 + i} = -1 + i = \sqrt2 e^{i\frac{3\pi}{4}}$ : rapport $\sqrt2$, angle $\dfrac{3\pi}{4}$, $S(z) = (-1 + i)z + 2$, centre $z_\Omega = \dfrac{2}{2 - i} = \dfrac{4 + 2i}{5}$.`,
    bareme: [
      { question: "1", critere: "Angle −π/2 et centre K", points: 1 },
      { question: "2", critere: "Écriture de g, g∘g translation, vecteur et axe", points: 2 },
      { question: "3", critere: "Rapport, angle et centre de S", points: 1.5 },
    ],
    relu: false,
  },
];

export const SIMILITUDES: ChapitreBanque = {
  id: "similitudes",
  nom: "Similitudes et isométries du plan",
  matiere: "maths",
  series: "C",
  filieres: ["C"],
  niveaux: {
    1: { titre: "Cours", description: "Écriture complexe, rapport, angle, centre ; déplacements et antidéplacements." },
    2: { titre: "Méthode", description: "Trouver une similitude par deux points, composer, trouver le centre." },
    3: { titre: "Exemple corrigé", description: "Trouver l'étape fausse ou compléter une correction." },
    4: { titre: "Bac C : début d'exercice", description: "Rotations, homothéties et similitudes des annales." },
    5: { titre: "Bac C : fin d'exercice", description: "Centre, composées, symétries glissantes, puissances." },
  },
  erreurs: [
    { id: "S-RAPPORT-ANGLE", nom: "Rapport et angle mal lus", conseil: r`Pour $z' = az + b$ : rapport $|a|$, angle $\arg a$. $b$ ne joue aucun rôle.` },
    { id: "S-CENTRE", nom: "Centre mal calculé", conseil: r`Le centre est le point fixe : $\omega = a\omega + b$, soit $\omega = \dfrac{b}{1 - a}$.` },
    { id: "S-QUOTIENT", nom: "Quotient pris à l'envers", conseil: r`Si $S(A) = A'$ et $S(B) = B'$ : $a = \dfrac{z_{B'} - z_{A'}}{z_B - z_A}$ (images en haut).` },
    { id: "S-ECRITURE", nom: "Écriture complexe fausse", conseil: r`Rotation de centre $\omega$, angle $\theta$ : $z' - \omega = e^{i\theta}(z - \omega)$. Homothétie : $z' - \omega = k(z - \omega)$.` },
    { id: "S-COMPOSEE", nom: "Composée mal calculée", conseil: "Rapports multipliés, angles ajoutés ; f∘g s'applique d'abord g, puis f." },
    { id: "S-HOMOTHETIE-NEG", nom: "Homothétie de rapport négatif mal traitée", conseil: r`Une homothétie de rapport $k < 0$ est une similitude de rapport $|k|$ et d'angle $\pi$.` },
    { id: "S-ANTI", nom: "Déplacement confondu avec antidéplacement", conseil: r`Déplacement : $z' = e^{i\theta}z + b$. Antidéplacement : $z' = a\bar z + b$ avec $|a| = 1$ (symétrie ou symétrie glissante).` },
    { id: "S-GLISSANTE", nom: "Symétrie glissante mal identifiée", conseil: r`Si $g \circ g$ est une translation de vecteur $\vec w \ne \vec 0$, $g$ est une symétrie glissante de vecteur $\frac12\vec w$.` },
    { id: "S-PUISSANCE", nom: "Puissance d'une similitude fausse", conseil: r`$S^n$ : même centre, rapport $k^n$, angle $n\theta$ (modulo $2\pi$).` },
    { id: "S-BARYCENTRE", nom: "Barycentre mal identifié", conseil: r`$z_G = \dfrac{az_A + bz_B + cz_C}{a + b + c}$ : identifier parties réelle et imaginaire.` },
    { id: "S-MODULO", nom: "Angle non réduit modulo 2π", conseil: r`Ramener l'angle dans $]-\pi\,;\pi]$ : $\frac{4\pi}{3} \equiv -\frac{2\pi}{3}$.` },
    { id: "S-CALCUL", nom: "Erreur de calcul complexe", conseil: "Multiplier par le conjugué du dénominateur et refaire le calcul." },
  ],
  qcm: [
    // ─── Niveau 1 : cours ────────────────────────────────────────────────
    q("sim-1-01", 1, r`Quels sont le rapport et l'angle de la similitude $z' = (1 + i)z + 3$ ?`, r`Rapport $\sqrt2$, angle $\dfrac\pi4$`, [[r`Rapport $2$, angle $\dfrac\pi4$`, "S-RAPPORT-ANGLE"], [r`Rapport $\sqrt2$, angle $\dfrac\pi2$`, "S-RAPPORT-ANGLE"], [r`Rapport $3$, angle $0$`, "S-RAPPORT-ANGLE"]],
      r`$|1 + i| = \sqrt2$ et $\arg(1 + i) = \frac\pi4$ ; le terme $3$ ne change ni le rapport ni l'angle.`),
    q("sim-1-02", 1, r`Quelle est l'écriture complexe de la rotation de centre $\Omega(i)$ et d'angle $\dfrac\pi2$ ?`, r`$z' = iz + 1 + i$`, [[r`$z' = iz + i$`, "S-ECRITURE"], [r`$z' = iz - 1 + i$`, "S-CALCUL"], [r`$z' = z + i$`, "S-ECRITURE"]],
      r`$z' - i = i(z - i)$, soit $z' = iz + 1 + i$. Vérification : $\Omega$ est fixe, $i \times i + 1 + i = i$.`),
    q("sim-1-03", 1, r`Une homothétie de rapport $-3$ est une similitude directe de :`, r`rapport $3$ et angle $\pi$`, [[r`rapport $-3$ et angle $0$`, "S-HOMOTHETIE-NEG"], [r`rapport $3$ et angle $0$`, "S-HOMOTHETIE-NEG"], [r`rapport $\dfrac13$ et angle $\pi$`, "S-RAPPORT-ANGLE"]],
      r`$z' - \omega = -3(z - \omega)$ et $-3 = 3e^{i\pi}$ : un rapport est toujours positif.`),
    q("sim-1-04", 1, r`Quelle est la nature de la transformation $z' = i\bar z + 2$ ?`, r`Un antidéplacement`, [[r`Une rotation d'angle $\dfrac\pi2$`, "S-ANTI"], [r`Une similitude directe de rapport $1$`, "S-ANTI"], [r`Une translation`, "S-ANTI"]],
      r`La présence de $\bar z$ avec $|i| = 1$ en fait un antidéplacement (symétrie axiale ou symétrie glissante), qui renverse les angles.`),
    q("sim-1-05", 1, r`$S_1$ a pour rapport $2$ et angle $\dfrac\pi3$, $S_2$ a pour rapport $\dfrac32$ et angle $\dfrac\pi6$. Quels sont le rapport et l'angle de $S_1 \circ S_2$ ?`, r`Rapport $3$, angle $\dfrac\pi2$`, [[r`Rapport $\dfrac72$, angle $\dfrac\pi2$`, "S-COMPOSEE"], [r`Rapport $3$, angle $\dfrac{\pi}{18}$`, "S-COMPOSEE"], [r`Rapport $\dfrac43$, angle $\dfrac\pi6$`, "S-COMPOSEE"]],
      r`On multiplie les rapports ($2 \times \frac32 = 3$) et on ajoute les angles ($\frac\pi3 + \frac\pi6 = \frac\pi2$).`),

    // ─── Niveau 2 : méthode ─────────────────────────────────────────────
    q("sim-2-01", 2, r`Quelle est l'affixe du centre de $z' = 2iz + 2$ ?`, r`$\dfrac25 + \dfrac45 i$`, [[r`$\dfrac{2}{1 + 2i}$`, "S-CENTRE"], [r`$2$`, "S-CENTRE"], [r`$\dfrac25 - \dfrac45 i$`, "S-CALCUL"]],
      r`$\omega = 2i\omega + 2 \iff \omega = \dfrac{2}{1 - 2i} = \dfrac{2(1 + 2i)}{5}$.`),
    q("sim-2-02", 2, r`$S$ est la similitude directe telle que $S(A) = B$ et $S(I) = A$, avec $z_A = 0$, $z_B = 2$, $z_I = 1 + i$. Quel nombre $a$ donne son rapport et son angle ?`, r`$\dfrac{z_A - z_B}{z_I - z_A} = -1 + i$`, [[r`$\dfrac{z_I - z_A}{z_A - z_B} = \dfrac{-1 - i}{2}$`, "S-QUOTIENT"], [r`$\dfrac{z_B - z_A}{z_I - z_A} = 1 - i$`, "S-QUOTIENT"], [r`$\dfrac{z_B}{z_A}$`, "S-CALCUL"]],
      r`$a = \dfrac{S(I) - S(A)}{I - A}$ : les images au numérateur, dans le même ordre qu'au dénominateur.`),
    q("sim-2-03", 2, r`$S$ a pour centre $\Omega$, rapport $\dfrac12$ et angle $-\dfrac{2\pi}{3}$. Qu'est-ce que $S^3$ ?`, r`L'homothétie de centre $\Omega$ et de rapport $\dfrac18$`, [[r`L'homothétie de centre $\Omega$ et de rapport $\dfrac32$`, "S-PUISSANCE"], [r`La similitude de rapport $\dfrac18$ et d'angle $-\dfrac{2\pi}{3}$`, "S-PUISSANCE"], [r`L'homothétie de centre $\Omega$ et de rapport $-\dfrac18$`, "S-MODULO"]],
      r`Rapport $\left(\frac12\right)^3 = \frac18$, angle $3 \times \left(-\frac{2\pi}{3}\right) = -2\pi \equiv 0$ : homothétie de rapport positif.`),
    q("sim-2-04", 2, r`$g(z) = \bar z + 1 + i$. Que vaut $g \circ g(z)$ ?`, r`$z + 2$`, [[r`$z$`, "S-GLISSANTE"], [r`$z + 2 + 2i$`, "S-CALCUL"], [r`$\bar z + 2$`, "S-ANTI"]],
      r`$g(g(z)) = \overline{\bar z + 1 + i} + 1 + i = z + 1 - i + 1 + i = z + 2$ : une translation non nulle, donc $g$ est une symétrie glissante.`),
    q("sim-2-05", 2, r`$z_\Omega = \dfrac{2}{5} + \dfrac{4}{5}i$, $z_A = 0$, $z_B = 2$, $z_C = 2i$. Quels poids donnent $\Omega = \text{bar}\{(A,a) ; (B,b) ; (C,c)\}$ ?`, r`$a = 2$, $b = 1$, $c = 2$`, [[r`$a = 1$, $b = 2$, $c = 2$`, "S-BARYCENTRE"], [r`$a = 0$, $b = 1$, $c = 2$`, "S-BARYCENTRE"], [r`$a = 2$, $b = 2$, $c = 1$`, "S-BARYCENTRE"]],
      r`Avec $a + b + c = 5$ : $\dfrac{2b + 2ci}{5} = \dfrac25 + \dfrac45 i$ donne $b = 1$, $c = 2$, puis $a = 2$.`),

    // ─── Niveau 3 : exemple corrigé ─────────────────────────────────────
    q("sim-3-01", 3, r`Un élève cherche le centre de $z' = (1 + i)z - i$ et écrit $\omega = \dfrac{-i}{1 + i}$. Quelle est la bonne valeur ?`, r`$\omega = 1$`, [[r`$\omega = \dfrac{-1 - i}{2}$`, "S-CENTRE"], [r`$\omega = -i$`, "S-CENTRE"], [r`$\omega = i$`, "S-CALCUL"]],
      r`$\omega = \dfrac{b}{1 - a} = \dfrac{-i}{1 - (1 + i)} = \dfrac{-i}{-i} = 1$. L'élève a écrit $1 + a$ au lieu de $1 - a$.`),
    q("sim-3-02", 3, r`$h$ est l'homothétie de centre $B(2)$ et de rapport $2$. Quelle est son écriture complexe ?`, r`$z' = 2z - 2$`, [[r`$z' = 2z + 2$`, "S-ECRITURE"], [r`$z' = 2z$`, "S-ECRITURE"], [r`$z' = 2z - 4$`, "S-CALCUL"]],
      r`$z' - 2 = 2(z - 2)$, soit $z' = 2z - 2$. Vérification : $h(2) = 2$.`),
    q("sim-3-03", 3, r`$r(z) = iz + 2$ et $h(z) = 2z - 2$. Quelle est l'écriture de $S = h \circ r$ ?`, r`$z' = 2iz + 2$`, [[r`$z' = 2iz$`, "S-COMPOSEE"], [r`$z' = 2iz - 2i + 2$`, "S-COMPOSEE"], [r`$z' = 2iz + 4$`, "S-CALCUL"]],
      r`$h(r(z)) = 2(iz + 2) - 2 = 2iz + 2$. $z' = 2iz - 2i + 2$ est $r \circ h$ : l'ordre compte.`),
    q("sim-3-04", 3, r`$S$ est d'angle $\pi + \dfrac\pi3$. Un élève donne l'angle $\dfrac{4\pi}{3}$. Quelle mesure principale faut-il donner ?`, r`$-\dfrac{2\pi}{3}$`, [[r`$\dfrac{2\pi}{3}$`, "S-MODULO"], [r`$-\dfrac{\pi}{3}$`, "S-MODULO"], [r`$\dfrac{\pi}{3}$`, "S-CALCUL"]],
      r`$\frac{4\pi}{3} - 2\pi = -\frac{2\pi}{3}$, qui est dans $]-\pi\,;\pi]$.`),
    q("sim-3-05", 3, r`$R$ envoie $A(0)$ sur $I(1 + i)$ et $I$ sur $B(2)$. Un élève trouve l'angle $\dfrac\pi2$. Quel est le bon angle ?`, r`$-\dfrac\pi2$`, [[r`$\dfrac\pi2$`, "S-QUOTIENT"], [r`$\dfrac\pi4$`, "S-CALCUL"], [r`$\pi$`, "S-CALCUL"]],
      r`$\dfrac{z_B - z_I}{z_I - z_A} = \dfrac{1 - i}{1 + i} = -i$, d'argument $-\frac\pi2$.`),

    // ─── Niveau 4 : bac C, début d'exercice ─────────────────────────────
    q("sim-4-01", 4, r`$z_I = 1 + i$, $z_J = i$, $z_K = 1$. Quelle est l'écriture complexe de la rotation $r$ de centre $I$ qui transforme $J$ en $K$ ?`, r`$z' = iz + 2$`, [[r`$z' = -iz + 2i$`, "S-QUOTIENT"], [r`$z' = iz + 1 + i$`, "S-ECRITURE"], [r`$z' = iz$`, "S-ECRITURE"]],
      r`$\dfrac{z_K - z_I}{z_J - z_I} = \dfrac{-i}{-1} = i$, puis $z' = i(z - 1 - i) + 1 + i = iz + 2$.`, "bac-c-2024-sc-math-ex3, question 2.a"),
    q("sim-4-02", 4, r`Avec $r(z) = iz + 2$ et $h$ l'homothétie de centre $B(2)$ de rapport $2$, quels sont le rapport et l'angle de $S = h \circ r$ ?`, r`Rapport $2$, angle $\dfrac\pi2$`, [[r`Rapport $2$, angle $\pi$`, "S-COMPOSEE"], [r`Rapport $3$, angle $\dfrac\pi2$`, "S-COMPOSEE"], [r`Rapport $1$, angle $\dfrac\pi2$`, "S-RAPPORT-ANGLE"]],
      r`Rapports multipliés ($1 \times 2$), angles ajoutés ($\frac\pi2 + 0$).`, "bac-c-2024-sc-math-ex3, question 3.a"),
    q("sim-4-03", 4, r`Avec $z_A = 0$, $z_I = 1 + i$, $z_B = 2$, quelle est la rotation $R$ qui envoie $A$ sur $I$ et $I$ sur $B$ ?`, r`Centre $K(1)$, angle $-\dfrac\pi2$`, [[r`Centre $K(1)$, angle $\dfrac\pi2$`, "S-QUOTIENT"], [r`Centre $I(1 + i)$, angle $-\dfrac\pi2$`, "S-CENTRE"], [r`Centre $J\left(\frac{1 + i}{2}\right)$, angle $-\dfrac\pi2$`, "S-CENTRE"]],
      r`Angle : $\arg(-i) = -\frac\pi2$. $R(z) = -iz + 1 + i$ et $\omega = \dfrac{1 + i}{1 + i} = 1$.`, "bac-c-2025-sn-math-ex3, question 2"),
    q("sim-4-04", 4, r`La similitude directe $S$ transforme $A(0)$ en $B(2)$ et $I(1 + i)$ en $A$. Quels sont son rapport et son angle ?`, r`Rapport $\sqrt2$, angle $\dfrac{3\pi}{4}$`, [[r`Rapport $\dfrac{\sqrt2}{2}$, angle $-\dfrac{3\pi}{4}$`, "S-QUOTIENT"], [r`Rapport $\sqrt2$, angle $\dfrac\pi4$`, "S-CALCUL"], [r`Rapport $2$, angle $\dfrac{3\pi}{4}$`, "S-RAPPORT-ANGLE"]],
      r`$\dfrac{z_A - z_B}{z_I - z_A} = \dfrac{-2}{1 + i} = -1 + i = \sqrt2e^{i\frac{3\pi}{4}}$.`, "bac-c-2025-sn-math-ex3, question 4.a"),
    q("sim-4-05", 4, r`$h(A) = I$ et $h(B) = J$ avec $\overrightarrow{IJ} = -\dfrac12\overrightarrow{AB}$. Quel est le rapport de l'homothétie $h$ ?`, r`$-\dfrac12$`, [[r`$\dfrac12$`, "S-HOMOTHETIE-NEG"], [r`$-2$`, "S-QUOTIENT"], [r`$2$`, "S-QUOTIENT"]],
      r`Une homothétie de rapport $k$ vérifie $\overrightarrow{h(A)h(B)} = k\overrightarrow{AB}$.`, "bac-c-2023-sn-math-ex2, question 2"),

    // ─── Niveau 5 : bac C, fin d'exercice ───────────────────────────────
    q("sim-5-01", 5, r`$S(z) = 2iz + 2$, $z_I = 1 + i$, $z_J = i$. Que valent $S(I)$ et $S(J)$ ?`, r`$S(I) = 2i$ et $S(J) = 0$`, [[r`$S(I) = 2i$ et $S(J) = 4$`, "S-CALCUL"], [r`$S(I) = 4i$ et $S(J) = 0$`, "S-CALCUL"], [r`$S(I) = -2 + 2i$ et $S(J) = 2i$`, "S-ECRITURE"]],
      r`$2i(1 + i) + 2 = 2i - 2 + 2 = 2i$ et $2i \times i + 2 = 0$ : $S(I) = C$ et $S(J) = A$.`, "bac-c-2024-sc-math-ex3, question 3.b"),
    q("sim-5-02", 5, r`Quel est le centre de $S(z) = 2iz + 2$, comme barycentre de $A(0)$, $B(2)$, $C(2i)$ ?`, r`$\text{bar}\{(A,2) ; (B,1) ; (C,2)\}$`, [[r`$\text{bar}\{(A,1) ; (B,2) ; (C,2)\}$`, "S-BARYCENTRE"], [r`$\text{bar}\{(A,1) ; (B,1) ; (C,2)\}$`, "S-BARYCENTRE"], [r`$\text{bar}\{(A,2) ; (B,2) ; (C,1)\}$`, "S-CENTRE"]],
      r`$z_\Omega = \dfrac{2}{1 - 2i} = \dfrac{2 + 4i}{5} = \dfrac{2 \times 0 + 1 \times 2 + 2 \times 2i}{5}$.`, "bac-c-2024-sc-math-ex3, question 3.c"),
    q("sim-5-03", 5, r`L'antidéplacement $g$ envoie $A(0)$ sur $I(1 + i)$ et $I$ sur $B(2)$. Quelle est son écriture complexe ?`, r`$z' = \bar z + 1 + i$`, [[r`$z' = -iz + 1 + i$`, "S-ANTI"], [r`$z' = i\bar z + 1 + i$`, "S-CALCUL"], [r`$z' = \bar z + 2$`, "S-CALCUL"]],
      r`$g(z) = \alpha\bar z + \beta$ ; $g(0) = \beta = 1 + i$ ; $\alpha(1 - i) + 1 + i = 2$ donne $\alpha = 1$. $-iz + 1 + i$ est la rotation $R$, pas l'antidéplacement.`, "bac-c-2025-sn-math-ex3, question 3.a"),
    q("sim-5-04", 5, r`Avec $g(z) = \bar z + 1 + i$ et $z_A = 0$, $z_B = 2$, quelle est la forme réduite de la symétrie glissante $g$ ?`, r`Vecteur $\overrightarrow{AK}$ (affixe $1$), axe la droite $y = \dfrac12$`, [[r`Vecteur $\overrightarrow{AB}$ (affixe $2$), axe la droite $y = \dfrac12$`, "S-GLISSANTE"], [r`Vecteur $\overrightarrow{AK}$ (affixe $1$), axe la droite $y = 1$`, "S-GLISSANTE"], [r`Vecteur $\overrightarrow{AI}$ (affixe $1 + i$), axe $(AB)$`, "S-GLISSANTE"]],
      r`$g \circ g$ est la translation de vecteur d'affixe $2$, donc le vecteur de $g$ est la moitié. L'axe passe par les milieux de $[A\,g(A)]$ et $[I\,g(I)]$ : $\frac{1 + i}{2}$ et $\frac{3 + i}{2}$.`, "bac-c-2025-sn-math-ex3, question 3.a"),
    q("sim-5-05", 5, r`$S$ a pour centre $O$, rapport $\dfrac12$, angle $-\dfrac{2\pi}{3}$. Qu'est-ce que $S^{20062023}$ ?`, r`Une homothétie de centre $O$ de rapport $\left(\dfrac18\right)^{6687341}$`, [[r`Une homothétie de centre $O$ de rapport $-\left(\dfrac12\right)^{20062023}$`, "S-PUISSANCE"], [r`Une similitude d'angle $-\dfrac{2\pi}{3}$`, "S-MODULO"], [r`Une rotation de centre $O$`, "S-PUISSANCE"]],
      r`$20062023 = 3 \times 6687341$ (somme des chiffres $15$) et $S^3$ est l'homothétie de rapport $\frac18$ : $S^{20062023} = (S^3)^{6687341}$.`, "bac-c-2023-sn-math-ex2, question 5.b"),
  ],
  exercices,
};
