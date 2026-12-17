/**
 * Banque « bac blanc quotidien » : Ondes mécaniques et lumière
 * (physique-chimie, bac C et D).
 *
 * Banque DE DÉPART (voir complexes.ts). Niveau 4 : annales de bac D ;
 * niveau 5 : annales de bac C. Réponses recalculées par
 * scripts/qcm_checks/ondes.py.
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

const C15 = r`Une corde de $1\ \text{m}$, tendue horizontalement et amortie à son extrémité par une pelote de coton, est excitée en $S$ à partir de $t = 0$ : $y_S = 3 \times 10^{-3}\cos(2\pi Nt + \varphi_S)$ (m). À $t = 0{,}06\ \text{s}$, la figure montre $\lambda = 0{,}2\ \text{m}$, le front de l'onde à $0{,}6\ \text{m}$ de $S$ et un creux juste derrière le front.`;
const YOUNG = r`Fentes d'Young distantes de $a = 1\ \text{mm}$, écran à $D = 1\ \text{m}$. Les radiations visibles vont de $0{,}40$ à $0{,}75\ \mu\text{m}$.`;

const exercices: ExerciceEcrit[] = [
  {
    id: "ond-ecrit-01",
    titre: "Fentes d'Young : interfrange et nature d'une frange",
    source: "bac-d-2025-sc-pc-ex5",
    difficulte: 1,
    enonce: r`Deux fentes fines $S_1$ et $S_2$, distantes de $a = 1{,}2\ \text{mm}$, sont éclairées par une lumière monochromatique de longueur d'onde $\lambda = 0{,}6\ \mu\text{m}$. On observe des franges sur un écran placé à $D = 1\ \text{m}$ des fentes. La différence de marche en un point d'abscisse $x$ vaut $\delta = \dfrac{ax}{D}$.

**1.** Quel caractère de la lumière ces interférences mettent-elles en jeu ?

**2.** Établir l'abscisse $x$ du milieu d'une frange brillante en fonction de $\lambda$, $D$, $a$ et d'un entier $k$. Exprimer et calculer l'interfrange $i$.

**3.** Quelle est la nature de la frange dont le milieu est en $x = 1{,}75\ \text{mm}$ ?`,
    corrige: r`**1.** Le caractère ondulatoire.

**2.** Frange brillante : $\delta = k\lambda$, d'où $x = \dfrac{k\lambda D}{a}$ ($k \in \mathbb Z$). $i = x_{k+1} - x_k = \dfrac{\lambda D}{a} = \dfrac{0{,}6 \times 10^{-6}}{1{,}2 \times 10^{-3}} = 5 \times 10^{-4}\ \text{m} = 0{,}5\ \text{mm}$.

**3.** $\dfrac xi = 3{,}5 = 3 + \dfrac12$ : $x = \left(k + \dfrac12\right)i$, c'est le milieu d'une frange sombre.`,
    bareme: [
      { question: "1", critere: "Caractère ondulatoire", points: 0.5 },
      { question: "2", critere: "x = kλD/a, i = λD/a = 0,5 mm", points: 2 },
      { question: "3", critere: "x/i = 3,5 : frange sombre", points: 1 },
    ],
    relu: false,
  },
  {
    id: "ond-ecrit-02",
    titre: "Corde excitée par un vibreur, observée au stroboscope",
    source: "bac-d-2023-sn-pc-ex5",
    difficulte: 2,
    enonce: r`Un vibreur de fréquence $N = 100\ \text{Hz}$ impose à l'extrémité $O$ d'une corde verticale un mouvement sinusoïdal d'amplitude $a = 2\ \text{mm}$. Un solide immergé dans l'eau empêche la réflexion. La célérité est $C = 40\ \text{m/s}$.

**1.** Écrire l'équation horaire de $O$, sachant qu'il passe par sa position d'équilibre dans le sens positif à $t = 0$.

**2.** Écrire l'équation du mouvement d'un point $M$ situé à $30\ \text{cm}$ de $O$ et calculer sa vitesse maximale.

**3.** Comparer les mouvements de $M$ et d'un point $N$ situé à $50\ \text{cm}$ de $O$.

**4.** Qu'observe-t-on au stroboscope pour $N_e = 200\ \text{Hz}$, $99\ \text{Hz}$ et $50\ \text{Hz}$ ?`,
    corrige: r`**1.** $y_O = a\cos(\omega t + \varphi)$ avec $\omega = 200\pi\ \text{rad/s}$ ; $y_O(0) = 0$ et vitesse positive : $\cos\varphi = 0$, $\sin\varphi < 0$, donc $\varphi = -\dfrac\pi2$ et $y_O = 2 \times 10^{-3}\cos\left(200\pi t - \dfrac\pi2\right)$ (m).

**2.** $\lambda = \dfrac CN = 0{,}4\ \text{m}$ ; $M$ reproduit le mouvement de $O$ avec le retard $\dfrac{x}{C} = 7{,}5\ \text{ms}$ : $y_M = 2 \times 10^{-3}\cos\left(200\pi t - \dfrac\pi2 - \dfrac{3\pi}{2}\right) = 2 \times 10^{-3}\cos(200\pi t)$ pour $t \ge 7{,}5\ \text{ms}$. $V_{max} = a\omega = 0{,}4\pi \approx 1{,}26\ \text{m/s}$.

**3.** $x_N - x_M = 0{,}2\ \text{m} = \dfrac\lambda2$ : $M$ et $N$ vibrent en opposition de phase.

**4.** $200\ \text{Hz}$ : deux cordes immobiles symétriques ; $99\ \text{Hz}$ : mouvement apparent ralenti, dans le sens réel, à $1\ \text{Hz}$ ; $50\ \text{Hz}$ : une seule corde immobile.`,
    bareme: [
      { question: "1", critere: "ω = 200π rad/s, φ = −π/2", points: 1 },
      { question: "2", critere: "λ = 0,4 m, retard, équation de M, Vmax ≈ 1,26 m/s", points: 1.5 },
      { question: "3", critere: "Écart λ/2 : opposition de phase", points: 0.75 },
      { question: "4", critere: "Trois observations justifiées", points: 1.25 },
    ],
    relu: false,
  },
  {
    id: "ond-ecrit-03",
    titre: "Onde le long d'une corde : phase de la source et quadrature",
    source: "bac-c-2015-sc-pc-ex4",
    difficulte: 3,
    enonce: r`${C15}

**1.** Quel est le rôle de la pelote de coton ? Pourquoi l'onde est-elle transversale ?

**2.** Montrer que la célérité vaut $V = 10\ \text{m/s}$ et en déduire $N$.

**3.1.** Écrire l'équation horaire d'un point $M$ tel que $SM = x$.

**3.2.** Déterminer $\varphi_S$ à partir de la figure.

**3.3.** Calculer l'instant $t_f$ où l'onde atteint l'extrémité de la corde.

**3.4.** À $t_f$, combien de points vibrent en quadrature retard avec $S$ ? Donner leurs positions.`,
    corrige: r`**1.** La pelote absorbe l'onde et empêche sa réflexion. La déformation est verticale, la propagation horizontale : onde transversale.

**2.** $V = \dfrac{0{,}6}{0{,}06} = 10\ \text{m/s}$ et $N = \dfrac V\lambda = 50\ \text{Hz}$.

**3.1.** Retard $\dfrac xV$ : $y_M = 3 \times 10^{-3}\cos(100\pi t + \varphi_S - 10\pi x)$ pour $t \ge \dfrac{x}{10}$, et $0$ avant.

**3.2.** Le point du front commence le mouvement de $S$ ; derrière le front il y a un creux, donc $S$ est parti vers le bas : $\cos\varphi_S = 0$ et $\sin\varphi_S > 0$, $\varphi_S = \dfrac\pi2$.

**3.3.** $t_f = \dfrac{1}{10} = 0{,}1\ \text{s}$.

**3.4.** Quadrature retard : $\dfrac{2\pi x}{\lambda} = \dfrac\pi2 + 2k\pi$, soit $x = 0{,}05 + 0{,}2k$ (m) avec $0 < x \le 1$ : $k = 0$ à $4$, soit 5 points en $0{,}05$ ; $0{,}25$ ; $0{,}45$ ; $0{,}65$ ; $0{,}85\ \text{m}$.`,
    bareme: [
      { question: "1", critere: "Pas de réflexion ; déformation perpendiculaire à la propagation", points: 0.75 },
      { question: "2", critere: "V = 10 m/s, N = 50 Hz", points: 0.75 },
      { question: "3.1", critere: "Équation de M avec le retard x/V", points: 0.75 },
      { question: "3.2", critere: "φS = π/2 justifié par le creux derrière le front", points: 0.75 },
      { question: "3.3", critere: "tf = 0,1 s", points: 0.5 },
      { question: "3.4", critere: "x = λ/4 + kλ, 5 points", points: 1 },
    ],
    relu: false,
  },
];

export const ONDES: ChapitreBanque = {
  id: "ondes",
  nom: "Ondes mécaniques et lumière",
  matiere: "pc",
  series: "C et D",
  filieres: ["C", "D"],
  niveaux: {
    1: { titre: "Cours", description: "Longueur d'onde, célérité, phase, interfrange." },
    2: { titre: "Méthode", description: "Lire l'aspect d'une corde, écrire le mouvement d'un point, situer une frange." },
    3: { titre: "Exemple corrigé", description: "Trouver l'étape fausse dans une correction." },
    4: { titre: "Type bac D", description: "Exercices d'ondes et de fentes d'Young des annales de bac D." },
    5: { titre: "Type bac C", description: "Exercices d'ondes et de fentes d'Young des annales de bac C." },
  },
  erreurs: [
    { id: "W-LAMBDA", nom: "Longueur d'onde fausse", conseil: r`$\lambda = VT = \dfrac VN$. Sur une figure, $\lambda$ sépare deux crêtes ; un creux et la crête suivante ne sont qu'à $\dfrac\lambda2$.` },
    { id: "W-FRONT", nom: "Front d'onde mal utilisé", conseil: r`Le front a parcouru $d = Vt$ depuis le début du mouvement de la source : ne pas confondre $t$ avec la période.` },
    { id: "W-RETARD", nom: "Retard oublié", conseil: r`$y_M(t) = y_S\left(t - \dfrac xV\right)$ pour $t \ge \dfrac xV$, soit un déphasage de $-\dfrac{2\pi x}{\lambda}$ ; avant, le point est au repos.` },
    { id: "W-PHASE", nom: "Comparaison de phase fausse", conseil: r`Écart $k\lambda$ : en phase ; $\left(k + \dfrac12\right)\lambda$ : opposition ; $\dfrac\lambda4 + k\lambda$ : quadrature retard.` },
    { id: "W-VMAX", nom: "Vitesse de vibration fausse", conseil: r`La vitesse maximale d'un point vaut $a\omega = 2\pi Na$ ; c'est autre chose que la célérité $V$.` },
    { id: "W-STROBO", nom: "Stroboscope mal interprété", conseil: r`Immobilité apparente si $N = kN_e$ ; si $N_e$ est un peu inférieure à $N$, mouvement ralenti à $N - N_e$ dans le sens réel.` },
    { id: "W-INTERFRANGE", nom: "Interfrange fausse", conseil: r`$i = \dfrac{\lambda D}{a}$ : $D$ (fentes-écran) en haut, $a$ (entre les fentes) en bas.` },
    { id: "W-FRANGE", nom: "Nature ou ordre d'une frange faux", conseil: r`Brillante si $x = ki$ (la centrale est $k = 0$), sombre si $x = \left(k + \dfrac12\right)i$. En lumière blanche, garder les seuls $\lambda$ visibles.` },
    { id: "W-UNITE", nom: "Erreur d'unité", conseil: "Mettre µm, mm et cm en mètres avant de calculer." },
    { id: "W-CALCUL", nom: "Erreur de calcul", conseil: "Refaire le calcul et le comptage des points ou des franges." },
  ],
  qcm: [
    // ─── Niveau 1 : cours ────────────────────────────────────────────────
    q("ond-1-01", 1, r`Une onde se propage le long d'une corde à $V = 10\ \text{m/s}$ ; la source vibre à $N = 50\ \text{Hz}$. Que vaut la longueur d'onde ?`, r`$0{,}2\ \text{m}$`, [[r`$500\ \text{m}$`, "W-LAMBDA"], [r`$5\ \text{m}$`, "W-LAMBDA"], [r`$0{,}02\ \text{m}$`, "W-CALCUL"]],
      r`$\lambda = \dfrac VN = \dfrac{10}{50} = 0{,}2\ \text{m}$.`, "bac-c-2015-sc-pc-ex4"),
    q("ond-1-02", 1, r`Pourquoi l'onde qui parcourt une corde horizontale excitée verticalement est-elle transversale ?`, r`La déformation est perpendiculaire à la direction de propagation`, [[r`La déformation est parallèle à la direction de propagation`, "W-PHASE"], [r`Elle se propage à vitesse constante`, "W-FRONT"], [r`La corde est tendue horizontalement`, "W-FRONT"]],
      r`Une onde est transversale quand le milieu se déforme perpendiculairement à la propagation, longitudinale quand il se déforme dans la même direction.`, "bac-d-2026-sn-pc-ex4"),
    q("ond-1-03", 1, r`À quoi sert la pelote de coton placée au bout de la corde ?`, r`À absorber l'onde pour empêcher sa réflexion`, [[r`À tendre la corde`, "W-FRONT"], [r`À augmenter la célérité`, "W-LAMBDA"], [r`À amortir le mouvement de la source`, "W-RETARD"]],
      r`Sans pelote, l'onde réfléchie se superposerait à l'onde incidente et l'aspect de la corde changerait.`, "bac-d-2026-sn-pc-ex4"),
    q("ond-1-04", 1, r`Des fentes d'Young distantes de $a = 1{,}2\ \text{mm}$ sont éclairées par une lumière de $0{,}6\ \mu\text{m}$ ; l'écran est à $D = 1\ \text{m}$. Que vaut l'interfrange ?`, r`$0{,}5\ \text{mm}$`, [[r`$7{,}2 \times 10^{-10}\ \text{m}$`, "W-INTERFRANGE"], [r`$5\ \text{mm}$`, "W-UNITE"], [r`$0{,}25\ \text{mm}$`, "W-CALCUL"]],
      r`$i = \dfrac{\lambda D}{a} = \dfrac{0{,}6 \times 10^{-6} \times 1}{1{,}2 \times 10^{-3}} = 5 \times 10^{-4}\ \text{m}$.`, "bac-d-2025-sc-pc-ex5"),
    q("ond-1-05", 1, r`Le long d'une corde, $\lambda = 20\ \text{cm}$. Comment vibrent deux points $P$ et $Q$ distants de $10\ \text{cm}$ ?`, r`En opposition de phase`, [[r`En phase`, "W-PHASE"], [r`En quadrature`, "W-PHASE"], [r`On ne peut pas savoir sans la fréquence`, "W-PHASE"]],
      r`$\dfrac{PQ}{\lambda} = \dfrac12$ : un écart d'une demi-longueur d'onde donne l'opposition de phase.`, "bac-d-2024-sn-pc-ex4"),

    // ─── Niveau 2 : méthode ─────────────────────────────────────────────
    q("ond-2-01", 2, `${C15} Que vaut la fréquence $N$ ?`, r`$50\ \text{Hz}$`, [[r`$0{,}02\ \text{Hz}$`, "W-LAMBDA"], [r`$\approx 16{,}7\ \text{Hz}$`, "W-FRONT"], [r`$500\ \text{Hz}$`, "W-CALCUL"]],
      r`$V = \dfrac{0{,}6}{0{,}06} = 10\ \text{m/s}$ et $N = \dfrac V\lambda = \dfrac{10}{0{,}2} = 50\ \text{Hz}$. $0{,}06\ \text{s}$ n'est pas une période.`, "bac-c-2015-sc-pc-ex4"),
    q("ond-2-02", 2, r`Une onde de célérité $c = 5\ \text{m/s}$ ($\lambda = 10\ \text{cm}$) part de la source à $t = 0$. Sur une photo prise à $t_1$, son front est à $25\ \text{cm}$ de la source. Que vaut $t_1$ ?`, r`$0{,}05\ \text{s}$`, [[r`$20\ \text{s}$`, "W-FRONT"], [r`$0{,}02\ \text{s}$`, "W-FRONT"], [r`$1{,}25\ \text{s}$`, "W-CALCUL"]],
      r`$t_1 = \dfrac{x_f}{c} = \dfrac{0{,}25}{5} = 0{,}05\ \text{s}$. $0{,}02\ \text{s}$ est la période $\dfrac\lambda c$.`, "bac-d-2026-sn-pc-ex4"),
    q("ond-2-03", 2, r`$y_O = 2 \times 10^{-3}\cos\left(200\pi t - \dfrac\pi2\right)$ (m) et $C = 40\ \text{m/s}$. Quel est le mouvement d'un point $M$ situé à $30\ \text{cm}$ de $O$ ?`, r`$y_M = 2 \times 10^{-3}\cos(200\pi t)$ pour $t \ge 7{,}5\ \text{ms}$`, [[r`$y_M = 2 \times 10^{-3}\cos\left(200\pi t - \dfrac\pi2\right)$ pour $t \ge 0$`, "W-RETARD"], [r`$y_M = 2 \times 10^{-3}\cos(200\pi t + \pi)$ pour $t \ge 7{,}5\ \text{ms}$`, "W-RETARD"], [r`$y_M = 2 \times 10^{-3}\cos(200\pi t)$ pour $t \ge 0$`, "W-RETARD"]],
      r`$\lambda = \dfrac CN = 0{,}4\ \text{m}$ ; déphasage $-\dfrac{2\pi x}{\lambda} = -\dfrac{3\pi}{2}$ : $-\dfrac\pi2 - \dfrac{3\pi}2 = -2\pi$. $M$ reste au repos jusqu'à $\dfrac xC = 7{,}5\ \text{ms}$.`, "bac-d-2023-sn-pc-ex5"),
    q("ond-2-04", 2, r`Un point d'une corde vibre avec l'amplitude $2\ \text{mm}$ à $100\ \text{Hz}$ ; l'onde se propage à $40\ \text{m/s}$. Que vaut la vitesse maximale du point ?`, r`$\approx 1{,}26\ \text{m/s}$`, [[r`$0{,}2\ \text{m/s}$`, "W-VMAX"], [r`$\approx 790\ \text{m/s}$`, "W-VMAX"], [r`$40\ \text{m/s}$`, "W-VMAX"]],
      r`$V_{max} = a\omega = 2 \times 10^{-3} \times 200\pi \approx 1{,}26\ \text{m/s}$ ; la célérité est la vitesse de l'onde, pas celle du point.`, "bac-d-2023-sn-pc-ex5"),
    q("ond-2-05", 2, r`Dans une expérience de fentes d'Young, l'interfrange vaut $0{,}5\ \text{mm}$. Qu'y a-t-il en $x = 1{,}75\ \text{mm}$ de la frange centrale ?`, r`Le milieu d'une frange sombre`, [[r`La frange brillante d'ordre 3`, "W-FRANGE"], [r`La frange brillante d'ordre 4`, "W-FRANGE"], [r`Le bord de la frange centrale`, "W-FRANGE"]],
      r`$\dfrac xi = 3{,}5 = 3 + \dfrac12$ : $x = \left(k + \dfrac12\right)i$, frange sombre.`, "bac-d-2025-sc-pc-ex5"),

    // ─── Niveau 3 : exemple corrigé ─────────────────────────────────────
    q("ond-3-01", 3, `${C15} Un élève écrit $\\varphi_S = -\\dfrac\\pi2$. Quelle est la bonne phase ?`, r`$\varphi_S = +\dfrac\pi2$`, [[r`$\varphi_S = -\dfrac\pi2$`, "W-PHASE"], [r`$\varphi_S = 0$`, "W-PHASE"], [r`$\varphi_S = \pi$`, "W-PHASE"]],
      r`Le point du front commence le mouvement de $S$ ; un creux le suit, donc $S$ est parti vers le bas : $y_S(0) = 0$ et $\dot y_S(0) = -a\omega\sin\varphi_S < 0$, donc $\varphi_S = +\dfrac\pi2$.`, "bac-c-2015-sc-pc-ex4"),
    q("ond-3-02", 3, `${C15} L'onde atteint le bout de la corde. Un élève compte les points qui vibrent en quadrature retard avec $S$ en prenant $x = \\dfrac\\lambda4 + k\\dfrac\\lambda2$. Combien y en a-t-il réellement ?`, r`$5$`, [[r`$10$`, "W-PHASE"], [r`$4$`, "W-CALCUL"], [r`$20$`, "W-LAMBDA"]],
      r`Quadrature retard : $x = \dfrac\lambda4 + k\lambda = 0{,}05 + 0{,}2k$ avec $0 < x \le 1$, soit $k = 0$ à $4$. Avec $k\dfrac\lambda2$, on compterait aussi les points en quadrature avance.`, "bac-c-2015-sc-pc-ex4"),
    q("ond-3-03", 3, r`Une corde vibre à $100\ \text{Hz}$. Éclairée par un stroboscope à $99\ \text{Hz}$, un élève dit qu'elle paraît immobile. Qu'observe-t-on réellement ?`, r`Un mouvement ralenti dans le sens réel, à $1\ \text{Hz}$`, [[r`La corde immobile`, "W-STROBO"], [r`Un mouvement ralenti en sens inverse, à $1\ \text{Hz}$`, "W-STROBO"], [r`Deux cordes immobiles`, "W-STROBO"]],
      r`$N_e$ est un peu inférieure à $N$ : entre deux éclairs, la corde fait un peu plus d'une période ; le mouvement apparent a la fréquence $N - N_e = 1\ \text{Hz}$, dans le sens réel.`, "bac-d-2023-sn-pc-ex5"),
    q("ond-3-04", 3, `${YOUNG} Avec un filtre de $\\lambda = 0{,}52\\ \\mu\\text{m}$, un élève place la 2ᵉ frange brillante en $x = i$. Où est-elle réellement ?`, r`$1{,}04\ \text{mm}$`, [[r`$0{,}52\ \text{mm}$`, "W-FRANGE"], [r`$1{,}30\ \text{mm}$`, "W-FRANGE"], [r`$0{,}78\ \text{mm}$`, "W-FRANGE"]],
      r`La frange centrale est $k = 0$ ; la 2ᵉ frange brillante est en $x = 2i = 2\dfrac{\lambda D}{a} = 1{,}04 \times 10^{-3}\ \text{m}$.`, "bac-c-2024-sc-pc-ex5"),
    q("ond-3-05", 3, `${YOUNG} Éclairées en lumière blanche, on cherche les franges brillantes au point $x = 3\\ \\text{mm}$. Un élève trouve $5$ radiations ($k = 4$ à $8$). Combien y en a-t-il réellement ?`, r`$4$`, [[r`$5$`, "W-FRANGE"], [r`$3$`, "W-CALCUL"], [r`$7$`, "W-FRANGE"]],
      r`$\lambda = \dfrac{ax}{kD} = \dfrac{3}{k}\ \mu\text{m}$ ; visible si $0{,}4 \le \dfrac3k \le 0{,}75$, soit $4 \le k \le 7$. Pour $k = 8$, $\lambda = 0{,}375\ \mu\text{m}$ est dans l'ultraviolet.`, "bac-c-2024-sc-pc-ex5"),

    // ─── Niveau 4 : type bac D ──────────────────────────────────────────
    q("ond-4-01", 4, r`Une onde se propage à $C = 10\ \text{m/s}$ le long d'une corde. Sur une photo, un creux et la crête qui le suit sont distants de $10\ \text{cm}$. Que vaut la fréquence ?`, r`$50\ \text{Hz}$`, [[r`$100\ \text{Hz}$`, "W-LAMBDA"], [r`$0{,}5\ \text{Hz}$`, "W-UNITE"], [r`$0{,}02\ \text{Hz}$`, "W-LAMBDA"]],
      r`Un creux et la crête suivante sont à $\dfrac\lambda2$ : $\lambda = 0{,}2\ \text{m}$ et $N = \dfrac C\lambda = 50\ \text{Hz}$.`, "bac-d-2024-sn-pc-ex4"),
    q("ond-4-02", 4, r`Même corde ($\lambda = 20\ \text{cm}$, $C = 10\ \text{m/s}$) : à l'instant $t_1$, la partie atteinte par l'onde compte une sinusoïde et demie. Que vaut $t_1$ ?`, r`$0{,}03\ \text{s}$`, [[r`$0{,}02\ \text{s}$`, "W-FRONT"], [r`$0{,}01\ \text{s}$`, "W-FRONT"], [r`$0{,}015\ \text{s}$`, "W-FRONT"]],
      r`Le front est à $1{,}5\lambda = 0{,}3\ \text{m}$ : $t_1 = \dfrac{0{,}3}{10} = 0{,}03\ \text{s}$.`, "bac-d-2024-sn-pc-ex4"),
    q("ond-4-03", 4, r`Une corde de $0{,}5\ \text{m}$ est parcourue par une onde de célérité $5\ \text{m/s}$ ($N = 50\ \text{Hz}$), émise à partir de $t = 0$. Quand l'onde atteint-elle l'extrémité ?`, r`$0{,}1\ \text{s}$`, [[r`$2{,}5\ \text{s}$`, "W-FRONT"], [r`$10\ \text{s}$`, "W-FRONT"], [r`$0{,}02\ \text{s}$`, "W-FRONT"]],
      r`$t = \dfrac Lc = \dfrac{0{,}5}{5} = 0{,}1\ \text{s}$ ; $0{,}02\ \text{s}$ est la période.`, "bac-d-2026-sn-pc-ex4"),
    q("ond-4-04", 4, r`Le long d'une corde, $\lambda = 0{,}4\ \text{m}$. Comment vibrent les points $M$ et $N$ situés à $30\ \text{cm}$ et $50\ \text{cm}$ de la source ?`, r`En opposition de phase`, [[r`En phase`, "W-PHASE"], [r`En quadrature`, "W-PHASE"], [r`$N$ est immobile`, "W-RETARD"]],
      r`$x_N - x_M = 0{,}2\ \text{m} = \dfrac\lambda2$ : opposition de phase.`, "bac-d-2023-sn-pc-ex5"),
    q("ond-4-05", 4, `${YOUNG} Avec un filtre, on mesure l'interfrange $i = 0{,}6\\ \\text{mm}$. Quelle radiation le filtre laisse-t-il passer ?`, r`$\lambda = 0{,}6\ \mu\text{m}$, orange`, [[r`$\lambda = 0{,}6\ \text{m}$`, "W-INTERFRANGE"], [r`$\lambda = 0{,}6\ \text{nm}$`, "W-UNITE"], [r`$\lambda = 0{,}6\ \mu\text{m}$, violet`, "W-CALCUL"]],
      r`$\lambda = \dfrac{ai}{D} = 10^{-3} \times 0{,}6 \times 10^{-3} = 0{,}6 \times 10^{-6}\ \text{m}$, dans le domaine orange ($0{,}59$ à $0{,}61\ \mu\text{m}$).`, "bac-d-2024-sc-pc-ex4"),

    // ─── Niveau 5 : type bac C ──────────────────────────────────────────
    q("ond-5-01", 5, `${C15} Que vaut la célérité de l'onde ?`, r`$10\ \text{m/s}$`, [[r`$\approx 3{,}3\ \text{m/s}$`, "W-FRONT"], [r`$0{,}1\ \text{m/s}$`, "W-FRONT"], [r`$100\ \text{m/s}$`, "W-CALCUL"]],
      r`En $0{,}06\ \text{s}$, le front a parcouru $0{,}6\ \text{m}$ : $V = \dfrac{0{,}6}{0{,}06} = 10\ \text{m/s}$.`, "bac-c-2015-sc-pc-ex4"),
    q("ond-5-02", 5, `${C15} Avec $V = 10\\ \\text{m/s}$, $N = 50\\ \\text{Hz}$ et $\\varphi_S = \\dfrac\\pi2$, quelle est l'équation d'un point $M$ tel que $SM = x$ (pour $t \\ge \\dfrac{x}{10}$) ?`, r`$y_M = 3 \times 10^{-3}\cos\left(100\pi t + \dfrac\pi2 - 10\pi x\right)$`, [[r`$y_M = 3 \times 10^{-3}\cos\left(100\pi t + \dfrac\pi2 + 10\pi x\right)$`, "W-RETARD"], [r`$y_M = 3 \times 10^{-3}\cos\left(100\pi t + \dfrac\pi2 - \dfrac{\pi x}{10}\right)$`, "W-LAMBDA"], [r`$y_M = 3 \times 10^{-3}\cos(100\pi t - 10\pi x)$`, "W-PHASE"]],
      r`$y_M(t) = y_S\left(t - \dfrac x{10}\right)$, soit un déphasage $-100\pi\dfrac{x}{10} = -10\pi x = -\dfrac{2\pi x}{\lambda}$.`, "bac-c-2015-sc-pc-ex4"),
    q("ond-5-03", 5, `${C15} À quelle distance de $S$ se trouve le point le plus proche qui vibre en quadrature retard avec $S$ ?`, r`$5\ \text{cm}$`, [[r`$15\ \text{cm}$`, "W-PHASE"], [r`$10\ \text{cm}$`, "W-PHASE"], [r`$20\ \text{cm}$`, "W-PHASE"]],
      r`Quadrature retard : $\dfrac{2\pi x}{\lambda} = \dfrac\pi2$, soit $x = \dfrac\lambda4 = 5\ \text{cm}$. À $\dfrac{3\lambda}4$, le retard vaut $\dfrac{3\pi}2$ : c'est une quadrature avance.`, "bac-c-2015-sc-pc-ex4"),
    q("ond-5-04", 5, `${YOUNG} En lumière blanche, quelle est la plus courte longueur d'onde visible qui donne une frange brillante en $x = 3\\ \\text{mm}$ ?`, r`$\approx 0{,}43\ \mu\text{m}$`, [[r`$0{,}375\ \mu\text{m}$`, "W-FRANGE"], [r`$0{,}40\ \mu\text{m}$`, "W-FRANGE"], [r`$0{,}5\ \mu\text{m}$`, "W-CALCUL"]],
      r`$\lambda = \dfrac{3}{k}\ \mu\text{m}$ ; le plus grand $k$ tel que $\lambda \ge 0{,}4\ \mu\text{m}$ est $k = 7$ : $\lambda \approx 0{,}43\ \mu\text{m}$.`, "bac-c-2024-sc-pc-ex5"),
    q("ond-5-05", 5, `${C15} Avec $V = 10\\ \\text{m/s}$, à quel instant l'onde atteint-elle l'extrémité de la corde ?`, r`$0{,}1\ \text{s}$`, [[r`$0{,}06\ \text{s}$`, "W-FRONT"], [r`$10\ \text{s}$`, "W-FRONT"], [r`$0{,}02\ \text{s}$`, "W-FRONT"]],
      r`$t_f = \dfrac lV = \dfrac{1}{10} = 0{,}1\ \text{s}$.`, "bac-c-2015-sc-pc-ex4"),
  ],
  exercices,
};
