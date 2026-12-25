import { NextRequest, NextResponse } from "next/server";

import { chat, DEFAULT_MODEL } from "@/lib/groq";
import { getCachedHint, hintCacheKey, putCachedHint } from "@/lib/hint-cache";
import {
  buildCorrectionMessages,
  buildExplainSystemPrompt,
  buildExplainUserPrompt,
  describeFigures,
  honestyRule,
  type HintLevel,
} from "@/lib/prompts";
import {
  AuthApiError,
  dmCreditsConsume,
  dmCreditsMe,
  dmCreditsRefund,
  me,
} from "@/lib/auth-api";
import { checkExercisePass, exercisePassAvailable, makeExercisePass } from "@/lib/exercise-pass";
import { exerciseCharge } from "@/lib/exercise-price";
import { exerciseIdentities, paidScope } from "@/lib/paid-key";
import { alreadyPaid, markPaid } from "@/lib/paid-ledger";
import { CostBudget, estimateTokens } from "@/lib/cost-budget";
import { copieAllowed, getChapter, getSubject } from "@/lib/subjects";
import { retablirCongruences } from "@/lib/congruences";
import { analyserToutesSeries } from "@/lib/meme-sujet";
import { autoSubjectFor, pcSubjectFor } from "@/lib/pc-matiere";
import { ajouterRappels } from "@/lib/rappels";
import { getJwt, getSession } from "@/lib/session";
import { getLocaleServer } from "@/lib/i18n";
import { analyzeExercise, fichesEtiquetees, matchQuestions, signalerManquesCours, type AnalyzeResult, type BacQuestions } from "@/lib/catalog";
import { pdfRefs } from "@/lib/annales-sujets";
import { badgeLine, exerciseBadgeLine, insertBadges, tombeeOf } from "@/lib/bac-badges";
import { newtonValidateExercise } from "@/lib/newton";
import {
  buildRepairPrompt,
  ensureValidMath,
  parseRepairResponse,
  type RepairFn,
} from "@/lib/math-validate";
import { refusesFigure, replaceFigureBlocks } from "@/lib/figure";
import {
  answerSections,
  coverage,
  extractCorrection,
  focusCorrection,
  photoPart,
  splitExercises,
  questionTitle,
  reorderAnswer,
  replaceSections,
  statementQuestions,
} from "@/lib/sub-questions";
import { aiError } from "@/lib/ai-error";
import { newFlight, type Flight } from "@/lib/single-flight";
import { logMatchEvent, resolveExercise, reuseMode } from "@/lib/exercise-match";
import type { Usage } from "@/lib/groq";
import { extraireManques, type ManqueCours } from "@/lib/manques-cours";
import { consigneNotions, lireNotions, sortieMaxNotions } from "@/lib/notions-questions";

function addUsage(a: Usage, b: Usage): Usage {
  return {
    prompt: a.prompt + b.prompt,
    completion: a.completion + b.completion,
    total: a.total + b.total,
    model: a.model,
  };
}

export const runtime = "nodejs";

type Body = {
  exercise: string;
  /** "auto" : la matière est détectée d'après l'exercice (maths, physique, chimie). */
  subjectId: string;
  /** Matière choisie à la main par l'élève (« Ce n'est pas la bonne matière ? ») : respectée telle quelle. */
  subjectLocked?: boolean;
  chapterId?: string;
  /** 1-3 : indices (idée, étape, calcul amorcé) ; 4 : corrigé vérifié (jamais généré par l'IA). */
  level: HintLevel | 4;
  previousHints?: string[];
  focusQuestion?: string;
  treatAll?: boolean;
  correction?: string;
  /** Demande faite par « Corriger toutes les questions » : prix fixe de l'exercice. */
  wholeExercise?: boolean;
  /** Passe rendu par la première demande payée du même exercice. */
  exercisePass?: string;
};

export async function POST(req: NextRequest) {
  const flight = newFlight();
  try {
    return await answer(req, flight);
  } finally {
    // Réponse prête, refus ou erreur : ceux qui attendaient la même correction repartent.
    flight.release();
  }
}

async function answer(req: NextRequest, flight: Flight): Promise<NextResponse> {
  // ─── 1. Auth obligatoire ───────────────────────────────────────────────
  const session = await getSession();
  if (!session) {
    return NextResponse.json(
      { error: "Connecte-toi pour utiliser BacUp." },
      { status: 401 },
    );
  }

  // ─── 2. Parse body ─────────────────────────────────────────────────────
  let body: Body;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "JSON invalide" }, { status: 400 });
  }

  const {
    exercise: sentExercise,
    subjectId,
    subjectLocked = false,
    chapterId,
    level,
    previousHints = [],
    focusQuestion,
    treatAll = false,
    correction,
    wholeExercise = false,
    exercisePass,
  } = body;

  // « A = 24[35] » (≡ mal lu sur la photo) redevient « A ≡ 24[35] ». Le texte
  // envoyé (sentExercise) reste la référence du passe et du registre « déjà payé ».
  const exercise = typeof sentExercise === "string" ? retablirCongruences(sentExercise) : "";

  if (exercise.trim().length < 3) {
    return NextResponse.json(
      { error: "Merci de saisir un énoncé d'exercice." },
      { status: 400 },
    );
  }
  if (![1, 2, 3, 4].includes(level)) {
    return NextResponse.json({ error: "Niveau d'indice invalide." }, { status: 400 });
  }

  // Plusieurs exercices dans le même texte (photo de deux exercices) : les
  // questions du 2e se confondraient avec celles du 1er et tout serait corrigé
  // au prix d'un seul exercice. L'élève choisit l'exercice à corriger ; refusé
  // ici avant tout débit (anciennes versions de l'appli).
  const severalExercises = splitExercises(exercise);
  if (severalExercises.length >= 2) {
    const n = severalExercises.length;
    const arEarly = req.headers.get("x-locale")
      ? req.headers.get("x-locale") === "ar"
      : (await getLocaleServer()) === "ar";
    return NextResponse.json(
      {
        error: arEarly
          ? `هذا النص يحتوي على ${n} تمارين. احتفظ بتمرين واحد فقط في النص ثم أعد المحاولة: كل تمرين يُصحَّح وحده.`
          : `Ce texte contient ${n} exercices. Garde un seul exercice dans le texte, puis relance : chaque exercice se corrige à part.`,
        code: "several_exercises",
        exercises: severalExercises.map((e) => e.title),
      },
      { status: 422 },
    );
  }

  // « auto » : une seule entrée « Corriger mon exercice », la matière est
  // décidée plus bas d'après l'exercice. Les maths servent de point de départ.
  const autoSubject = subjectId === "auto";
  const requested = autoSubject ? getSubject("math") : getSubject(subjectId);
  if (!requested) {
    return NextResponse.json({ error: "Matière inconnue." }, { status: 400 });
  }

  if (!process.env.GROQ_API_KEY) {
    return NextResponse.json(
      { error: "GROQ_API_KEY manquante (config serveur)." },
      { status: 500 },
    );
  }

  // ─── 2b. Ce que l'on sait VRAIMENT de cet exercice (gratuit, sans IA) ─
  // Règle : toujours aider, ne jamais mentir.
  //   - sujet du bac reconnu + correction validée → on s'appuie dessus (et la
  //     solution complète EST la correction validée : pas d'IA, pas de débit) ;
  //   - chapitre publié → aide IA signalée comme telle + vraies années ;
  //   - sinon → aide IA « non vérifiée », sans aucune référence au bac.
  const jwt = await getJwt();
  let filiere: string | null = null;
  try {
    filiere = jwt ? ((await me(jwt)).user.bac_filiere ?? null) : null;
  } catch (e) {
    console.error("[hint] me() pour la série", e);
  }
  let analysis: AnalyzeResult | null = null;
  try {
    // Dans la série de l'élève, puis dans l'autre (sujet du bac C envoyé par un
    // élève de D) ; `filiere` devient alors la série du sujet reconnu.
    const found = await analyserToutesSeries(filiere, exercise, (serie) =>
      analyzeExercise(serie, `${exercise}\n${correction ?? ""}`.slice(0, 20000), exercise.slice(0, 20000)),
    );
    if (found.serie !== filiere) console.info(`[hint] sujet reconnu dans la série ${found.serie}`);
    analysis = found.analyse;
    filiere = found.serie;
  } catch (e) {
    console.error("[hint] analyse indisponible — réponse IA non vérifiée", e);
  }
  const publishedChapter =
    analysis && (analysis.status === "matched" || analysis.status === "detected") ? analysis : null;
  // Physique ou chimie : décidé par l'exercice (chapitre reconnu, sinon son
  // texte), pas seulement par l'onglet choisi. Un exercice de chimie envoyé
  // sous « Physique » est corrigé par le professeur de chimie, et la page
  // change d'onglet (subject_id dans la réponse).
  // Sans matière choisie : maths, physique ou chimie d'après l'exercice
  // (annales reconnues, sinon texte). Matière forcée par l'élève : respectée.
  // SVT : la SVT non vérifiée n'est jamais « reconnue » (rag-service répond
  // unknown avec matiere_id « svt ») ; c'est seulement un indice de matière.
  const subjectChoice = autoSubject
    ? autoSubjectFor(exercise, publishedChapter ?? (analysis?.matiere_id === "svt" ? { matiere_id: "svt" } : null))
    : subjectLocked
      ? requested.id
      : pcSubjectFor(requested.id, exercise, publishedChapter);
  const subject = getSubject(subjectChoice) ?? requested;
  const subjectSwitched = !autoSubject && subject.id !== requested.id;
  const chapter =
    chapterId && !autoSubject && !subjectSwitched ? getChapter(subject.id, chapterId) : undefined;
  if (autoSubject) console.info(`[hint] matière détectée : ${subject.id}`);
  if (subjectSwitched) console.info(`[hint] matière corrigée : ${requested.id} → ${subject.id}`);
  const knownExercise = analysis?.status === "matched" ? analysis.exercise ?? null : null;
  const verifiedCorrection = knownExercise?.correction ?? null;
  // Correction rédigée sans corrigé officiel : utilisable, mais jamais « Vérifié ».
  const unofficialCorrection = !!verifiedCorrection && knownExercise?.correction_officielle === false;
  const examRef = knownExercise
    ? `Bac ${knownExercise.annee} – session ${/compl/i.test(knownExercise.session) ? "complémentaire" : "normale"} – série ${filiere} – exercice ${knownExercise.exercice_numero}`
    : null;
  const source: "verified" | "ai_verified_chapter" | "ai" = verifiedCorrection
    ? "verified"
    : publishedChapter
      ? "ai_verified_chapter"
      : "ai";
  // « Ma copie » (jugement de la correction de l'élève) : maths uniquement.
  // En physique-chimie, l'IA corrige l'exercice, elle ne juge pas la copie.
  const isExplain = copieAllowed(subject.id) && !!correction?.trim() && correction.trim().length >= 3;

  // Photo d'une partie seulement de l'exercice reconnu (une question, par
  // exemple) : on ne corrige que ce qui est sur la photo, jamais tout l'exercice.
  const part =
    knownExercise && !isExplain && !focusQuestion?.trim()
      ? photoPart(exercise, knownExercise.enonce ?? "", verifiedCorrection)
      : ({ kind: "whole" } as const);
  const focus =
    focusQuestion?.trim() ||
    (part.kind === "questions"
      ? part.labels.join(", ")
      : part.kind === "unknown"
        ? "seulement la ou les questions qui figurent dans l'énoncé envoyé (l'élève n'a envoyé qu'une partie de l'exercice)"
        : undefined);

  // Bandeau de vérité dans la langue de l'élève (la référence envoyée à l'IA
  // reste en français : `examRef`).
  // Mobile : en-tête X-Locale ; web : cookie NEXT_LOCALE.
  const headerLocale = req.headers.get("x-locale");
  const ar = headerLocale ? headerLocale === "ar" : (await getLocaleServer()) === "ar";
  const examRefShown =
    knownExercise && ar
      ? `باك ${knownExercise.annee} – ${/compl/i.test(knownExercise.session) ? "الدورة التكميلية" : "الدورة العادية"} – شعبة ${filiere} – التمرين ${knownExercise.exercice_numero}`
      : examRef;
  const banner = (() => {
    if (source === "verified" && unofficialCorrection) {
      return ar
        ? `> ⚠️ **غير مُراجَع — ${examRefShown}.** تصحيح كتبه الذكاء الاصطناعي، ولم تتم مقارنته بتصحيح رسمي.\n\n`
        : `> ⚠️ **non vérifié — ${examRef}.** Correction rédigée par l'IA, pas comparée à un corrigé officiel.\n\n`;
    }
    if (source === "verified") {
      return ar
        ? `> ✅ **مُراجَع — ${examRefShown}.** تعتمد هذه المساعدة على التصحيح المُراجَع.\n\n`
        : `> ✅ **Vérifié — ${examRef}.** Cette aide s'appuie sur le corrigé vérifié de cet exercice.\n\n`;
    }
    // Une seule ligne courte : la correction commence tout de suite après.
    return ar
      ? "> ⚠️ **غير مُراجَع** — تصحيح كتبه الذكاء الاصطناعي.\n\n"
      : "> ⚠️ **non vérifié** — correction rédigée par l'IA.\n\n";
  })();
  // Renvoi discret vers les annales, en bas, seulement s'il y a une correspondance
  // et qu'aucune question n'a son badge « tombée au bac » (voir withBadges).
  const chapterFooter =
    publishedChapter && (publishedChapter.notions ?? []).some((n) => n.years.length > 0)
      ? ar
        ? "\n\n---\n*سبق أن جاء هذا الفصل في الباكالوريا : انظر «حولياتي».*"
        : "\n\n---\n*Ce chapitre est déjà tombé au bac : voir « Mes annales ».*"
      : "";

  // Questions de l'énoncé déjà tombées au bac (rag-service /catalog/questions) :
  // lancé tout de suite, pour le badge sous chaque question (aussi quand la
  // correction est resservie du cache) et pour les réponses des corrigés du
  // prompt. Seulement sans corrigé de l'exercice entier. SVT : sujets vérifiés
  // contre leur PDF, badge seulement (aucune réponse de corrigé). Tolérant aux
  // erreurs (null).
  const bacMatiere = subject.id === "math" ? "math" : subject.id === "svt" ? "svt" : "pc";
  const bacQuestionsP: Promise<BacQuestions | null> =
    !isExplain && !verifiedCorrection && filiere
      ? matchQuestions(filiere, exercise.slice(0, 20000), bacMatiere)
      : Promise.resolve(null);

  /**
   * Badge « tombée au bac » sous chaque question reconnue, avec le lien vers le
   * sujet en PDF ; exercice reconnu en entier : une ligne pour l'exercice. Sinon,
   * le bandeau du chapitre. Ajouté au moment de servir (jamais mis en cache). La
   * ligne ne parle pas du corrigé : elle ne peut pas le dire officiel.
   */
  const withBadges = async (text: string): Promise<string> => {
    if (isExplain) return text + chapterFooter;
    try {
      const bac = await bacQuestionsP;
      // Le sujet de la matière des questions reconnues (la SVT a ses propres PDF).
      const pdfMatiere = bacMatiere === "svt" ? "svt" : (analysis?.matiere_id ?? subject.id);
      const sujet = async (serie: string, annee: number, session: string) =>
        (await pdfRefs(pdfMatiere, serie, annee, session)).sujets_pdf[0] ?? null;
      const badges: { key: string; line: string }[] = [];
      for (const q of bac?.questions ?? []) {
        const t = tombeeOf(q);
        if (!t?.annee) continue;
        badges.push({ key: q.key ?? "", line: badgeLine(t, await sujet(t.serie, t.annee, t.session), ar) });
      }
      if (badges.length) return insertBadges(text, badges);
      if (knownExercise?.annee && filiere) {
        const pdf = await sujet(filiere, knownExercise.annee, knownExercise.session);
        return `${text.replace(/\s+$/, "")}\n\n${exerciseBadgeLine(knownExercise, filiere.toUpperCase(), pdf, ar)}`;
      }
    } catch (e) {
      console.error("[hint] badge « tombée au bac » indisponible", e instanceof Error ? e.message : e);
    }
    return text + chapterFooter;
  };

  // Lignes « Ça vient de la 5e/6e » : repères de l'IA + repérage sans IA,
  // ajoutés au moment de servir (IA, cache ou corrigé vérifié), maths seulement.
  const avecRappels = (texte: string) =>
    subject.id === "math" && !isExplain ? ajouterRappels(texte) : texte;

  const emptyRag = {
    low_confidence: false,
    sources_used: [] as string[],
    citations: { total: 0, unique: 0, valid: 0, invalid: 0, accuracy: 1 },
  };

  // Niveau 4 = corrigé : uniquement le corrigé VÉRIFIÉ (relu sur le PDF officiel),
  // jamais une solution générée par l'IA. Sans corrigé vérifié, on le dit
  // clairement à l'élève : pas d'appel IA, pas de débit.
  if (level === 4) {
    // Corrigé entier servi tel quel seulement pour l'exercice entier ; pour une
    // sous-question, l'IA rédige la partie demandée en s'appuyant dessus.
    const servedCorrection = isExplain || !verifiedCorrection
      ? null
      : !focus
        ? verifiedCorrection
        : part.kind === "questions"
          ? extractCorrection(verifiedCorrection, part.keys)
          : // « Corriger toutes les questions » demande une question à la fois :
            // sa réponse est prise dans le corrigé, l'IA ne la réécrit pas.
            focusCorrection(verifiedCorrection, exercise, focusQuestion);
    if (servedCorrection) {
      return NextResponse.json({
        hint: banner + (await withBadges(avecRappels((await ensureValidMath(servedCorrection)).text))),
        level,
        usage: { prompt: 0, completion: 0, total: 0, model: "verified" },
        truncated: false,
        mode: "correct",
        debited_units: 0,
        debit_status: "skipped",
        free_hint_used: false,
        debited_credits: 0,
        similar_exam: examRef,
        source,
        chapitre: publishedChapter?.chapitre ?? null,
        subject_id: subject.id,
        subject_switched: subjectSwitched,
        subject_auto: autoSubject,
        rag: emptyRag,
      });
    }
    // Pas de corrigé vérifié : l'IA rédige la correction complète (bandeau
    // « non vérifié » inchangé, débit à l'usage comme avant).
  }

  // ─── 2c. Débit AVANT de répondre ──────────────────────────────────────
  // Atomique côté auth-api ; rendu automatiquement si l'IA échoue.
  // - Une question seule : 1 crédit.
  // - Exercice entier (« Corriger toutes les questions ») : prix fixe payé
  //   une fois (EXERCISE_PRICE_CREDITS), ou moins si toutes les corrections
  //   existent déjà (EXERCISE_REUSED_PRICE_CREDITS) ; si une question doit
  //   ensuite être rédigée par l'IA, l'élève complète jusqu'au prix normal.
  //   Un passe signé porte ce qui a déjà été payé.
  // - Registre « déjà payé » : un élève qui renvoie un exercice (ou une
  //   question) qu'il a déjà payé ne repaie pas, même sur un autre appareil ou
  //   avec une autre photo du même énoncé.
  const fixedPrice = wholeExercise && !isExplain && exercisePassAvailable();
  const passPaid = fixedPrice ? checkExercisePass(exercisePass, session.user_id, sentExercise) : 0;
  let creditTx: number | null = null;
  let creditsLeft = 0;
  let debited = 0;
  let paidTotal = 0;
  let newPass: string | null = null;
  const paidLevel = level;
  const chargeScope = fixedPrice ? "all" : paidScope(focus);
  let canonForPaid: string | null = null;
  const paidIds = () =>
    exerciseIdentities({ annaleId: knownExercise?.id ?? null, canonIds: [same?.id, canonForPaid], exercise: sentExercise });
  let paidBefore = false;
  /** `reused` : la réponse est resservie sans appel à l'IA. */
  const takeCredit = async (reused: boolean): Promise<NextResponse | null> => {
    let prior = passPaid;
    if (!isExplain) {
      const ledger = await alreadyPaid(session.user_id, paidIds(), paidLevel, chargeScope);
      prior = Math.max(prior, ledger);
    }
    const { charge, total } = fixedPrice
      ? exerciseCharge(prior, reused)
      : { charge: prior > 0 ? 0 : 1, total: 1 };
    paidTotal = total;
    // Trace sans donnée élève, pour vérifier les débits dans les journaux.
    console.info(
      `[hint] crédits : ${charge} débité(s), déjà payé ${prior}, ${fixedPrice ? "exercice entier" : "question"}, ${reused ? "réponse resservie" : "IA"}`,
    );
    if (charge === 0) {
      // Déjà payé (passe ou registre) : rien à débiter, solde inchangé.
      paidBefore = true;
      try {
        creditsLeft = (await dmCreditsMe(session.user_id)).credits;
      } catch {
        creditsLeft = 0;
      }
      if (fixedPrice && passPaid < total) newPass = makeExercisePass(session.user_id, sentExercise, total);
      return null;
    }
    try {
      const c = await dmCreditsConsume({
        user_id: session.user_id,
        amount: charge,
        external_ref: `hint-l${level}${fixedPrice ? "-ex" : ""}-${Date.now()}`,
        note: `${isExplain ? "explain" : "hint"} L${level} (${subject.id})${
          fixedPrice ? ` exercice entier ${charge} crédit(s)${reused ? " réutilisé" : ""}${prior ? ` (complément, déjà ${prior})` : ""}` : ""
        }`,
      });
      if (!c.consumed) {
        return NextResponse.json(
          {
            error: ar ? "لم يبق لديك رصيد. اشحن للمتابعة." : "Plus de crédits. Recharge pour continuer.",
            code: "no_credits",
            blocked: true,
            credits: c.credits,
          },
          { status: 402 },
        );
      }
      creditTx = c.transaction_id;
      creditsLeft = c.credits;
      debited = charge;
      if (fixedPrice) newPass = makeExercisePass(session.user_id, sentExercise, total);
      return null;
    } catch (e) {
      if (e instanceof AuthApiError && e.status === 404) {
        return NextResponse.json({ error: "Compte introuvable. Reconnecte-toi." }, { status: 401 });
      }
      console.error("[hint] dmCreditsConsume error", e);
      return NextResponse.json(
        { error: "Service temporairement indisponible. Réessaie dans quelques instants." },
        { status: 503 },
      );
    }
  };

  // Après une réponse payée : noter ce que cet élève a payé pour cette demande.
  const rememberPaid = async () => {
    if (debited > 0 && !isExplain) await markPaid(session.user_id, paidIds(), paidLevel, chargeScope, paidTotal);
  };

  // Passe à rendre : le nouveau, ou celui présenté s'il est encore valable.
  const exercisePassOut = () => newPass ?? (passPaid > 0 ? exercisePass ?? null : null);

  // ─── 2d. Correction déjà rédigée pour le même exercice ───────────────
  // Même demande déjà traitée (même texte, même sujet d'annale, ou même
  // exercice reconnu strictement sur une autre photo) : on ressert la
  // correction au lieu de redemander l'IA. Pour un autre élève, rien ne
  // change : c'est une correction, payée comme les autres (seul le corrigé
  // vérifié d'un sujet du bac, plus haut, reste gratuit). L'élève qui l'a déjà
  // payée ne repaie pas (registre « déjà payé » plus haut). Le bandeau de vérité
  // est recalculé à chaque fois (il n'est pas dans le cache).
  const keyBase = {
    exerciseId: knownExercise?.id ?? null,
    exercise,
    subjectId: subject.id,
    chapterId: chapter?.id,
    level,
    mode: (isExplain ? "explain" : "correct") as "explain" | "correct",
    focusQuestion: focus,
    treatAll,
    previousHints,
    correction: isExplain ? correction : undefined,
    // Une explication bâtie sur la copie d'un élève n'est resservie qu'à lui.
    userScope: isExplain ? String(session.user_id) : undefined,
    source,
    hasVerifiedCorrection: !!verifiedCorrection && !unofficialCorrection,
    verifiedCorrection,
    model: DEFAULT_MODEL,
  };
  const cacheKey = hintCacheKey(keyBase);
  // « Même exercice » : seulement l'énoncé (jamais une copie d'élève), hors
  // mode explication et hors sujet d'annale (déjà partagé par son id).
  const reuse = !isExplain && !knownExercise ? reuseMode() : "off";
  const same = reuse !== "off" ? await resolveExercise(exercise, false) : null;
  const sameKey = same?.id ? hintCacheKey({ ...keyBase, canonId: same.id }) : null;
  /** La correction déjà rédigée ; `first` : seule la première lecture est notée en observation. */
  const lookup = async (first: boolean) => {
    let hit = await getCachedHint(cacheKey);
    let viaSame = false;
    if (!hit && sameKey && same?.id) {
      if (reuse === "on") {
        hit = await getCachedHint(sameKey);
        viaSame = !!hit;
      } else if (first && (await getCachedHint(sameKey, { peek: true }))) {
        // Période d'observation : on note ce qui aurait été réutilisé.
        await logMatchEvent("would_serve", same.id, `score=${same.score.toFixed(3)}`);
      }
    }
    // Ancienne réponse qui refusait une figure : on ne la ressert pas.
    if (hit && refusesFigure(hit.content)) return { cached: null, reused: false };
    return { cached: hit, reused: viaSame };
  };
  let { cached, reused } = await lookup(true);
  // Même correction en cours de rédaction pour un autre élève (exercice d'une
  // vidéo envoyé par beaucoup en même temps) : on l'attend au lieu de la payer
  // deux fois à l'IA. Au plus deux attentes, si la première échoue.
  for (let i = 0; !cached && i < 2; i++) {
    const other = flight.join([cacheKey, reuse === "on" ? sameKey : null]);
    if (other) {
      console.info("[hint] même correction en cours : attente");
      await other;
    }
    ({ cached, reused } = await lookup(false));
    if (!other) break;
  }
  if (cached) {
    const refused = await takeCredit(true);
    if (refused) return refused;
    if (reused && same?.id) await logMatchEvent("served", same.id, `score=${same.score.toFixed(3)}`);
    await rememberPaid();
    const total = cached.usage_total && cached.usage_total > 0 ? cached.usage_total : 1;
    return NextResponse.json({
      hint: banner + (await withBadges(avecRappels((await ensureValidMath(cached.content)).text))),
      level,
      usage: { prompt: 0, completion: total, total, model: cached.model || DEFAULT_MODEL },
      truncated: false,
      mode: isExplain ? "explain" : "correct",
      debited_units: 0,
      debit_status: "ok",
      free_hint_used: false,
      debited_credits: debited,
      already_paid: paidBefore,
      credits: creditsLeft,
      exercise_pass: exercisePassOut(),
      similar_exam: examRef,
      source,
      chapitre: publishedChapter?.chapitre ?? null,
      subject_id: subject.id,
      subject_switched: subjectSwitched,
      subject_auto: autoSubject,
      rag: emptyRag,
    });
  }

  // ─── 3. Nouvelle correction : débit puis appel IA ─────────────────────
  {
    const refused = await takeCredit(false);
    if (refused) return refused;
  }
  const refundCredit = async (why: string) => {
    if (creditTx == null) return;
    try {
      const r = await dmCreditsRefund({ user_id: session.user_id, transaction_id: creditTx, note: why });
      creditsLeft = r.credits;
      // Rendu : le passe n'est plus payé, on ne le donne pas.
      debited = 0;
      newPass = null;
    } catch (e) {
      console.error("[hint] dmCreditsRefund FAILED — user_id=%s tx=%s", session.user_id, creditTx, e);
    }
  };
  // Coût fournisseur plafonné (≥ 200 % de profit même dans le pire cas).
  const budget = new CostBudget();
  const promptTokens = (m: { content: string }[]) => estimateTokens(m.map((x) => x.content).join("\n")) + 50 * m.length;

  // ─── 4. Contexte : UNIQUEMENT du contenu vérifié ─────────────────────
  // Plus d'extraits de corrigés non vérifiés : ils pouvaient faire citer à
  // l'IA des sujets ou des années non contrôlés.
  // Les figures n'arrivent à l'IA que sous forme de description texte (describeFigures).
  const ragContext = verifiedCorrection
    ? [
        unofficialCorrection
          ? `=== CORRECTION NON OFFICIELLE (${examRef}) ===`
          : `=== CORRECTION VÉRIFIÉE (${examRef}) ===`,
        unofficialCorrection
          ? "Correction rédigée sans corrigé officiel de référence : ne la présente jamais comme officielle ni comme vérifiée."
          : "C'est la correction validée par un professeur pour CET exercice.",
        "Appuie-toi dessus et ne la contredis jamais.",
        part.kind !== "whole"
          ? "L'élève n'a envoyé qu'une partie de cet exercice : ne corrige que ce qui figure dans son énoncé, rien d'autre."
          : "",
        "",
        describeFigures(verifiedCorrection),
        "",
      ].join("\n")
    : "";
  const lowConfidence = false;
  // Seule référence au bac autorisée : le sujet reconnu avec sa correction.
  const allowedRef = source === "verified" ? examRef : null;

  // ─── 5. Appel Groq ────────────────────────────────────────────────────
  const trimmedCorrection = correction?.trim();
  const isExplainMode = isExplain;

  // ─── 4b. Newton — validation expression math (best-effort) ───────────
  // Pour les exercices de maths, on tente de simplifier une expression LaTeX
  // extraite de l'énoncé. Le résultat est concaténé au contexte RAG pour
  // ancrer les calculs de Groq. Entièrement non-bloquant.
  let ragContextFinal = ragContext;
  if (subject.id === "math" && !isExplainMode) {
    const newtonCheck = await newtonValidateExercise(exercise);
    if (newtonCheck.valid && newtonCheck.expression && newtonCheck.result) {
      ragContextFinal +=
        `\n\n[Calcul Newton vérifié] simplify(${newtonCheck.expression}) = ${newtonCheck.result}`;
    }
  }

  // Questions de l'énoncé (détectées sans IA) : chacune doit avoir sa
  // correction, sous son titre, dans l'ordre de l'énoncé.
  const questions = !isExplainMode && !focus ? statementQuestions(exercise) : [];

  // ─── 4c. Questions déjà tombées au bac et définitions du bac ─────────
  // Seulement sur le chemin IA sans corrigé de l'exercice (un exercice reconnu
  // en entier garde son corrigé, rien ne change). rag-service reconnaît
  // chaque question (texte et contexte de l'annale ; une donnée changée ne
  // retire que les questions qui en dépendent) et renvoie la réponse de son
  // corrigé, les définitions demandées et la forme du correcteur (methode).
  // Best-effort : en cas d'erreur, la correction se fait sans.
  const bacQuestions = await bacQuestionsP;
  if (bacQuestions) {
    const n = bacQuestions.questions.filter((q) => q.match).length;
    if (n || bacQuestions.definitions.length) {
      console.info(`[hint] annales : ${n} question(s) reconnue(s), ${bacQuestions.definitions.length} définition(s)`);
    }
  }
  // ─── 4d. Notion de chaque question, choisie par l'IA ─────────────────
  // Interrupteur des fiches allumé : rag-service envoie la liste fermée des
  // savoir-faire du chapitre et les questions découpées. Un petit appel choisit
  // la notion de chaque question dans cette liste ; ces notions remplacent les
  // mots-clés pour choisir les fiches. Réponse vide, hors liste ou en erreur :
  // les fiches des mots-clés restent.
  const fiches0 = bacQuestions?.fiches;
  if (bacQuestions && fiches0?.liste?.length && fiches0.questions?.length) {
    try {
      const qs = fiches0.questions;
      const c = consigneNotions(bacQuestions.chapitre, fiches0.liste, qs);
      const r = await chat(
        [
          { role: "system", content: c.system },
          { role: "user", content: c.user },
        ],
        { maxTokens: sortieMaxNotions(qs.length), reasoningEffort: "low", temperature: 0, timeoutMs: 8000 },
      );
      budget.add(DEFAULT_MODEL, r.usage.prompt, r.usage.completion);
      const notions = lireNotions(r.content, qs.length, fiches0.liste);
      const f = notions
        ? await fichesEtiquetees({ texte: exercise, matiere: bacMatiere, chapitre: bacQuestions.chapitre, notions })
        : null;
      if (f) bacQuestions.fiches = f;
      console.info(
        `[hint] notions des questions : ${f ? `${f.etiquetees ?? 0}/${qs.length} par l'IA` : "mots-clés"} (${r.usage.prompt}+${r.usage.completion} tokens)`,
      );
    } catch (e) {
      console.warn("[hint] notions des questions indisponibles : fiches des mots-clés", e instanceof Error ? e.message : e);
    }
  }
  let incomplete: { label: string }[] = [];
  /** Notions de l'exercice absentes ou trop peu traitées dans les fiches reçues (étape 5 : alertes admin). */
  const manquesCours: ManqueCours[] = [];

  let content: string;
  let usage: Usage;
  let finishReason: string | undefined;
  try {
    const messages = isExplainMode
      ? [
          {
            role: "system" as const,
            content: buildExplainSystemPrompt(subject, chapter, ragContextFinal, lowConfidence) + honestyRule(allowedRef),
          },
          {
            role: "user" as const,
            content: buildExplainUserPrompt(
              describeFigures(exercise),
              describeFigures(trimmedCorrection!),
              focus,
            ),
          },
        ]
      : (() => {
          const m = buildCorrectionMessages({
            subject,
            chapter,
            ragContext: ragContextFinal,
            lowConfidence,
            examRef: allowedRef,
            exercise,
            level: level === 4 ? 3 : level,
            previousHints,
            focus,
            treatAll,
            questionTitles: questions.map((q) => questionTitle(q.label)),
            bac: bacQuestions,
          });
          return [
            { role: "system" as const, content: m.system },
            { role: "user" as const, content: m.user },
          ];
        })();

    const firstMax = budget.maxOutputTokens(DEFAULT_MODEL, promptTokens(messages), 16384);
    if (firstMax < 800) {
      await refundCredit("Exercice trop long");
      return NextResponse.json(
        { error: ar ? "التمرين طويل جدا. أرسل سؤالا واحدا في كل مرة." : "Exercice trop long : envoie une question à la fois." },
        { status: 413 },
      );
    }
    const r = await chat(messages, { maxTokens: firstMax });
    budget.add(DEFAULT_MODEL, r.usage.prompt, r.usage.completion);
    content = r.content;
    usage = r.usage;
    finishReason = r.finishReason;

    // ─── 5b. Couverture : aucune question de l'énoncé ne doit être oubliée ──
    // Sans focus, chaque question de l'énoncé (sous-questions a), b)…
    // comprises) doit avoir sa section ; sinon (ou si la réponse a été coupée)
    // on demande les manquantes. Au plus 2 relances, dans le même budget.
    if (!isExplainMode && !focus) {
      for (let round = 0; round < 2; round++) {
        const missing = questions.length ? coverage(exercise, content).missing : [];
        const cut = finishReason === "length";
        if (!missing.length && !cut) break;
        const ask = cut
          ? "Ta réponse a été coupée. Continue EXACTEMENT là où tu t'es arrêté, sans rien répéter."
          : `Tu n'as pas traité : ${missing.map((m) => `« ${m.label} »`).join(", ")}. ` +
            `Traite-les maintenant, dans le même style et au même niveau d'aide, chacune sous son titre exact : ` +
            `${missing.map((m) => `\`${questionTitle(m.label)}\``).join(", ")}. ` +
            "Ne répète rien de ce qui précède.";
        const followUp = [
          ...messages,
          { role: "assistant" as const, content },
          { role: "user" as const, content: ask },
        ];
        const moreMax = budget.maxOutputTokens(DEFAULT_MODEL, promptTokens(followUp), 16384);
        if (moreMax < 400) {
          console.warn(`[hint] relance ${round + 1} sautée : budget atteint (${budget.spentMRU.toFixed(3)} MRU)`);
          break;
        }
        console.warn(`[hint] relance ${round + 1} : ${cut ? "réponse coupée" : `questions manquantes ${missing.map((m) => m.key).join(",")}`}`);
        const more = await chat(followUp, { maxTokens: moreMax });
        budget.add(DEFAULT_MODEL, more.usage.prompt, more.usage.completion);
        if (!more.content.trim()) break;
        content = `${content.trimEnd()}\n\n${more.content.trim()}`;
        usage = addUsage(usage, more.usage);
        finishReason = more.finishReason;
      }
    }

    // ─── 5b''. Manques de cours : lignes cachées [[manque-cours: …]] (seulement
    // avec les fiches des cours BacUp), retirées avant tout traitement.
    {
      const m = extraireManques(content);
      content = m.texte;
      manquesCours.push(...m.manques);
    }

    // ─── 5b'. Figures : une question « tracer / construire » refusée ou
    // renvoyée à l'élève est refaite une fois, avec les étapes et la figure.
    if (!isExplainMode) {
      const refused = answerSections(content).filter((s) => s.key && refusesFigure(s.text));
      const whole = !refused.length && refusesFigure(content);
      if (refused.length || whole) {
        const labelOf = new Map(statementQuestions(exercise).map((q) => [q.key, q.label]));
        const label = (k: string) => labelOf.get(k) ?? k;
        const titles = refused.map((s) => `\`${questionTitle(label(s.key!))}\``);
        const ask =
          (whole
            ? "Tu as refusé de traiter la figure demandée ou tu l'as laissée à l'élève. "
            : `Pour ${refused.map((s) => `la question « ${label(s.key!)} »`).join(", ")}, tu as refusé de traiter la figure ou tu l'as laissée à l'élève. `) +
          "Une question de figure se traite toujours : réécris " +
          (whole ? "ta réponse entière" : `uniquement ${refused.length > 1 ? "ces questions" : "cette question"}, chacune sous son titre exact (${titles.join(", ")})`) +
          ", avec l'échelle, le tableau de valeurs, les points remarquables, les asymptotes et tangentes (ou les étapes de construction), puis le bloc ```figure. Ne dis jamais que tu ne peux pas tracer.";
        const followUp = [
          ...messages,
          { role: "assistant" as const, content },
          { role: "user" as const, content: ask },
        ];
        const redoMax = budget.maxOutputTokens(DEFAULT_MODEL, promptTokens(followUp), 8192);
        if (redoMax >= 600) {
          console.warn(`[hint] figure refusée : ${whole ? "réponse entière" : refused.map((s) => s.key).join(",")}`);
          const redo = await chat(followUp, { maxTokens: redoMax });
          budget.add(DEFAULT_MODEL, redo.usage.prompt, redo.usage.completion);
          usage = addUsage(usage, redo.usage);
          if (redo.content.trim() && !refusesFigure(redo.content) && redo.finishReason !== "length") {
            content = whole ? redo.content.trim() : replaceSections(content, redo.content, refused.map((s) => s.key!));
          }
        }
      }
    }

    // Blocs ```figure → image dessinée par le site (/api/plot).
    {
      const fig = replaceFigureBlocks(content);
      if (fig.drawn || fig.dropped) console.warn(`[hint] figures : ${fig.drawn} dessinée(s), ${fig.dropped} illisible(s)`);
      content = fig.text;
    }

    // Les sections remises dans l'ordre de l'énoncé ; ce qui manque encore est
    // dit clairement à l'élève (et la réponse n'est pas mise en cache).
    if (questions.length) {
      const cov = coverage(exercise, content);
      if (!cov.ordered) content = reorderAnswer(exercise, content);
      incomplete = cov.missing;
      if (incomplete.length) {
        console.warn(`[hint] questions encore manquantes : ${cov.missing.map((m) => m.key).join(",")}`);
        const list = incomplete.map((m) => m.label).join(", ");
        content += ar
          ? `\n\n> ⚠️ **لم تُعالَج في هذا التصحيح :** ${list}`
          : `\n\n> ⚠️ **Non traitées dans cette correction :** ${list}`;
      }
    }

    // ─── 5c. Deuxième couche LaTeX : chaque formule doit compiler ─────────
    // Formules refusées par KaTeX → réparées par un petit appel IA (seulement
    // les formules fautives), sinon affichées en texte neutre (jamais en rouge).
    const repair: RepairFn = async (errs) => {
      const prompt = buildRepairPrompt(errs);
      const fixMax = budget.maxOutputTokens(DEFAULT_MODEL, estimateTokens(prompt) + 50, 4096);
      // Budget épuisé : les formules restantes sont affichées en texte neutre.
      if (fixMax < 256) throw new Error("budget de coût atteint");
      const fix = await chat([{ role: "user", content: prompt }], { maxTokens: fixMax });
      budget.add(DEFAULT_MODEL, fix.usage.prompt, fix.usage.completion);
      usage = addUsage(usage!, fix.usage);
      return parseRepairResponse(fix.content, errs.length);
    };
    const check = await ensureValidMath(content, repair);
    if (check.initialErrors) {
      console.warn(
        `[hint] LaTeX : ${check.initialErrors} formule(s) invalide(s), ${check.repaired} réparée(s), ${check.neutralized} en texte brut`,
      );
    }
    content = check.text;
    // Repères [[rappel:NXX]] → ligne « Ça vient de la 6e : … → voir le rappel »
    // (liste fermée : un numéro inconnu est retiré), complétés par le repérage
    // sans IA. Avant la mise en cache ; refait sans effet au service du cache.
    {
      // Une relance (figure, LaTeX) peut en avoir réécrit : jamais affichées ni mises en cache.
      const m = extraireManques(content);
      content = m.texte;
      manquesCours.push(...m.manques);
    }
    if (manquesCours.length) {
      console.info(`[hint] manques de cours : ${manquesCours.map((x) => `${x.question || "?"} ${x.notion} (${x.statut})`).join(" ; ")}`);
    }
    // Alertes « cours à revoir » de l'admin : seulement quand les fiches étaient dans la consigne.
    if (bacQuestions?.fiches) {
      signalerManquesCours({
        matiere: bacMatiere,
        chapitre: bacQuestions.chapitre,
        exerciceId: knownExercise?.id ?? null,
        texte: exercise,
        manques: manquesCours,
        sansFiche: bacQuestions.fiches.sans_fiche ?? [],
      });
    }
    content = avecRappels(content);
  } catch (err) {
    console.error("Groq error", err);
    await refundCredit("Échec de l'IA");
    const { status, ...message } = aiError(err, ar);
    return NextResponse.json({ ...message, credits: creditsLeft }, { status });
  }

  // Réponse complète uniquement (une réponse tronquée ou incomplète serait
  // resservie telle quelle).
  if (finishReason !== "length" && content.trim() && !incomplete.length) {
    const value = { content, model: DEFAULT_MODEL, usage_total: usage?.total ?? 0 };
    await putCachedHint(cacheKey, value);
    // Aussi sous l'id « même exercice », pour les autres photos du même énoncé.
    if (reuse !== "off") {
      const canon = same?.id ? same : await resolveExercise(exercise, true);
      if (canon?.id) {
        canonForPaid = canon.id;
        await putCachedHint(hintCacheKey({ ...keyBase, canonId: canon.id }), value);
      }
    }
  }

  if (!content.trim()) {
    await refundCredit("Réponse vide");
    return NextResponse.json({ error: "Réponse vide de l'IA. Réessaie." }, { status: 502 });
  }
  console.info(`[hint] coût fournisseur ${budget.spentMRU.toFixed(4)} MRU (budget ${budget.limitMRU.toFixed(4)})`);
  await rememberPaid();

  return NextResponse.json({
    hint: banner + (await withBadges(content)),
    level,
    usage,
    truncated: finishReason === "length",
    mode: isExplainMode ? "explain" : "correct",
    debited_units: 0,
    debit_status: "ok",
    free_hint_used: false,
    // Crédits débités pour cette réponse (0 avec un passe, 1 ou le prix de
    // l'exercice entier), solde restant
    debited_credits: debited,
    already_paid: paidBefore,
    credits: creditsLeft,
    exercise_pass: exercisePassOut(),
    // Référence de bac : seulement un sujet reconnu dans les annales vérifiées
    similar_exam: examRef,
    // verified | ai_verified_chapter | ai — l'UI peut l'afficher
    source,
    chapitre: publishedChapter?.chapitre ?? null,
    // Matière réellement utilisée : l'onglet est corrigé si l'exercice est d'une autre matière.
    subject_id: subject.id,
    subject_switched: subjectSwitched,
    subject_auto: autoSubject,
    rag: emptyRag,
  });
}
