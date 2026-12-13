import { NextRequest, NextResponse } from "next/server";

import { unitsForUsage } from "@/lib/billing";
import { chat, DEFAULT_MODEL } from "@/lib/groq";
import { getCachedHint, hintCacheKey, putCachedHint } from "@/lib/hint-cache";
import {
  buildExplainSystemPrompt,
  buildExplainUserPrompt,
  buildSystemPrompt,
  buildUserPrompt,
  type HintLevel,
} from "@/lib/prompts";
import {
  AuthApiError,
  freeHintConsume,
  me,
  walletDebit,
  walletInfo,
} from "@/lib/auth-api";
import { MIN_HINT_BALANCE_MRU } from "@/lib/pricing";
import { getChapter, getSubject } from "@/lib/subjects";
import { getJwt, getSession } from "@/lib/session";
import { getLocaleServer } from "@/lib/i18n";
import { analyzeExercise, type AnalyzeResult } from "@/lib/catalog";
import { newtonValidateExercise } from "@/lib/newton";
import {
  buildRepairPrompt,
  ensureValidMath,
  parseRepairResponse,
  type RepairFn,
} from "@/lib/math-validate";
import { missingQuestions } from "@/lib/sub-questions";
import type { Usage } from "@/lib/groq";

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
  subjectId: string;
  chapterId?: string;
  /** 1-3 : indices (idée, étape, calcul amorcé) ; 4 : corrigé vérifié (jamais généré par l'IA). */
  level: HintLevel | 4;
  previousHints?: string[];
  focusQuestion?: string;
  treatAll?: boolean;
  correction?: string;
};

export async function POST(req: NextRequest) {
  // ─── 1. Auth obligatoire ───────────────────────────────────────────────
  const session = await getSession();
  if (!session) {
    return NextResponse.json(
      { error: "Connecte-toi pour utiliser Débloque-moi." },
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
    exercise,
    subjectId,
    chapterId,
    level,
    previousHints = [],
    focusQuestion,
    treatAll = false,
    correction,
  } = body;

  if (!exercise || exercise.trim().length < 3) {
    return NextResponse.json(
      { error: "Merci de saisir un énoncé d'exercice." },
      { status: 400 },
    );
  }
  if (![1, 2, 3, 4].includes(level)) {
    return NextResponse.json({ error: "Niveau d'indice invalide." }, { status: 400 });
  }

  const subject = getSubject(subjectId);
  if (!subject) {
    return NextResponse.json({ error: "Matière inconnue." }, { status: 400 });
  }
  const chapter = chapterId ? getChapter(subjectId, chapterId) : undefined;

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
  if (filiere) {
    try {
      analysis = await analyzeExercise(filiere, `${exercise}\n${correction ?? ""}`.slice(0, 20000));
    } catch (e) {
      console.error("[hint] analyse indisponible — réponse IA non vérifiée", e);
    }
  }
  const publishedChapter =
    analysis && (analysis.status === "matched" || analysis.status === "detected") ? analysis : null;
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
  const isExplain = !!correction?.trim() && correction.trim().length >= 3;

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
    const lines: string[] = [];
    if (examRef) {
      lines.push(
        ar
          ? `✅ **موضوع باكالوريا معروف — ${examRefShown}.** تصحيحه المُراجَع غير متوفر بعد.`
          : `✅ **Sujet du bac reconnu — ${examRef}.** Son corrigé vérifié n'est pas encore disponible.`,
      );
    }
    lines.push(
      ar
        ? "⚠️ **غير مُراجَع** — جواب مولَّد بالذكاء الاصطناعي ولم تتم مقارنته بالموضوع الرسمي."
        : "⚠️ **non vérifié** — réponse générée par l'IA, pas comparée au sujet officiel.",
    );
    if (publishedChapter) {
      const years = (publishedChapter.notions ?? [])
        .filter((n) => n.years.length > 0)
        .slice(0, 3)
        .map((n) => `${n.label} (${n.years.join(", ")})`);
      if (years.length) {
        lines.push(
          ar
            ? `في الباكالوريا (شعبة ${filiere})، جاءت هذه المفاهيم: ${years.join(" · ")}. تجدها في «حولياتي».`
            : `Au bac (série ${filiere}), ces notions sont tombées : ${years.join(" · ")}. Retrouve-les dans « Mes annales ».`,
        );
      }
    } else if (analysis?.status === "not_published" && analysis.chapitre) {
      lines.push(
        ar
          ? `الحوليات المُراجَعة لفصل «${analysis.chapitre}» غير متوفرة بعد للشعبة ${filiere}.`
          : `Les annales vérifiées du chapitre « ${analysis.chapitre} » ne sont pas encore disponibles pour la série ${filiere}.`,
      );
    } else if (!filiere) {
      lines.push(
        ar
          ? "اختر شعبتك في «حولياتي» لتجد مواضيع الباكالوريا المُراجَعة."
          : "Choisis ta série dans « Mes annales » pour retrouver les sujets du bac vérifiés.",
      );
    }
    return lines.map((l) => `> ${l}`).join("\n>\n") + "\n\n";
  })();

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
    if (!isExplain && verifiedCorrection && !focusQuestion?.trim()) {
      return NextResponse.json({
        hint: banner + (await ensureValidMath(verifiedCorrection)).text,
        level,
        usage: { prompt: 0, completion: 0, total: 0, model: "verified" },
        truncated: false,
        mode: "correct",
        debited_units: 0,
        debit_status: "skipped",
        free_hint_used: false,
        similar_exam: examRef,
        source,
        chapitre: publishedChapter?.chapitre ?? null,
        rag: emptyRag,
      });
    }
    // Pas de corrigé vérifié : l'IA rédige la correction complète (bandeau
    // « non vérifié » inchangé, débit à l'usage comme avant).
  }

  // ─── 2c. Cache : réponse IA déjà générée pour la même demande ─────────
  // On ne repaie jamais l'IA pour une réponse qu'on a déjà : servie gratuitement,
  // sans consommer d'indice gratuit. Le bandeau de vérité est recalculé à chaque
  // fois (il n'est pas dans le cache).
  const cacheKey = hintCacheKey({
    exerciseId: knownExercise?.id ?? null,
    exercise,
    subjectId: subject.id,
    chapterId: chapter?.id,
    level,
    mode: isExplain ? "explain" : "correct",
    focusQuestion,
    treatAll,
    previousHints,
    correction: isExplain ? correction : undefined,
    source,
    hasVerifiedCorrection: !!verifiedCorrection && !unofficialCorrection,
    model: DEFAULT_MODEL,
  });
  const cached = await getCachedHint(cacheKey);
  if (cached) {
    return NextResponse.json({
      hint: banner + (await ensureValidMath(cached.content)).text,
      level,
      usage: { prompt: 0, completion: 0, total: 0, model: "cache" },
      truncated: false,
      mode: isExplain ? "explain" : "correct",
      debited_units: 0,
      debit_status: "skipped",
      free_hint_used: false,
      cached: true,
      similar_exam: examRef,
      source,
      chapitre: publishedChapter?.chapitre ?? null,
      rag: emptyRag,
    });
  }

  // ─── 3. Free hint d'abord ; sinon vérification solde MRU ──────────────
  // Politique : à l'inscription, le user reçoit 10 hints gratuits valides 24h.
  // On les consomme en premier ; après expiration/épuisement, on bascule sur
  // le portefeuille MRU classique.
  let freeHintUsed = false;
  let freeHintsRemaining: number | undefined;
  try {
    const fh = await freeHintConsume(session.user_id);
    if (fh.consumed) {
      freeHintUsed = true;
    }
    freeHintsRemaining = fh.remaining;
  } catch (e) {
    // Hard error sur auth-api : on REFUSE plutôt que de tomber sur MRU.
    // Sinon, un user avec des free hints dispos serait débité de son MRU
    // chaque fois qu'auth-api flickerait, sans s'en rendre compte.
    if (e instanceof AuthApiError && e.status === 404) {
      return NextResponse.json(
        { error: "Compte introuvable. Reconnecte-toi." },
        { status: 401 },
      );
    }
    console.error("[hint] freeHintConsume hard error", e);
    return NextResponse.json(
      {
        error:
          "Service temporairement indisponible. Réessaie dans quelques instants.",
      },
      { status: 503 },
    );
  }

  if (!freeHintUsed) {
    try {
      const w = await walletInfo(session.user_id);
      if (w.blocked_reason) {
        return NextResponse.json(
          { error: w.blocked_reason, blocked: true, balance_mru: w.balance_mru },
          { status: 402 }, // Payment Required
        );
      }
      // Seuil minimum : on refuse upfront si le solde ne couvre pas un
      // hint typique. Évite le découvert systématique sur les Solutions
      // complètes qui coûtent souvent ~0.5 MRU.
      if (w.balance_mru < MIN_HINT_BALANCE_MRU) {
        return NextResponse.json(
          {
            error: `Il te faut au moins ${MIN_HINT_BALANCE_MRU} MRU pour demander un indice. Recharge ou utilise tes corrections gratuites.`,
            blocked: true,
            balance_mru: w.balance_mru,
          },
          { status: 402 },
        );
      }
    } catch (e) {
      if (e instanceof AuthApiError && e.status === 404) {
        return NextResponse.json(
          { error: "Compte introuvable. Reconnecte-toi." },
          { status: 401 },
        );
      }
      console.error("walletInfo error", e);
      return NextResponse.json(
        { error: "Erreur de vérification du portefeuille." },
        { status: 502 },
      );
    }
  }

  // ─── 4. Contexte : UNIQUEMENT du contenu vérifié ─────────────────────
  // Plus d'extraits de corrigés non vérifiés : ils pouvaient faire citer à
  // l'IA des sujets ou des années non contrôlés.
  // Les figures n'arrivent à l'IA que sous forme de description texte.
  const describeFigures = (t: string) =>
    t.replace(/!\[([^\]]*)\]\(\/api\/figures\/[^\s)]+(?:\s+"([^"]*)")?\)/g, (_m, leg: string, title?: string) => {
      const alt = (title ?? "").split("|")[1]?.trim();
      return `[FIGURE — tu ne la vois pas, tu n'as que sa description : ${[leg, alt].filter(Boolean).join(" ; ") || "sans description"}. Ne dis jamais que tu vois la figure.]`;
    });
  const ragContext = verifiedCorrection
    ? [
        unofficialCorrection
          ? `=== CORRECTION NON OFFICIELLE (${examRef}) ===`
          : `=== CORRECTION VÉRIFIÉE (${examRef}) ===`,
        unofficialCorrection
          ? "Correction rédigée sans corrigé officiel de référence : ne la présente jamais comme officielle ni comme vérifiée."
          : "C'est la correction validée par un professeur pour CET exercice.",
        "Appuie-toi dessus et ne la contredis jamais.",
        "",
        describeFigures(verifiedCorrection),
        "",
      ].join("\n")
    : "";
  const lowConfidence = false;
  const honestyRule =
    source === "verified"
      ? `\n\nRÈGLE D'HONNÊTETÉ : la seule référence au bac que tu peux citer est « ${examRef} ».`
      : "\n\nRÈGLE D'HONNÊTETÉ : ne cite AUCUN sujet du bac (année, série, numéro d'exercice), n'affirme jamais qu'un exercice ou une méthode « est tombé au bac » et n'invente aucune source.";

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

  let content: string;
  let usage: Usage;
  let finishReason: string | undefined;
  try {
    const messages = isExplainMode
      ? [
          {
            role: "system" as const,
            content: buildExplainSystemPrompt(subject, chapter, ragContextFinal, lowConfidence) + honestyRule,
          },
          {
            role: "user" as const,
            content: buildExplainUserPrompt(
              describeFigures(exercise),
              describeFigures(trimmedCorrection!),
              focusQuestion,
            ),
          },
        ]
      : [
          {
            role: "system" as const,
            content: buildSystemPrompt(subject, chapter, ragContextFinal, lowConfidence) + honestyRule,
          },
          {
            role: "user" as const,
            content: buildUserPrompt(
              describeFigures(exercise),
              level === 4 ? 3 : level,
              previousHints,
              focusQuestion,
              treatAll,
            ),
          },
        ];

    const r = await chat(messages);
    content = r.content;
    usage = r.usage;
    finishReason = r.finishReason;

    // ─── 5b. Couverture : aucune question de l'énoncé ne doit être oubliée ──
    // Sans focus, on vérifie que chaque question numérotée de l'énoncé a sa
    // réponse ; sinon (ou si la réponse a été coupée) on demande la suite.
    // Au plus 2 relances, facturées comme le reste.
    if (!isExplainMode && !focusQuestion?.trim()) {
      for (let round = 0; round < 2; round++) {
        const missing = missingQuestions(exercise, content);
        const cut = finishReason === "length";
        if (!missing.length && !cut) break;
        const ask = cut
          ? "Ta réponse a été coupée. Continue EXACTEMENT là où tu t'es arrêté, sans rien répéter."
          : `Tu n'as pas traité : ${missing.map((n) => `Question ${n}°`).join(", ")}. ` +
            `Traite-les maintenant, dans le même style et au même niveau d'aide, chacune sous son titre \`## Question N°\`. ` +
            "Ne répète rien de ce qui précède.";
        console.warn(`[hint] relance ${round + 1} : ${cut ? "réponse coupée" : `questions manquantes ${missing.join(",")}`}`);
        const more = await chat([
          ...messages,
          { role: "assistant" as const, content },
          { role: "user" as const, content: ask },
        ]);
        if (!more.content.trim()) break;
        content = `${content.trimEnd()}\n\n${more.content.trim()}`;
        usage = addUsage(usage, more.usage);
        finishReason = more.finishReason;
      }
    }

    // ─── 5c. Deuxième couche LaTeX : chaque formule doit compiler ─────────
    // Formules refusées par KaTeX → réparées par un petit appel IA (seulement
    // les formules fautives), sinon affichées en texte neutre (jamais en rouge).
    const repair: RepairFn = async (errs) => {
      const fix = await chat(
        [{ role: "user", content: buildRepairPrompt(errs) }],
        { maxTokens: 4096 },
      );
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
  } catch (err) {
    console.error("Groq error", err);
    const message = err instanceof Error ? err.message : "Erreur inconnue";
    return NextResponse.json({ error: `Erreur Groq: ${message}` }, { status: 500 });
  }

  // Réponse complète uniquement (une réponse tronquée serait resservie tronquée).
  if (finishReason !== "length" && content.trim()) {
    await putCachedHint(cacheKey, { content, model: DEFAULT_MODEL, usage_total: usage?.total ?? 0 });
  }

  // ─── 5. Débit du portefeuille après succès Groq (sauf si free hint) ──
  const units = unitsForUsage(usage);
  let balanceAfter: number | undefined;
  let debitStatus: "ok" | "skipped" | "failed" = "skipped";
  if (!freeHintUsed && units > 0) {
    try {
      const r = await walletDebit({
        user_id: session.user_id,
        amount_units: units,
        external_ref: `hint-l${level}-${Date.now()}`,
        note: `${isExplainMode ? "explain" : "hint"} L${level} (${subject.id})`,
      });
      balanceAfter = r.balance_mru;
      debitStatus = "ok";
    } catch (e) {
      // Groq a déjà répondu : on conserve la réponse mais on signale le
      // problème pour que le client puisse afficher un avertissement.
      console.error(
        "[hint] walletDebit FAILED — user_id=%s units=%d err=%s",
        session.user_id,
        units,
        e instanceof Error ? e.message : String(e),
      );
      debitStatus = "failed";
    }
  }

  return NextResponse.json({
    hint: banner + content,
    level,
    usage,
    truncated: finishReason === "length",
    mode: isExplainMode ? "explain" : "correct",
    debited_units: freeHintUsed ? 0 : units,
    balance_mru: balanceAfter,
    debit_status: debitStatus,
    // Free hint info (utile pour la maj UI côté client)
    free_hint_used: freeHintUsed,
    free_hints_remaining: freeHintsRemaining,
    // Référence de bac : seulement un sujet reconnu dans les annales vérifiées
    similar_exam: examRef,
    // verified | ai_verified_chapter | ai — l'UI peut l'afficher
    source,
    chapitre: publishedChapter?.chapitre ?? null,
    rag: emptyRag,
  });
}
