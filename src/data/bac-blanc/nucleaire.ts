/**
 * Banque « bac blanc quotidien » : Radioactivité et réactions nucléaires
 * (physique-chimie, bac C et D).
 *
 * Banque DE DÉPART (voir complexes.ts). Niveau 4 : annales de bac D ;
 * niveau 5 : annales de bac C. Réponses recalculées par
 * scripts/qcm_checks/nucleaire.py.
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

const U = r`$1\ \text{u} = 931{,}5\ \text{MeV}/c^2$ ; $1\ \text{MeV} = 1{,}6 \times 10^{-13}\ \text{J}$.`;
const RA = r`Le radium $^{226}_{88}\text{Ra}$ (au repos) se désintègre en radon $^{222}_{86}\text{Rn}$ en émettant une particule $\alpha$, avec une perte de masse de $0{,}0053\ \text{u}$. ${U}`;
const FUSION = r`La fusion $^{2}_{1}\text{H} + {}^{3}_{1}\text{H} \rightarrow {}^{4}_{2}\text{He} + {}^{1}_{0}\text{n}$ met en jeu les masses $m(^2\text{H}) = 2{,}01355\ \text{u}$, $m(^3\text{H}) = 3{,}01550\ \text{u}$, $m(\text{He}) = 4{,}00150\ \text{u}$, $m(\text{n}) = 1{,}00866\ \text{u}$. ${U}`;
const TRITIUM = r`Un échantillon de sol contient du tritium radioactif. Son activité vaut $A_0 = 2 \times 10^6\ \text{Bq}$ à $t_0 = 0$ et $A_1 = 1{,}6 \times 10^6\ \text{Bq}$ à $t_1 = 4\ \text{ans}$.`;
const IODE = r`On injecte $m_0 = 0{,}8\ \text{g}$ d'iode $^{131}_{53}\text{I}$, émetteur $\beta^-$ de demi-vie $8$ jours ; un noyau d'iode 131 a une masse de $2{,}176 \times 10^{-25}\ \text{kg}$.`;
const URANIUM = r`L'uranium $^{232}_{92}\text{U}$ se désintègre en thorium $^{228}_{90}\text{Th}$ en émettant une particule $X$. On donne $m_U = 232{,}0371548\ \text{u}$, $m_{Th} = 228{,}0287411\ \text{u}$, $m_X = 4{,}0026\ \text{u}$, $1\ \text{u} = 931{,}5\ \text{MeV}/c^2$.`;
const BISMUTH = r`Pour le bismuth 210, la courbe $\ln A = f(t)$ ($A$ en Bq, $t$ en jours) est une droite qui part de $\ln A = 25$ à $t = 0$, de coefficient directeur $-0{,}14\ \text{j}^{-1}$.`;

const exercices: ExerciceEcrit[] = [
  {
    id: "nuc-ecrit-01",
    titre: "Iode 131 pour un examen médical",
    source: "bac-d-2024-sn-pc-ex5",
    difficulte: 1,
    enonce: r`${IODE} On donne $_{51}\text{Sb}$, $_{52}\text{Te}$, $_{54}\text{Xe}$, $_{55}\text{Cs}$.

**1.** Donner la composition du noyau $^{131}_{53}\text{I}$.

**2.** Écrire l'équation de sa désintégration.

**3.** Calculer le nombre $N_0$ de noyaux de l'échantillon, puis son activité initiale $A_0$.

**4.** Après une durée $t_1$, l'activité ne vaut plus que $20\,\%$ de $A_0$. Montrer que $t_1 = \dfrac{t_{1/2}}{\ln 2}\ln\dfrac{A_0}{A(t_1)}$ et calculer $t_1$.`,
    corrige: r`**1.** $53$ protons et $131 - 53 = 78$ neutrons.

**2.** Émission d'un électron : le noyau fils a $Z = 54$, c'est le xénon. $^{131}_{53}\text{I} \rightarrow {}^{131}_{54}\text{Xe} + {}^{\ 0}_{-1}e\ (+\ \bar\nu)$.

**3.** $N_0 = \dfrac{0{,}8 \times 10^{-3}}{2{,}176 \times 10^{-25}} \approx 3{,}68 \times 10^{21}$ ; $\lambda = \dfrac{\ln 2}{8 \times 86\,400} \approx 1{,}00 \times 10^{-6}\ \text{s}^{-1}$ ; $A_0 = \lambda N_0 \approx 3{,}69 \times 10^{15}\ \text{Bq}$.

**4.** $A(t_1) = A_0e^{-\lambda t_1}$ donne $\lambda t_1 = \ln\dfrac{A_0}{A(t_1)}$, d'où la formule avec $\lambda = \dfrac{\ln 2}{t_{1/2}}$. $t_1 = \dfrac{8\ln 5}{\ln 2} \approx 18{,}6$ jours.`,
    bareme: [
      { question: "1", critere: "53 protons, 78 neutrons", points: 0.5 },
      { question: "2", critere: "Équation équilibrée, xénon", points: 0.75 },
      { question: "3", critere: "N0 ≈ 3,68 × 10²¹, λ en s⁻¹, A0 ≈ 3,69 × 10¹⁵ Bq", points: 1.5 },
      { question: "4", critere: "Démonstration, t1 ≈ 18,6 jours", points: 1.25 },
    ],
    relu: false,
  },
  {
    id: "nuc-ecrit-02",
    titre: "Fusion du deutérium et du tritium",
    source: "bac-c-2023-sc-pc-ex5",
    difficulte: 2,
    enonce: r`On modélise la fusion par $^{2}_{1}\text{H} + {}^{3}_{1}\text{H} \rightarrow {}^{A}_{Z}\text{He} + {}^{1}_{0}\text{n}$. Masses : deutérium $2{,}01355\ \text{u}$, tritium $3{,}01550\ \text{u}$, hélium $4{,}00150\ \text{u}$, neutron $1{,}00866\ \text{u}$. ${U} $h = 6{,}62 \times 10^{-34}\ \text{J·s}$, $c = 3 \times 10^8\ \text{m/s}$.

**1.** Déterminer $A$ et $Z$.

**2.** Calculer en MeV l'énergie libérée.

**3.** Toute cette énergie part en rayonnement électromagnétique. Calculer sa longueur d'onde.

**4.** ${TRITIUM} Calculer l'activité $A_2$ à $t_2 = 12{,}4\ \text{ans}$.`,
    corrige: r`**1.** $2 + 3 = A + 1$, donc $A = 4$ ; $1 + 1 = Z$, donc $Z = 2$.

**2.** $\Delta m = 2{,}01355 + 3{,}01550 - 4{,}00150 - 1{,}00866 = 0{,}01889\ \text{u}$ et $E = 0{,}01889 \times 931{,}5 \approx 17{,}6\ \text{MeV}$.

**3.** $\lambda = \dfrac{hc}{E} = \dfrac{6{,}62 \times 10^{-34} \times 3 \times 10^8}{17{,}6 \times 1{,}6 \times 10^{-13}} \approx 7{,}1 \times 10^{-14}\ \text{m}$ : rayonnement $\gamma$.

**4.** $\lambda' = \dfrac{1}{t_1}\ln\dfrac{A_0}{A_1} = \dfrac14\ln 1{,}25 \approx 5{,}58 \times 10^{-2}\ \text{an}^{-1}$, soit une période $T \approx 12{,}4\ \text{ans}$. Comme $t_2 = T$, $A_2 = \dfrac{A_0}{2} = 10^6\ \text{Bq}$.`,
    bareme: [
      { question: "1", critere: "Conservations, A = 4 et Z = 2", points: 0.5 },
      { question: "2", critere: "Défaut de masse, E ≈ 17,6 MeV", points: 1 },
      { question: "3", critere: "Conversion MeV → J, λ ≈ 7,1 × 10⁻¹⁴ m", points: 1 },
      { question: "4", critere: "Constante radioactive, A2 = 10⁶ Bq", points: 1 },
    ],
    relu: false,
  },
  {
    id: "nuc-ecrit-03",
    titre: "Désintégration α du radium 226",
    source: "bac-c-2015-sc-pc-ex5",
    difficulte: 3,
    enonce: r`**1.** L'uranium $^{238}_{92}\text{U}$ devient du radium $^{226}_{88}\text{Ra}$ par $x$ désintégrations $\alpha$ et $y$ désintégrations $\beta^-$. Déterminer $x$ et $y$.

**2.** Le radium 226 est émetteur $\alpha$ et donne du radon. On donne $m(\text{Ra}) = 225{,}9771\ \text{u}$, $m(\text{Rn}) = 221{,}9703\ \text{u}$, $m_\alpha = 4{,}0015\ \text{u}$, $1\ \text{u} = 931{,}5\ \text{MeV}/c^2$.

**2.1.** Écrire l'équation de la désintégration.

**2.2.** Calculer la perte de masse puis l'énergie libérée.

**3.** Le radium est au repos ; on admet que $m_\alpha\vec v_\alpha = -m_{Rn}\vec v_{Rn}$ et que l'énergie libérée devient énergie cinétique.

**3.1.** Calculer $E_{C\alpha}$ et $E_{CRn}$.

**3.2.** Calculer les vitesses des deux particules ($c = 3 \times 10^8\ \text{m/s}$).`,
    corrige: r`**1.** $238 = 226 + 4x$, donc $x = 3$ ; $92 = 88 + 2x - y$, donc $y = 2$.

**2.1.** $^{226}_{88}\text{Ra} \rightarrow {}^{222}_{86}\text{Rn} + {}^{4}_{2}\text{He}$.

**2.2.** $\Delta m = 225{,}9771 - 221{,}9703 - 4{,}0015 = 0{,}0053\ \text{u}$ et $E = 0{,}0053 \times 931{,}5 \approx 4{,}94\ \text{MeV}$.

**3.1.** Même quantité de mouvement : $\dfrac{E_{C\alpha}}{E_{CRn}} = \dfrac{m_{Rn}}{m_\alpha}$. Avec $E_{C\alpha} + E_{CRn} = E$ : $E_{C\alpha} = E\dfrac{m_{Rn}}{m_{Rn} + m_\alpha} \approx 4{,}85\ \text{MeV}$ et $E_{CRn} \approx 0{,}087\ \text{MeV}$.

**3.2.** $v = c\sqrt{\dfrac{2E_C}{mc^2}}$ : $v_\alpha = 3 \times 10^8\sqrt{\dfrac{2 \times 4{,}85}{4{,}0015 \times 931{,}5}} \approx 1{,}53 \times 10^7\ \text{m/s}$ et $v_{Rn} = \dfrac{m_\alpha v_\alpha}{m_{Rn}} \approx 2{,}76 \times 10^5\ \text{m/s}$.`,
    bareme: [
      { question: "1", critere: "x = 3, y = 2", points: 0.75 },
      { question: "2.1", critere: "Équation équilibrée", points: 0.5 },
      { question: "2.2", critere: "Δm = 0,0053 u, E ≈ 4,94 MeV", points: 0.75 },
      { question: "3.1", critere: "Partage de l'énergie, Eα ≈ 4,85 MeV", points: 1 },
      { question: "3.2", critere: "vα ≈ 1,53 × 10⁷ m/s, vRn ≈ 2,76 × 10⁵ m/s", points: 1 },
    ],
    relu: false,
  },
];

export const NUCLEAIRE: ChapitreBanque = {
  id: "nucleaire",
  nom: "Radioactivité et réactions nucléaires",
  matiere: "pc",
  series: "C et D",
  filieres: ["C", "D"],
  niveaux: {
    1: { titre: "Cours", description: "Composition d'un noyau, types de radioactivité, demi-vie, défaut de masse." },
    2: { titre: "Méthode", description: "Équilibrer une équation, énergie libérée, loi de décroissance." },
    3: { titre: "Exemple corrigé", description: "Trouver l'étape fausse dans une correction." },
    4: { titre: "Type bac D", description: "Exercices de radioactivité des annales de bac D." },
    5: { titre: "Type bac C", description: "Exercices de radioactivité et de fusion des annales de bac C." },
  },
  erreurs: [
    { id: "N-CONSERV", nom: "Conservation mal appliquée", conseil: "Le nombre de masse A et le nombre de charge Z se conservent : faire les deux sommes, à gauche et à droite." },
    { id: "N-TYPE", nom: "Type de radioactivité confondu", conseil: r`$\alpha$ : $^4_2\text{He}$, Z baisse de 2 et A de 4 ; $\beta^-$ : électron, Z augmente de 1 ; $\beta^+$ : positon, Z baisse de 1.` },
    { id: "N-DEFAUT", nom: "Défaut de masse mal calculé", conseil: r`$\Delta m = m_{\text{avant}} - m_{\text{après}} > 0$ pour une réaction qui libère de l'énergie, puis $E = \Delta m\,c^2$ avec $1\ \text{u} = 931{,}5\ \text{MeV}/c^2$.` },
    { id: "N-PERIODE", nom: "Lien période et constante radioactive faux", conseil: r`$\lambda = \dfrac{\ln 2}{T}$, et en $nT$ il reste $\dfrac{N_0}{2^n}$.` },
    { id: "N-DECROISSANCE", nom: "Loi de décroissance mal utilisée", conseil: r`$N = N_0e^{-\lambda t}$, $A = A_0e^{-\lambda t}$ : la décroissance est exponentielle, pas linéaire, et l'exposant est négatif.` },
    { id: "N-ACTIVITE", nom: "Activité mal reliée à N", conseil: r`$A = \lambda N$ : on multiplie par $\lambda$ (en $\text{s}^{-1}$ pour des becquerels), on ne divise pas.` },
    { id: "N-RECUL", nom: "Recul du noyau fils mal traité", conseil: r`Le noyau père au repos : les quantités de mouvement sont opposées, donc $\dfrac{E_{C\alpha}}{E_{C,\text{fils}}} = \dfrac{m_{\text{fils}}}{m_\alpha}$ ; la particule légère emporte presque toute l'énergie.` },
    { id: "N-UNITE", nom: "Erreur d'unité", conseil: "Convertir jours et années en secondes pour des becquerels, grammes en kg, MeV en joules." },
    { id: "N-CALCUL", nom: "Erreur de calcul", conseil: "Refaire le calcul en vérifiant les puissances de 10 et le facteur 2." },
  ],
  qcm: [
    // ─── Niveau 1 : cours ────────────────────────────────────────────────
    q("nuc-1-01", 1, r`Quelle est la composition du noyau $^{131}_{53}\text{I}$ ?`, r`$53$ protons et $78$ neutrons`, [[r`$53$ protons et $131$ neutrons`, "N-CONSERV"], [r`$78$ protons et $53$ neutrons`, "N-CONSERV"], [r`$53$ protons et $184$ neutrons`, "N-CALCUL"]],
      r`$Z = 53$ protons et $A - Z = 131 - 53 = 78$ neutrons ; $A$ compte tous les nucléons.`, "bac-d-2024-sn-pc-ex5"),
    q("nuc-1-02", 1, r`Le bismuth $^{210}_{83}\text{Bi}$ est émetteur $\beta^-$. Quel noyau fils obtient-on ? ($_{81}\text{Tl}$, $_{82}\text{Pb}$, $_{84}\text{Po}$)`, r`$^{210}_{84}\text{Po}$`, [[r`$^{210}_{82}\text{Pb}$`, "N-TYPE"], [r`$^{206}_{81}\text{Tl}$`, "N-TYPE"], [r`$^{211}_{83}\text{Bi}$`, "N-CONSERV"]],
      r`L'électron $^{\ 0}_{-1}e$ emporte une charge $-1$ : $83 = Z - 1$, donc $Z = 84$, et $A = 210$ ne change pas.`, "bac-c-2025-sn-pc-ex5"),
    q("nuc-1-03", 1, r`Qu'appelle-t-on demi-vie d'un nucléide radioactif ?`, r`La durée au bout de laquelle la moitié des noyaux présents se sont désintégrés`, [[r`La moitié de la durée au bout de laquelle tous les noyaux se sont désintégrés`, "N-DECROISSANCE"], [r`L'inverse de la constante radioactive`, "N-PERIODE"], [r`La durée de vie moyenne d'un noyau`, "N-PERIODE"]],
      r`Au bout d'une demi-vie $T$, $N = \dfrac{N_0}{2}$ ; la décroissance étant exponentielle, les noyaux ne disparaissent jamais tous. $\dfrac1\lambda$ est la durée de vie moyenne, différente de $T = \dfrac{\ln 2}{\lambda}$.`, "bac-c-2013-sc-pc-ex5"),
    q("nuc-1-04", 1, r`L'iode 131 a une demi-vie de $8$ jours. Que vaut sa constante radioactive ?`, r`$\approx 1{,}0 \times 10^{-6}\ \text{s}^{-1}$`, [[r`$\approx 8{,}7 \times 10^{-2}\ \text{s}^{-1}$`, "N-UNITE"], [r`$\approx 1{,}4 \times 10^{-6}\ \text{s}^{-1}$`, "N-PERIODE"], [r`$\approx 1{,}0 \times 10^{6}\ \text{s}^{-1}$`, "N-PERIODE"]],
      r`$\lambda = \dfrac{\ln 2}{T} = \dfrac{0{,}693}{8 \times 86\,400} \approx 1{,}0 \times 10^{-6}\ \text{s}^{-1}$ ; $0{,}087$ est la valeur en $\text{j}^{-1}$.`, "bac-d-2024-sn-pc-ex5"),
    q("nuc-1-05", 1, r`Quelle expression donne le défaut de masse d'un noyau $^A_Z\text{X}$ ?`, r`$\Delta m = Zm_p + (A - Z)m_n - m_{\text{noyau}}$`, [[r`$\Delta m = m_{\text{noyau}} - Zm_p - (A - Z)m_n$`, "N-DEFAUT"], [r`$\Delta m = Zm_p + Am_n - m_{\text{noyau}}$`, "N-DEFAUT"], [r`$\Delta m = \dfrac{E_l}{A}$`, "N-DEFAUT"]],
      r`Le noyau pèse moins que ses nucléons séparés : $\Delta m > 0$ et $E_l = \Delta m\,c^2$. $\dfrac{E_l}{A}$ est l'énergie de liaison par nucléon, une énergie.`, "bac-d-2025-sc-pc-ex1"),

    // ─── Niveau 2 : méthode ─────────────────────────────────────────────
    q("nuc-2-01", 2, r`L'uranium $^{238}_{92}\text{U}$ devient du radium $^{226}_{88}\text{Ra}$ par $x$ désintégrations $\alpha$ et $y$ désintégrations $\beta^-$. Que valent $x$ et $y$ ?`, r`$x = 3$ et $y = 2$`, [[r`$x = 3$ et $y = 10$`, "N-CONSERV"], [r`$x = 2$ et $y = 3$`, "N-CONSERV"], [r`$x = 12$ et $y = 4$`, "N-TYPE"]],
      r`Nombre de masse : $238 = 226 + 4x$, donc $x = 3$. Charge : $92 = 88 + 2x - y$, donc $y = 2$.`, "bac-c-2015-sc-pc-ex5"),
    q("nuc-2-02", 2, `${RA} Quelle énergie la désintégration libère-t-elle ?`, r`$\approx 4{,}94\ \text{MeV}$`, [[r`$0{,}0053\ \text{MeV}$`, "N-DEFAUT"], [r`$\approx 7{,}9 \times 10^{-13}\ \text{MeV}$`, "N-UNITE"], [r`$\approx 4{,}94\ \text{J}$`, "N-UNITE"]],
      r`$E = \Delta m\,c^2 = 0{,}0053 \times 931{,}5 \approx 4{,}94\ \text{MeV}$, soit $\approx 7{,}9 \times 10^{-13}\ \text{J}$.`, "bac-c-2015-sc-pc-ex5"),
    q("nuc-2-03", 2, r`Le césium 137 a une demi-vie de $30$ ans. Quelle masse reste-t-il d'un échantillon de $8\ \text{g}$ au bout de $90$ ans ?`, r`$1\ \text{g}$`, [[r`$\approx 2{,}67\ \text{g}$`, "N-DECROISSANCE"], [r`$4\ \text{g}$`, "N-PERIODE"], [r`$0{,}5\ \text{g}$`, "N-PERIODE"]],
      r`$90\ \text{ans} = 3T$, donc $m = \dfrac{m_0}{2^3} = \dfrac{8}{8} = 1\ \text{g}$.`, "bac-c-2013-sc-pc-ex5"),
    q("nuc-2-04", 2, `${IODE} Combien de noyaux l'échantillon contient-il ?`, r`$\approx 3{,}68 \times 10^{21}$`, [[r`$\approx 3{,}68 \times 10^{24}$`, "N-UNITE"], [r`$\approx 2{,}72 \times 10^{-22}$`, "N-CALCUL"], [r`$\approx 1{,}74 \times 10^{-28}$`, "N-CALCUL"]],
      r`$N_0 = \dfrac{m_0}{m(\text{I})} = \dfrac{0{,}8 \times 10^{-3}\ \text{kg}}{2{,}176 \times 10^{-25}\ \text{kg}} \approx 3{,}68 \times 10^{21}$ : la masse en kg.`, "bac-d-2024-sn-pc-ex5"),
    q("nuc-2-05", 2, `${BISMUTH} Que vaut la demi-vie du bismuth 210 ?`, r`$\approx 4{,}95$ jours`, [[r`$\approx 0{,}097$ jour`, "N-PERIODE"], [r`$\approx 7{,}1$ jours`, "N-PERIODE"], [r`$\approx 179$ jours`, "N-DECROISSANCE"]],
      r`$\ln A = \ln A_0 - \lambda t$ : le coefficient directeur vaut $-\lambda$, donc $\lambda = 0{,}14\ \text{j}^{-1}$ et $T = \dfrac{\ln 2}{\lambda} \approx 4{,}95$ jours. $179$ jours est le point où la droite coupe l'axe, sans sens physique ici.`, "bac-c-2025-sn-pc-ex5"),

    // ─── Niveau 3 : exemple corrigé ─────────────────────────────────────
    q("nuc-3-01", 3, `${TRITIUM} Un élève écrit $\\lambda = \\dfrac{1}{t_1}\\ln\\dfrac{A_1}{A_0}$ et trouve une période négative. Quelle est la bonne période ?`, r`$\approx 12{,}4\ \text{ans}$`, [[r`$\approx -12{,}4\ \text{ans}$`, "N-DECROISSANCE"], [r`$\approx 17{,}9\ \text{ans}$`, "N-PERIODE"], [r`$\approx 8{,}6\ \text{ans}$`, "N-PERIODE"]],
      r`$A_1 = A_0e^{-\lambda t_1}$ donne $\lambda = \dfrac{1}{t_1}\ln\dfrac{A_0}{A_1} = \dfrac14\ln 1{,}25 \approx 5{,}58 \times 10^{-2}\ \text{an}^{-1}$, puis $T = \dfrac{\ln 2}{\lambda} \approx 12{,}4\ \text{ans}$.`, "bac-c-2023-sc-pc-ex5"),
    q("nuc-3-02", 3, `${RA} Un élève partage l'énergie libérée à égalité entre la particule $\\alpha$ et le radon ($m_\\alpha = 4{,}0015\\ \\text{u}$, $m_{Rn} = 221{,}9703\\ \\text{u}$). Quelle est la bonne énergie cinétique de la particule $\\alpha$ ?`, r`$\approx 4{,}85\ \text{MeV}$`, [[r`$\approx 2{,}47\ \text{MeV}$`, "N-RECUL"], [r`$\approx 4{,}94\ \text{MeV}$`, "N-RECUL"], [r`$\approx 0{,}087\ \text{MeV}$`, "N-RECUL"]],
      r`Quantités de mouvement opposées : $\dfrac{E_{C\alpha}}{E_{CRn}} = \dfrac{m_{Rn}}{m_\alpha}$, d'où $E_{C\alpha} = E\dfrac{m_{Rn}}{m_{Rn} + m_\alpha} \approx 4{,}85\ \text{MeV}$ ; le radon garde $\approx 0{,}087\ \text{MeV}$.`, "bac-c-2015-sc-pc-ex5"),
    q("nuc-3-03", 3, r`Le césium 137 a une demi-vie de $30$ ans. Un élève dit qu'il faut $500$ demi-vies pour qu'il ne reste que $0{,}1\,\%$ de la masse initiale. Quelle est la bonne durée ?`, r`Environ $300$ ans`, [[r`Environ $15\,000$ ans`, "N-DECROISSANCE"], [r`Environ $30\,000$ ans`, "N-DECROISSANCE"], [r`Environ $207$ ans`, "N-PERIODE"]],
      r`Il faut $\dfrac{1}{2^n} = 10^{-3}$, soit $n = \dfrac{\ln 1000}{\ln 2} \approx 10$ : environ $10 \times 30 = 300$ ans.`, "bac-c-2013-sc-pc-ex5"),
    q("nuc-3-04", 3, `${URANIUM} Un élève écrit $\\Delta m = m_{Th} + m_X - m_U$ et conclut que la réaction absorbe de l'énergie. Que faut-il retenir ?`, r`La réaction libère $\approx 5{,}42\ \text{MeV}$`, [[r`La réaction absorbe $\approx 5{,}42\ \text{MeV}$`, "N-DEFAUT"], [r`La réaction libère $\approx 0{,}0058\ \text{MeV}$`, "N-DEFAUT"], [r`La réaction libère $\approx 5{,}42\ \text{J}$`, "N-UNITE"]],
      r`$\Delta m = m_U - m_{Th} - m_X \approx 0{,}0058137\ \text{u} > 0$ : la masse diminue et l'énergie $E = 0{,}0058137 \times 931{,}5 \approx 5{,}42\ \text{MeV}$ est libérée.`, "bac-d-2023-sn-pc-ex4"),
    q("nuc-3-05", 3, `${BISMUTH} Pour le nombre initial de noyaux, un élève écrit $N_0 = A_0\\lambda$. Quelle est la bonne valeur ?`, r`$\approx 4{,}4 \times 10^{16}$`, [[r`$\approx 1{,}2 \times 10^{5}$`, "N-ACTIVITE"], [r`$\approx 5{,}1 \times 10^{11}$`, "N-UNITE"], [r`$\approx 1{,}5 \times 10^{7}$`, "N-DECROISSANCE"]],
      r`$A_0 = e^{25} \approx 7{,}2 \times 10^{10}\ \text{Bq}$ et $\lambda = \dfrac{0{,}14}{86\,400} \approx 1{,}62 \times 10^{-6}\ \text{s}^{-1}$ ; $A_0 = \lambda N_0$ donne $N_0 = \dfrac{A_0}{\lambda} \approx 4{,}4 \times 10^{16}$.`, "bac-c-2025-sn-pc-ex5"),

    // ─── Niveau 4 : type bac D ──────────────────────────────────────────
    q("nuc-4-01", 4, `${URANIUM} Quelle est la particule $X$ ?`, r`Une particule $\alpha$, $^{4}_{2}\text{He}$`, [[r`Un électron, $^{\ 0}_{-1}e$`, "N-TYPE"], [r`Un positon, $^{0}_{1}e$`, "N-TYPE"], [r`Un deutéron, $^{2}_{1}\text{H}$`, "N-CONSERV"]],
      r`$232 = 228 + A$ et $92 = 90 + Z$ donnent $A = 4$ et $Z = 2$ : c'est un noyau d'hélium, radioactivité $\alpha$.`, "bac-d-2023-sn-pc-ex4"),
    q("nuc-4-02", 4, `${URANIUM} Quelle énergie cette désintégration libère-t-elle ?`, r`$\approx 5{,}42\ \text{MeV}$`, [[r`$\approx 0{,}0058\ \text{MeV}$`, "N-DEFAUT"], [r`$\approx 8{,}7 \times 10^{-13}\ \text{MeV}$`, "N-UNITE"], [r`$\approx 3{,}73 \times 10^{3}\ \text{MeV}$`, "N-DEFAUT"]],
      r`$\Delta m = m_U - m_{Th} - m_X \approx 0{,}0058137\ \text{u}$ et $E = \Delta m \times 931{,}5 \approx 5{,}42\ \text{MeV}$.`, "bac-d-2023-sn-pc-ex4"),
    q("nuc-4-03", 4, r`L'uranium 232 a une période de $69{,}8$ ans. Que vaut sa constante radioactive en $\text{s}^{-1}$ ?`, r`$\approx 3{,}15 \times 10^{-10}\ \text{s}^{-1}$`, [[r`$\approx 9{,}93 \times 10^{-3}\ \text{s}^{-1}$`, "N-UNITE"], [r`$\approx 4{,}54 \times 10^{-10}\ \text{s}^{-1}$`, "N-PERIODE"], [r`$\approx 1{,}15 \times 10^{-7}\ \text{s}^{-1}$`, "N-UNITE"]],
      r`$\lambda = \dfrac{\ln 2}{T} = \dfrac{0{,}693}{69{,}8 \times 365{,}25 \times 86\,400} \approx 3{,}15 \times 10^{-10}\ \text{s}^{-1}$ ; $9{,}93 \times 10^{-3}$ est la valeur en $\text{an}^{-1}$.`, "bac-d-2023-sn-pc-ex4"),
    q("nuc-4-04", 4, `${IODE} L'échantillon contient $3{,}68 \\times 10^{21}$ noyaux. Que vaut son activité initiale ?`, r`$\approx 3{,}69 \times 10^{15}\ \text{Bq}$`, [[r`$\approx 3{,}2 \times 10^{20}\ \text{Bq}$`, "N-UNITE"], [r`$\approx 3{,}68 \times 10^{21}\ \text{Bq}$`, "N-ACTIVITE"], [r`$\approx 3{,}67 \times 10^{27}\ \text{Bq}$`, "N-ACTIVITE"]],
      r`$\lambda = \dfrac{\ln 2}{8 \times 86\,400} \approx 1{,}00 \times 10^{-6}\ \text{s}^{-1}$ et $A_0 = \lambda N_0 \approx 3{,}69 \times 10^{15}\ \text{Bq}$.`, "bac-d-2024-sn-pc-ex5"),
    q("nuc-4-05", 4, `${IODE} Au bout de combien de temps l'activité ne vaut-elle plus que $20\\,\\%$ de l'activité initiale ?`, r`$\approx 18{,}6$ jours`, [[r`$\approx 2{,}6$ jours`, "N-DECROISSANCE"], [r`$40$ jours`, "N-DECROISSANCE"], [r`$\approx 12{,}9$ jours`, "N-PERIODE"]],
      r`$\dfrac{A_0}{A(t_1)} = 5$ et $t_1 = \dfrac{t_{1/2}}{\ln 2}\ln 5 = \dfrac{8 \times 1{,}609}{0{,}693} \approx 18{,}6$ jours. $2{,}6$ jours correspond à une baisse de $20\,\%$ seulement.`, "bac-d-2024-sn-pc-ex5"),

    // ─── Niveau 5 : type bac C ──────────────────────────────────────────
    q("nuc-5-01", 5, `${FUSION} Quelle énergie la réaction libère-t-elle ?`, r`$\approx 17{,}6\ \text{MeV}$`, [[r`$\approx 0{,}0189\ \text{MeV}$`, "N-DEFAUT"], [r`$\approx 2{,}8 \times 10^{-12}\ \text{MeV}$`, "N-UNITE"], [r`$\approx 1897\ \text{MeV}$`, "N-DEFAUT"]],
      r`$\Delta m = 2{,}01355 + 3{,}01550 - 4{,}00150 - 1{,}00866 = 0{,}01889\ \text{u}$ et $E = 0{,}01889 \times 931{,}5 \approx 17{,}6\ \text{MeV}$ : le neutron est un produit, sa masse se retranche.`, "bac-c-2023-sc-pc-ex5"),
    q("nuc-5-02", 5, r`Une réaction libère $17{,}6\ \text{MeV}$, entièrement sous forme d'un rayonnement électromagnétique. Quelle est sa longueur d'onde ? ($h = 6{,}62 \times 10^{-34}\ \text{J·s}$, $c = 3 \times 10^8\ \text{m/s}$, $1\ \text{MeV} = 1{,}6 \times 10^{-13}\ \text{J}$)`, r`$\approx 7{,}1 \times 10^{-14}\ \text{m}$`, [[r`$\approx 1{,}13 \times 10^{-26}\ \text{m}$`, "N-UNITE"], [r`$\approx 7{,}1 \times 10^{-8}\ \text{m}$`, "N-UNITE"], [r`$\approx 1{,}4 \times 10^{13}\ \text{m}$`, "N-CALCUL"]],
      r`$\lambda = \dfrac{hc}{E} = \dfrac{6{,}62 \times 10^{-34} \times 3 \times 10^8}{17{,}6 \times 1{,}6 \times 10^{-13}} \approx 7{,}1 \times 10^{-14}\ \text{m}$ : un rayonnement $\gamma$.`, "bac-c-2023-sc-pc-ex5"),
    q("nuc-5-03", 5, `${TRITIUM} Sa période vaut $12{,}4$ ans. Quelle est son activité à $t_2 = 12{,}4\\ \\text{ans}$ ?`, r`$10^6\ \text{Bq}$`, [[r`$7{,}6 \times 10^5\ \text{Bq}$`, "N-DECROISSANCE"], [r`$4 \times 10^6\ \text{Bq}$`, "N-DECROISSANCE"], [r`$8 \times 10^5\ \text{Bq}$`, "N-DECROISSANCE"]],
      r`$t_2$ vaut une période : $A_2 = \dfrac{A_0}{2} = 10^6\ \text{Bq}$. Une baisse linéaire ($0{,}1 \times 10^6\ \text{Bq}$ par an) donnerait $7{,}6 \times 10^5\ \text{Bq}$, ce qui est faux.`, "bac-c-2023-sc-pc-ex5"),
    q("nuc-5-04", 5, `${RA} La particule $\\alpha$ ($m_\\alpha = 4{,}0015\\ \\text{u}$) emporte $4{,}85\\ \\text{MeV}$ d'énergie cinétique ($c = 3 \\times 10^8\\ \\text{m/s}$). Quelle est sa vitesse ?`, r`$\approx 1{,}53 \times 10^{7}\ \text{m/s}$`, [[r`$\approx 2{,}76 \times 10^{5}\ \text{m/s}$`, "N-RECUL"], [r`$\approx 1{,}08 \times 10^{7}\ \text{m/s}$`, "N-CALCUL"], [r`$\approx 1{,}53 \times 10^{4}\ \text{m/s}$`, "N-UNITE"]],
      r`$v = c\sqrt{\dfrac{2E_C}{mc^2}} = 3 \times 10^8\sqrt{\dfrac{2 \times 4{,}85}{4{,}0015 \times 931{,}5}} \approx 1{,}53 \times 10^7\ \text{m/s}$. $2{,}76 \times 10^5\ \text{m/s}$ est la vitesse de recul du radon.`, "bac-c-2015-sc-pc-ex5"),
    q("nuc-5-05", 5, r`Le césium $^{137}_{55}\text{Cs}$ est émetteur $\beta^-$ et le noyau fils est obtenu dans un état excité. Quel est ce noyau fils ? ($_{53}\text{I}$, $_{54}\text{Xe}$, $_{56}\text{Ba}$)`, r`$^{137}_{56}\text{Ba}^*$, qui se désexcite en émettant un rayonnement $\gamma$`, [[r`$^{137}_{54}\text{Xe}^*$`, "N-TYPE"], [r`$^{133}_{53}\text{I}^*$`, "N-TYPE"], [r`$^{138}_{55}\text{Cs}^*$`, "N-CONSERV"]],
      r`$\beta^-$ : $A = 137$ ne change pas et $55 = Z - 1$, donc $Z = 56$ : baryum. La désexcitation du noyau fils donne un photon $\gamma$.`, "bac-c-2013-sc-pc-ex5"),
  ],
  exercices,
};
