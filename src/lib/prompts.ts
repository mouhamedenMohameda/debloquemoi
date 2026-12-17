import type { Subject, Chapter } from "./subjects";
import { REGLE_RAPPELS } from "./rappels";

export type HintLevel = 1 | 2 | 3;
export type AppMode = "correct" | "explain";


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
): string {
  return [
    subject.pedagogy,
    chapter ? `Chapitre concerné : ${chapter.name}.` : "",
    `Tu réponds toujours en français.`,
    ``,
    ragBlock(ragContext, lowConfidence),
    `=== TYPE DE RÉPONSE ===`,
    `Le message de l'élève contient un bloc « TA TÂCHE » qui fixe les questions à traiter. Tu le respectes à la lettre, il prime sur toute autre consigne : tu rédiges la correction complète, juste et détaillée, sans rien inventer.`,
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
    `=== INTERDICTIONS STRICTES ===`,
    `Tu ne dois JAMAIS, sous aucun prétexte, écrire :`,
    `❌ "On utilise la propriété des logarithmes" → tu DOIS nommer la propriété ET l'énoncer en entier.`,
    `❌ "Par les règles de dérivation" → tu DOIS dire LAQUELLE (composée, produit, quotient...) et l'énoncer.`,
    `❌ "f(x) < x" (ou toute inégalité/égalité) sans démonstration → tu DOIS prouver, pas affirmer.`,
    `❌ "On en déduit que..." sans expliciter la déduction logique.`,
    `❌ Utiliser L'Hôpital, des limites de taux d'accroissement, ou des méthodes lourdes là où une dérivée de composée (chain rule) suffit.`,
    `❌ Écrire le tableau de variation avant d'avoir calculé : f'(x), son signe, et les limites aux bornes.`,
    ``,
    `=== RÈGLES PÉDAGOGIQUES ===`,
    `1. Tu n'utilises JAMAIS un théorème/formule/propriété sans le rappeler explicitement la première fois (énoncé complet, pas juste son nom).`,
    `2. Tu ne rappelles JAMAIS deux fois la même chose dans la même réponse. Réfère-toi-y simplement.`,
    `3. Dans une correction complète, tu démontres TOUT : "f(x) < x" se prouve en étudiant g(x) = f(x) - x. "f(x) ~ ln(2x) en +∞" se prouve par factorisation et passage à la limite.`,
    `4. Tu choisis la méthode la PLUS SIMPLE qui aboutit. Préférer la dérivée d'une composée à L'Hôpital. Préférer une factorisation à un développement de Taylor.`,
    ``,
    `Sois bienveillant, encourageant, mais ABSOLUMENT RIGOUREUX.`,
  ]
    .filter(Boolean)
    .join("\n");
}

// Correction en UNE étape : chaque demande renvoie la correction complète.
// (HintLevel est conservé pour la compatibilité des clients et de l'historique.)
const FULL_CORRECTION = `C'est la CORRECTION COMPLÈTE, rédigée comme une copie modèle du bac.
Pour chaque question à traiter :
1. Rappelle en une phrase la méthode et, la première fois, le théorème ou la formule utilisés (énoncé complet).
2. Fais TOUS les calculs, ligne par ligne, sans sauter d'étape ; chaque affirmation est justifiée.
3. Termine par le résultat de la question, mis en évidence en gras.
4. Ajoute une vérification courte quand elle est utile (valeur testée, cohérence du signe, cas particulier).
Les formules sont en LaTeX ($...$ et $$...$$). Pas d'introduction ni de conclusion générale.
Si l'énoncé est incomplet ou illisible pour une question, dis-le et n'invente aucune donnée.
Pour un QCM, donne la bonne réponse et justifie-la (et pourquoi les autres sont fausses si c'est rapide).
Si une question n'a pas de solution (hypothèse contradictoire), montre-le au lieu d'inventer un résultat.`;

function buildTaskBlock(_level: HintLevel, focus: string | undefined, questions?: string[]): string {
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

  return `=== TA TÂCHE (obligatoire, prioritaire sur tout le reste) ===
Type de réponse : CORRECTION COMPLÈTE, détaillée et structurée
Questions à traiter : ${scope}

Format de la réponse :
${format}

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

${buildTaskBlock(level, focus, questions)}${history}`;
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
