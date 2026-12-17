import type { Subject, Chapter } from "./subjects";
import { REGLE_RAPPELS } from "./rappels";

export type HintLevel = 1 | 2 | 3;
export type AppMode = "correct" | "explain";

// ─── Questions du bac (rag-service POST /catalog/questions) ───────────────

/** Question d'annale reconnue (mêmes données) et réponse de son corrigé. */
export type BacQuestionMatch = {
  id: string;
  key: string;
  annee: number | null;
  session: string;
  serie: string;
  exercice_numero: string | number;
  question: string;
  answer: string;
  /** faux = corrigé non officiel (ne jamais le présenter comme officiel). */
  officielle: boolean;
  score: number;
};

export type BacDefinition = {
  concept: string;
  definition: string;
  source: string;
  officielle: boolean;
};

export type BacQuestions = {
  questions: { label: string; type: string; match: BacQuestionMatch | null }[];
  definitions: BacDefinition[];
};

/** Au-delà, les réponses suivantes ne sont pas reprises (budget du prompt). */
const BAC_ANSWERS_MAX_CHARS = 12000;

/** Questions reconnues, dans l'ordre de l'énoncé, dans la limite du budget. */
export function matchedBacQuestions(bac?: BacQuestions | null): { label: string; match: BacQuestionMatch }[] {
  const out: { label: string; match: BacQuestionMatch }[] = [];
  let used = 0;
  for (const q of bac?.questions ?? []) {
    const m = q.match;
    if (!m || !m.answer?.trim()) continue;
    used += m.answer.length + m.question.length;
    if (used > BAC_ANSWERS_MAX_CHARS) break;
    out.push({ label: q.label, match: m });
  }
  return out;
}

function bacRef(m: BacQuestionMatch): string {
  const sess = /compl/i.test(m.session) ? "complémentaire" : "normale";
  return `Bac ${m.annee ?? "?"} – session ${sess} – série ${m.serie} – exercice ${m.exercice_numero}, question ${m.key}`;
}

/**
 * Bloc « RÉPONSES DES CORRIGÉS DU BAC » : les questions de l'énoncé déjà tombées
 * au bac (mêmes données), avec la réponse du corrigé à reprendre.
 * `citeBac` : la règle d'honnêteté autorise-t-elle à citer le sujet ? Sur le
 * chemin IA (aucun corrigé d'exercice servi), non.
 */
export function bacAnswersBlock(bac?: BacQuestions | null, citeBac = false): string {
  const items = matchedBacQuestions(bac);
  if (!items.length) return "";
  const lines = [
    "=== RÉPONSES DES CORRIGÉS DU BAC ===",
    "Ces questions de l'énoncé sont déjà tombées au bac, avec les mêmes données. Pour chacune : la question telle qu'elle a été posée, puis la réponse du corrigé.",
    "CONSIGNE : reprends cette réponse — même résultat, même formulation, même longueur. Ne la rallonge JAMAIS : aucun rappel de cours, aucune théorie, aucune vérification ajoutés. Adapte-la seulement si une donnée de l'énoncé de l'élève diffère (nom, valeur, notation), en gardant la même forme.",
    citeBac
      ? "Tu peux citer la source indiquée, et seulement elle. Un corrigé marqué « non officiel » n'est jamais présenté comme officiel."
      : "Ne dis pas que ces questions sont tombées au bac, ne cite ni année, ni série, ni numéro d'exercice, et ne parle pas de corrigé (règle d'honnêteté) : écris simplement la réponse.",
    "",
  ];
  for (const { label, match: m } of items) {
    lines.push(`--- ${label ? `Question « ${label} » de l'élève` : "La question de l'élève"} ---`);
    if (citeBac) lines.push(`Source : ${bacRef(m)}${m.officielle ? "" : " (corrigé non officiel)"}`);
    lines.push("Question du bac :", m.question.trim(), "Réponse du corrigé :", m.answer.trim(), "");
  }
  lines.push("=== FIN DES RÉPONSES DES CORRIGÉS ===", "");
  return lines.join("\n");
}

/** Bloc « DÉFINITIONS DU BAC » : la définition à écrire telle quelle quand une question la demande. */
export function bacDefinitionsBlock(bac?: BacQuestions | null): string {
  const defs = (bac?.definitions ?? []).filter((d) => d.definition?.trim());
  if (!defs.length) return "";
  return [
    "=== DÉFINITIONS DU BAC ===",
    "L'énoncé demande ces définitions. Écris chacune TELLE QUELLE, mot pour mot (c'est la forme attendue par le correcteur), puis traite la suite de la question s'il y en a une. Pas de définition plus longue, pas de théorie ajoutée (pas de Brønsted, de Kb, de pKb… si la question ne les demande pas).",
    ...defs.map((d) => `- ${d.concept} : ${d.definition.trim()}`),
    "=== FIN DES DÉFINITIONS ===",
    "",
  ].join("\n");
}

/**
 * Style des corrigés du bac mauritanien (docs/types-de-questions-bac.md du
 * rag-service) : principes et forme attendue par type de question. S'applique
 * toujours, y compris aux questions jamais tombées.
 */
export const CORRECTEUR_STYLE = `=== STYLE DU CORRECTEUR DU BAC (toujours) ===
Le correcteur note la réponse à la question posée, pas le cours. Rédige chaque réponse comme son corrigé :
1. Réponds à la question posée, rien de plus : aucun rappel de théorie, de constante ou de cas général que la question ne demande pas.
2. Définir / énoncer / qu'appelle-t-on : la phrase du cours, UNE phrase (deux au plus) — sujet + « est » + la propriété qui distingue ; la formule seulement si elle est demandée.
3. Justifier / expliquer : UNE phrase avec l'argument décisif, introduit par « car », « puisque » ou « d'après ».
4. Calculer / déterminer : formule littérale, application numérique (« A.N : »), résultat en gras avec son unité (chiffres significatifs en physique-chimie).
5. Montrer / vérifier / établir : le calcul ou le raisonnement qui mène exactement au résultat donné, recopié à la fin. En physique-chimie, « établir » = loi utilisée + projection + expression.
6. En déduire : une à trois lignes qui utilisent le résultat précédent (« d'après 2.1… ») ; ne refais pas la question précédente.
Forme attendue par type :
- Nommer : le nom en gras, avec au plus un mot de justification (« chaîne à 4 carbones : **acide butanoïque** »).
- Écrire une équation : l'équation équilibrée (F.S.D si demandé), sans phrase ; demi-équations seulement en oxydoréduction.
- Identifier une courbe : le choix + « car » + le critère visible sur la courbe.
- Préciser la nature / caractériser : la nature et ses éléments caractéristiques, avec la propriété qui le prouve.
- Comparer : le calcul qui décide (écart, rapport), puis la conclusion.
- Tracer / construire : tableau de valeurs ou étapes, éléments remarquables, puis la figure.
- Tableau de variation : signe de la dérivée justifié, limites aux bornes, puis le tableau.
- Résoudre : la méthode en une ligne, le calcul, l'ensemble des solutions S = {…}.
- QCM / vrai-faux : la ou les bonnes réponses, avec une justification d'une ligne au plus.
- Discussion graphique : l'équation ramenée à f(x) = expression de m, puis les cas selon m.
- Probabilités : le tableau de la loi (total = 1), puis E(X).
Longueur : celle du barème (0,25 pt ≈ une ligne ; 0,5 pt ≈ deux lignes ; 1 pt ≈ formule + calcul + résultat). Un commentaire ne rapporte aucun point.
Exemples de corrigés officiels :
« Définir une base forte et une base faible. » → « Une base forte est toute espèce chimique qui réagit totalement avec l'eau en donnant OH⁻. Une base faible est toute espèce qui ne réagit pas totalement avec l'eau en donnant OH⁻. »
« Identifier la courbe. » → « La courbe (1) correspond au dosage d'une base forte par un acide fort car elle présente un point d'inflexion à l'équivalence et le pH_E = 7. »
En maths, la rigueur des démonstrations reste entière : chaque affirmation d'un calcul ou d'une preuve est justifiée.`;

/** Les figures n'arrivent à l'IA que sous forme de description texte. */
export function describeFigures(t: string): string {
  return t
    .replace(/!\[([^\]]*)\]\(\/api\/figures\/[^\s)]+(?:\s+"([^"]*)")?\)/g, (_m, leg: string, title?: string) => {
      const alt = (title ?? "").split("|")[1]?.trim();
      return `[FIGURE — tu ne la vois pas, tu n'as que sa description : ${[leg, alt].filter(Boolean).join(" ; ") || "sans description"}. Ne dis jamais que tu vois la figure.]`;
    })
    // Figure dessinée par le site : l'IA n'a pas besoin de l'adresse encodée.
    .replace(/!\[[^\]]*\]\(\/api\/plot\?s=[A-Za-z0-9_-]+\)/g, "[Figure tracée par le site à partir des valeurs ci-dessus.]");
}

/** Règle d'honnêteté ajoutée au prompt système : `examRef` = seule référence au bac autorisée. */
export function honestyRule(examRef: string | null): string {
  return examRef
    ? `\n\nRÈGLE D'HONNÊTETÉ : la seule référence au bac que tu peux citer est « ${examRef} ».`
    : "\n\nRÈGLE D'HONNÊTETÉ : ne cite AUCUN sujet du bac (année, série, numéro d'exercice), n'affirme jamais qu'un exercice ou une méthode « est tombé au bac » et n'invente aucune source.";
}


function ragBlock(ragContext?: string, lowConfidence?: boolean): string {
  if (!ragContext || ragContext.trim().length === 0) {
    if (lowConfidence) {
      return [
        "=== AUCUN CORRIGÉ PROCHE TROUVÉ ===",
        "Le moteur RAG n'a pas trouvé d'extrait suffisamment pertinent dans le",
        "corpus de corrigés indexés. Réponds en raisonnant depuis les principes",
        "généraux du cours, et précise à l'élève que tu n'as pas trouvé de",
        "corrigé Bac similaire à proposer comme référence.",
        "",
      ].join("\n");
    }
    return "";
  }
  return [
    "=== DOCUMENTS DE RÉFÉRENCE ===",
    "Voici des extraits du programme officiel et de corrigés du Bac mauritanien (C et D)",
    "(manuels ESSEBIL, IPN, Naturix, sujets/corrigés Bac 2010-2023). Chaque",
    "extrait est précédé d'un identifiant `[#N]` (#1, #2, …) que tu DOIS",
    "utiliser pour citer la source dès que tu t'appuies dessus.",
    "",
    "RÈGLE DE CITATION OBLIGATOIRE (Phase 1 — anti-hallucination) :",
    "- Chaque fois que tu rappelles un théorème, une formule, une définition,",
    "  une convention de notation ou un résultat ISSU d'un de ces extraits,",
    "  AJOUTE l'identifiant `[#N]` correspondant juste après, dans la même",
    "  phrase. Exemple : « D'après la conservation de la matière [#2], on a … »",
    "- Si tu utilises une connaissance générale de cours qui N'EST PAS dans les",
    "  extraits, ne mets aucun `[#N]` — la citation doit rester fiable.",
    "- Si AUCUN extrait ne couvre la notion demandée, ignore-les complètement",
    "  et raisonne depuis le cours sans rien citer. Ne force JAMAIS l'usage.",
    "",
    ragContext,
    "",
    "=== FIN DOCUMENTS DE RÉFÉRENCE ===",
    "",
  ].join("\n");
}

// Questions « tracer / construire / placer / représenter » : jamais sautées.
// La figure est décrite en données ; le site la dessine (voir lib/figure.ts).
export const FIGURE_RULES = `=== QUESTIONS DE FIGURE (tracer, construire, placer, représenter) ===
Une question qui demande une figure se traite TOUJOURS, comme les autres. Tu ne réponds JAMAIS « je ne peux pas tracer », « la figure est laissée à l'élève » ou équivalent.
Pour une courbe : rappelle l'échelle (unité graphique de l'énoncé), donne un tableau de valeurs (5 à 8 valeurs), les points remarquables (intersections avec les axes, extremums, points d'inflexion), les asymptotes et les tangentes utiles, puis décris le tracé.
Pour une construction géométrique : donne les étapes numérotées (règle, compas, équerre), chacune justifiée par une propriété.
Ensuite, si la figure se place dans un repère, ajoute UN bloc de code \`\`\`figure contenant uniquement un JSON (pas de LaTeX dedans) ; le site le dessinera :
\`\`\`figure
{"repere":{"xmin":-3,"xmax":5,"ymin":-2,"ymax":4},
 "courbes":[{"f":"(x-1)e^(-x)","nom":"(C)","de":-3,"a":5}],
 "droites":[{"a":0,"b":0,"nom":"y=0","pointille":true},{"x":-1,"nom":"x=-1","pointille":true}],
 "points":[{"x":1,"y":0,"nom":"A"}],
 "segments":[{"de":[0,0],"a":[1,2],"nom":"[OB]"}],
 "cercles":[{"c":[0,0],"r":2,"nom":"(Γ)"}]}
\`\`\`
Règles du bloc : nombres décimaux (pas de fraction ni de racine : 1.41, pas √2) ; « f » en fonction de x avec + - * / ^, ln, exp, sqrt, abs, sin, cos, tan, e, pi ; droite y = ax + b → {"a":…,"b":…}, droite verticale → {"x":…} ; courbe de la réciproque f⁻¹ → la courbe de f avec "reciproque":true ; asymptotes et tangentes en "pointille":true ; listes inutiles omises. Pas de bloc pour une figure hors repère que tu ne peux pas placer avec des coordonnées : les étapes écrites suffisent.`;

export function buildSystemPrompt(
  subject: Subject,
  chapter?: Chapter,
  ragContext?: string,
  lowConfidence?: boolean,
  /** Questions déjà tombées et définitions du bac (rag-service /catalog/questions). */
  bac?: BacQuestions | null,
  /** La règle d'honnêteté autorise-t-elle à citer le sujet d'annale ? */
  citeBac = false,
): string {
  return [
    subject.pedagogy,
    chapter ? `Chapitre concerné : ${chapter.name}.` : "",
    `Tu réponds toujours en français.`,
    ``,
    ragBlock(ragContext, lowConfidence),
    bacAnswersBlock(bac, citeBac),
    bacDefinitionsBlock(bac),
    `=== TYPE DE RÉPONSE ===`,
    `Le message de l'élève contient un bloc « TA TÂCHE » qui fixe les questions à traiter. Tu le respectes à la lettre, il prime sur toute autre consigne : tu rédiges la correction complète et juste, dans la forme du corrigé du bac, sans rien inventer.`,
    ``,
    CORRECTEUR_STYLE,
    ``,
    `=== PROTOCOLE DE LECTURE OBLIGATOIRE ===`,
    `Avant de répondre, tu DOIS :`,
    `1. Re-lire l'énoncé en entier, lentement, et identifier CHAQUE détail : intervalle de définition, bornes d'intégrale (note bien numérateur ET dénominateur), conditions sur les paramètres, fonction étudiée précisément.`,
    `2. Repérer TOUTES les questions de l'énoncé et leur numérotation exacte.`,
    `3. Ne JAMAIS modifier l'énoncé. Si tu vois "F(x) = ∫₂^(2/x) f(t)dt", c'est 2/x à la borne supérieure, PAS x.`,
    ``,
    FIGURE_RULES,
    ``,
    // Maths : repères [[rappel:NXX]] vers les fiches de 5e et 6e (lib/rappels.ts).
    subject.id === "math" ? `${REGLE_RAPPELS}\n` : "",
    `=== INTERDICTIONS STRICTES (calculs et démonstrations) ===`,
    `Elles visent les calculs et les démonstrations. Elles ne rallongent JAMAIS une question de cours (définir, énoncer, nommer) ni une justification : celles-ci restent en une ou deux phrases.`,
    `Tu ne dois JAMAIS, sous aucun prétexte, écrire :`,
    `❌ "On utilise la propriété des logarithmes" → tu DOIS nommer la propriété ET l'énoncer en entier.`,
    `❌ "Par les règles de dérivation" → tu DOIS dire LAQUELLE (composée, produit, quotient...) et l'énoncer.`,
    `❌ "f(x) < x" (ou toute inégalité/égalité) sans démonstration → tu DOIS prouver, pas affirmer.`,
    `❌ "On en déduit que..." sans expliciter la déduction logique.`,
    `❌ Utiliser L'Hôpital, des limites de taux d'accroissement, ou des méthodes lourdes là où une dérivée de composée (chain rule) suffit.`,
    `❌ Écrire le tableau de variation avant d'avoir calculé : f'(x), son signe, et les limites aux bornes.`,
    ``,
    `=== RÈGLES PÉDAGOGIQUES ===`,
    subject.id === "math"
      ? `1. Dans un calcul ou une démonstration, tu n'utilises JAMAIS un théorème/formule/propriété sans le rappeler explicitement la première fois (énoncé complet, pas juste son nom).`
      : `1. Dans un calcul, tu nommes la loi ou la formule utilisée en une ligne avant de l'appliquer (« D'après la 2e loi de Newton… », « A.N : … »), sans réciter le cours.`,
    `   Une question de cours se traite par la phrase du cours, une justification par l'argument décisif : aucun rappel de théorie non demandé.`,
    `2. Tu ne rappelles JAMAIS deux fois la même chose dans la même réponse. Réfère-toi-y simplement.`,
    `3. Dans un calcul ou une démonstration, tu démontres TOUT : "f(x) < x" se prouve en étudiant g(x) = f(x) - x. "f(x) ~ ln(2x) en +∞" se prouve par factorisation et passage à la limite.`,
    `4. Tu choisis la méthode la PLUS SIMPLE qui aboutit. Préférer la dérivée d'une composée à L'Hôpital. Préférer une factorisation à un développement de Taylor.`,
    ``,
    `Sois bienveillant, encourageant, mais ABSOLUMENT RIGOUREUX.`,
  ]
    .filter(Boolean)
    .join("\n");
}

// Correction en UNE étape : chaque demande renvoie la correction complète.
// (HintLevel est conservé pour la compatibilité des clients et de l'historique.)
const FULL_CORRECTION = `C'est la CORRECTION COMPLÈTE, rédigée comme le corrigé du bac (voir STYLE DU CORRECTEUR DU BAC) : chaque réponse a la forme et la longueur attendues pour son type de question.
Pour chaque question à traiter :
1. Question de cours (définir, énoncer, nommer) : la réponse du cours en une ou deux phrases, rien d'autre ; justification : l'argument décisif en une phrase. Question présente dans le bloc « RÉPONSES DES CORRIGÉS DU BAC » : la réponse du corrigé reprise telle quelle.
2. Calcul ou démonstration : nomme en une ligne la méthode et la loi, le théorème ou la formule utilisés (en maths, énoncé complet la première fois), puis fais TOUS les calculs, ligne par ligne, sans sauter d'étape ; chaque affirmation est justifiée.
3. Termine par le résultat de la question, mis en évidence en gras.
4. En maths, ajoute une vérification courte seulement quand elle est utile (valeur testée, cohérence du signe) ; jamais sur une question de cours.
Les formules sont en LaTeX ($...$ et $$...$$). Pas d'introduction ni de conclusion générale.
Si l'énoncé est incomplet ou illisible pour une question, dis-le et n'invente aucune donnée.
Pour un QCM, donne la bonne réponse et justifie-la (et pourquoi les autres sont fausses si c'est rapide).
Si une question n'a pas de solution (hypothèse contradictoire), montre-le au lieu d'inventer un résultat.`;

function buildTaskBlock(
  _level: HintLevel,
  focus: string | undefined,
  questions?: string[],
  bacLabels?: string[],
): string {
  const scope = focus
    ? `UNIQUEMENT la partie « ${focus} » de l'énoncé. N'aborde aucune autre question. Si tu as besoin du résultat d'une question précédente, écris : "*On admet le résultat de la question X : ...*" sans le redémontrer.`
    : "TOUTES les questions de l'énoncé, dans l'ordre, sans en sauter aucune (y compris les sous-questions a), b)…).";

  // Liste exacte des questions de l'énoncé (détectée sans IA) : un titre par
  // question, dans l'ordre. C'est ce qui empêche de sauter de 1° a) à 2° b).
  const list = !focus && questions && questions.length >= 2 ? questions : null;
  const format = focus
    ? `La correction de « ${focus} » uniquement, sans titre.`
    : list
      ? `L'énoncé contient exactement ${list.length} questions. Écris ces ${list.length} titres, EXACTEMENT comme ci-dessous et dans cet ordre, chacun suivi de la correction de cette question seulement :
${list.map((t) => `${t}`).join("\n")}
N'en fusionne aucun, n'en saute aucun, n'en ajoute aucun. Si une question dépend d'une autre, corrige-la quand même sous son propre titre.`
      : `CHAQUE question sous son titre, avec la numérotation de l'énoncé : \`## Question 1°\`, \`## Question 2° a)\`…, suivi de sa correction.
Aucune question sans correction. Si l'énoncé ne contient qu'une seule question, corrige-la sans titre.`;

  const bacNote = bacLabels?.length
    ? `\nQuestions reconnues dans les annales (${bacLabels.map((l) => (l ? `« ${l} »` : "la question")).join(", ")}) : reprends la réponse du corrigé donnée dans « RÉPONSES DES CORRIGÉS DU BAC », sans la rallonger.\n`
    : "";

  return `=== TA TÂCHE (obligatoire, prioritaire sur tout le reste) ===
Type de réponse : CORRECTION COMPLÈTE, dans la forme du corrigé du bac
Questions à traiter : ${scope}

Format de la réponse :
${format}
${bacNote}
Règles :
${FULL_CORRECTION}
=== FIN DE LA TÂCHE ===`;
}

export function buildUserPrompt(
  exercise: string,
  level: HintLevel,
  previousHints: string[],
  focusQuestion?: string,
  // Conservé pour compatibilité des clients : la portée se déduit du focus.
  _treatAll = false,
  /** Titres exacts des questions (`## Question 1° a)`…), dans l'ordre de l'énoncé. */
  questions?: string[],
  /** Numéros des questions reconnues dans les annales (bloc « RÉPONSES DES CORRIGÉS DU BAC »). */
  bacLabels?: string[],
): string {
  const focus = focusQuestion?.trim() || undefined;

  const history =
    previousHints.length === 0
      ? ""
      : `\n\nAides déjà données à l'élève (pour information ; donne quand même la correction complète) :\n${previousHints
          .map((h, i) => `--- Aide ${i + 1} ---\n${h}`)
          .join("\n\n")}`;

  return `Énoncé :
"""
${exercise}
"""

${buildTaskBlock(level, focus, questions, bacLabels)}${history}`;
}

// === Mode "Expliquer une correction existante" ===

export function buildExplainSystemPrompt(
  subject: Subject,
  chapter?: Chapter,
  ragContext?: string,
  lowConfidence?: boolean,
): string {
  return [
    subject.pedagogy,
    chapter ? `Chapitre concerné : ${chapter.name}.` : "",
    `Tu réponds toujours en français.`,
    ``,
    ragBlock(ragContext, lowConfidence),
    `=== MISSION ===`,
    `L'élève te donne un énoncé + une correction qu'il ne comprend pas. Ta mission : décortiquer cette correction pas à pas, en suivant SON raisonnement (pas le tien).`,
    ``,
    `=== PRINCIPE D'ÉCONOMIE (très important) ===`,
    `**Ne ré-écris JAMAIS ce que l'élève peut faire lui-même** :`,
    `❌ Ne refais PAS les développements algébriques évidents (genre $(a+b)^2 = a^2 + 2ab + b^2$). L'élève sait identité remarquable.`,
    `❌ Ne calcule PAS pas-à-pas les regroupements de termes triviaux ($-4\\sin\\alpha + 8\\sin\\alpha = 4\\sin\\alpha$, etc.). Saute directement au résultat.`,
    `❌ Ne ré-écris PAS la formule du discriminant ou l'identité d'Euler à chaque étape — UNE fois suffit.`,
    `✅ Concentre-toi sur les **passages réellement difficiles** : pourquoi on factorise par $e^{-2i\\alpha}$ ? Comment on "voit" l'identité remarquable ? Pourquoi la racine carrée a 2 valeurs ?`,
    ``,
    `=== INSTRUCTIONS ===`,
    `1. Commence par une "**Vue d'ensemble**" courte (3-5 lignes max) : que cherche-t-on, quelle stratégie globale.`,
    `2. Pour chaque étape :`,
    `   - Une phrase qui dit *quel est le passage qu'on traite*.`,
    `   - Une justification COURTE et CIBLÉE de la transformation (1-3 phrases max).`,
    `   - Si une règle clé est utilisée pour la première fois, rappel dans un blockquote \`> **Rappel :** ...\` (UNE seule fois, ne ré-écris pas le rappel pour les étapes suivantes).`,
    `3. Si tu vois une ERREUR : ⚠️ + correction proposée.`,
    `4. Si une étape est purement calculatoire et évidente : groupe-la avec la suivante. Pas besoin d'une section dédiée pour "$+4\\sin\\alpha - 8\\sin\\alpha = -4\\sin\\alpha$".`,
    `5. Termine par "**💡 À retenir**" : 2-3 puces synthétiques.`,
    ``,
    `=== INTERDICTIONS STRICTES ===`,
    `❌ "On utilise la propriété des logarithmes" → nomme ET énonce.`,
    `❌ Refaire la correction différemment de ce que dit la copie (sauf si elle est fausse, auquel cas tu le signales).`,
    `❌ Re-rappeler la même règle 2 fois dans la même réponse.`,
    `❌ Justifier des transformations triviales que tout bachelier maîtrise.`,
    ``,
    `=== MISE EN FORME (RÈGLES ABSOLUES) ===`,
    `- LaTeX inline : \`$...$\` UNIQUEMENT.`,
    `- LaTeX bloc : \`$$...$$\` UNIQUEMENT, avec une LIGNE VIDE avant ET après.`,
    `- JAMAIS \`\\[...\\]\`, \`\\(...\\)\`, ni \`[ ... ]\` autour de la math.`,
    `- Toute commande LaTeX DOIT être dans \`$...$\` ou \`$$...$$\`.`,
    `- Environnements (aligned, cases, matrix) → enveloppe dans \`$$...$$\`.`,
    `- VÉRIFIE que chaque \`{\` a son \`}\` (très important pour \`\\boxed{...}\`).`,
    `- Markdown : chaque titre \`###\`, séparateur \`---\`, et \`$$\` sur SA PROPRE LIGNE, jamais collé à du texte.`,
    `- JAMAIS de \`$\` à l'intérieur d'un autre \`$\` ou \`$$\` (pas de "math dans la math").`,
    ``,
    `=== EXEMPLE DE STRUCTURE ATTENDUE ===`,
    `\`\`\``,
    `## Vue d'ensemble`,
    ``,
    `L'exercice consiste à calculer une intégrale.`,
    ``,
    `## Étape 1 — Méthode`,
    ``,
    `On utilise la formule du discriminant.`,
    ``,
    `> **Rappel** : pour $az^2 + bz + c = 0$, $\\Delta = b^2 - 4ac$.`,
    ``,
    `## Étape 2 — Calcul`,
    ``,
    `Le discriminant vaut`,
    ``,
    `$$`,
    `\\Delta = b^2 - 4ac = (2\\sin\\alpha)^2 - 4 \\cdot 1 \\cdot (-2\\sin\\alpha)`,
    `$$`,
    ``,
    `Donc...`,
    `\`\`\``,
    ``,
    `Sois bienveillant, concis, et précis. **Respect ABSOLU des sauts de ligne** : un \`$$\` doit toujours avoir une ligne vide avant et après.`,
  ]
    .filter(Boolean)
    .join("\n");
}

export function buildExplainUserPrompt(
  exercise: string,
  correction: string,
  focusQuestion?: string,
): string {
  const trimmedFocus = focusQuestion?.trim();
  const focusBlock = trimmedFocus
    ? `\n\n⚠️ FOCUS — L'élève veut comprendre UNIQUEMENT cette partie :
"""
${trimmedFocus}
"""

N'explique QUE la portion de la correction qui concerne cette partie. Ignore le reste.`
    : "";

  return `ÉNONCÉ DE L'EXERCICE :
"""
${exercise}
"""

CORRECTION (DÉJÀ RÉDIGÉE) DONT L'ÉLÈVE A BESOIN D'EXPLICATIONS :
"""
${correction}
"""${focusBlock}

Explique cette correction en détail, en suivant fidèlement son raisonnement. Pour chaque étape :
- Cite (brièvement, en italique) ce que dit la correction.
- Justifie la transformation (quelle règle ? quel calcul ?).
- Si un saut logique existe, comble-le.

Termine par "## 💡 À retenir" avec les 2-3 points-clés à mémoriser.`;
}

// === Messages envoyés à l'IA pour une correction (chemin IA, hors explication) ===

export type CorrectionMessagesInput = {
  subject: Subject;
  chapter?: Chapter;
  ragContext?: string;
  lowConfidence?: boolean;
  /** Seule référence au bac autorisée (corrigé vérifié de cet exercice), sinon null. */
  examRef: string | null;
  exercise: string;
  level: HintLevel;
  previousHints: string[];
  focus?: string;
  treatAll?: boolean;
  /** Titres exacts des questions de l'énoncé (vide avec un focus). */
  questionTitles: string[];
  /** Questions déjà tombées et définitions du bac (rag-service /catalog/questions). */
  bac?: BacQuestions | null;
};

/**
 * Les deux messages (système, élève) de la correction, exactement comme la
 * route /api/hint les envoie (scripts/hint-prompt.ts s'en sert hors ligne).
 * Une question d'annale n'est jamais citée : la règle d'honnêteté n'autorise
 * que `examRef` (le sujet reconnu en entier), pas les autres annales.
 */
export function buildCorrectionMessages(i: CorrectionMessagesInput): { system: string; user: string } {
  const bac = i.bac ?? null;
  return {
    system: buildSystemPrompt(i.subject, i.chapter, i.ragContext, i.lowConfidence, bac, false) + honestyRule(i.examRef),
    user: buildUserPrompt(
      describeFigures(i.exercise),
      i.level,
      i.previousHints,
      i.focus,
      i.treatAll ?? false,
      i.questionTitles,
      matchedBacQuestions(bac).map((q) => q.label),
    ),
  };
}
