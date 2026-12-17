/**
 * Style du correcteur du bac : réponses des corrigés des questions déjà tombées,
 * définitions du bac, style par type de question, et messages envoyés à l'IA
 * (route /api/hint et scripts/hint-prompt.ts).
 * Lancer : node --test src/lib/prompts-bac.test.ts   (Node ≥ 22.18)
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

type Util = typeof import("./resolve-ts.test-util");
type Prompts = typeof import("./prompts");
type Subjects = typeof import("./subjects");

const { registerTsResolve }: Util = await import(new URL("./resolve-ts.test-util.ts", import.meta.url).href);
registerTsResolve(); // prompts.ts importe « ./rappels » sans extension
const p: Prompts = await import(new URL("./prompts.ts", import.meta.url).href);
const { getSubject }: Subjects = await import(new URL("./subjects.ts", import.meta.url).href);

const BASE_FORTE =
  "Une base forte est toute espèce chimique qui réagit totalement avec l'eau en donnant OH⁻. Une base faible est toute espèce qui ne réagit pas totalement avec l'eau en donnant OH⁻.";

const BAC = {
  questions: [
    { label: "1.", type: "autre", match: null },
    {
      label: "1.1.",
      type: "nommer",
      match: {
        id: "bac-c-2024-sn-pc-ex2",
        key: "1.1",
        annee: 2024,
        session: "normale",
        serie: "C",
        exercice_numero: 2,
        question: "Donner le nom systématique de l'acide butyrique. (0,25 pt)",
        answer: "Chaîne de 4 atomes de carbone portant le groupe carboxyle : **acide butanoïque**.",
        officielle: true,
        score: 1,
      },
    },
    { label: "1.4.", type: "definir", match: null },
  ],
  definitions: [
    {
      concept: "base forte et base faible",
      definition: BASE_FORTE,
      source: "corrigé officiel annales PC D 2005-2014, SN, ex. 2, 1-1",
      officielle: true,
    },
  ],
};

const subj = (id: string) => {
  const s = getSubject(id);
  assert.ok(s, id);
  return s;
};

test("bloc des réponses des corrigés : question, réponse, consigne, sans citer le sujet", () => {
  const b = p.bacAnswersBlock(BAC);
  assert.match(b, /=== RÉPONSES DES CORRIGÉS DU BAC ===/);
  assert.ok(b.includes("Donner le nom systématique de l'acide butyrique."));
  assert.ok(b.includes("**acide butanoïque**"));
  assert.match(b, /même résultat, même formulation, même longueur/);
  assert.match(b, /Ne la rallonge JAMAIS/);
  assert.match(b, /Adapte-la seulement si une donnée/);
  assert.match(b, /Question « 1\.1\. » de l'élève/);
  // Règle d'honnêteté : ni année, ni série, ni numéro d'exercice
  assert.ok(!b.includes("2024"));
  assert.ok(!/série C/.test(b));
  assert.equal(p.bacAnswersBlock(null), "");
  assert.equal(p.bacAnswersBlock({ questions: [{ label: "1", type: "calculer", match: null }], definitions: [] }), "");
});

test("citation autorisée seulement à la demande, corrigé non officiel signalé", () => {
  const nonOff = {
    ...BAC,
    questions: [{ ...BAC.questions[1], match: { ...BAC.questions[1].match!, officielle: false } }],
  };
  const b = p.bacAnswersBlock(nonOff, true);
  assert.match(b, /Source : Bac 2024 – session normale – série C – exercice 2, question 1\.1 \(corrigé non officiel\)/);
  assert.match(b, /jamais présenté comme officiel/);
});

test("budget : les réponses au-delà de la limite ne sont pas reprises", () => {
  const long = "x".repeat(5000);
  const many = {
    questions: [1, 2, 3, 4].map((i) => ({
      label: `${i}.`,
      type: "calculer",
      match: { ...BAC.questions[1].match!, key: String(i), answer: long },
    })),
    definitions: [],
  };
  assert.equal(p.matchedBacQuestions(many).length, 2);
});

test("bloc des définitions : la définition du corrigé telle quelle", () => {
  const d = p.bacDefinitionsBlock(BAC);
  assert.match(d, /=== DÉFINITIONS DU BAC ===/);
  assert.ok(d.includes(BASE_FORTE));
  assert.match(d, /TELLE QUELLE, mot pour mot/);
  assert.equal(p.bacDefinitionsBlock({ questions: [], definitions: [] }), "");
});

test("style du correcteur : compact, tous les types, toujours présent", () => {
  const lines = p.CORRECTEUR_STYLE.split("\n");
  assert.ok(lines.length <= 40, `${lines.length} lignes`);
  for (const t of ["Définir", "Justifier", "Calculer", "Montrer", "En déduire", "Nommer", "équation", "Identifier une courbe",
    "nature", "Comparer", "Tracer", "Tableau de variation", "Résoudre", "QCM", "Discussion graphique", "Probabilités"]) {
    assert.ok(p.CORRECTEUR_STYLE.includes(t), t);
  }
  assert.ok(p.CORRECTEUR_STYLE.includes(BASE_FORTE));
  for (const id of ["math", "physique", "chimie", "svt"]) {
    const s = p.buildSystemPrompt(subj(id));
    assert.ok(s.includes("=== STYLE DU CORRECTEUR DU BAC"), id);
    assert.ok(!s.includes("=== RÉPONSES DES CORRIGÉS DU BAC"), id);
    assert.ok(!s.includes("=== DÉFINITIONS DU BAC"), id);
  }
});

test("les règles ne poussent plus à rallonger une question de cours", () => {
  const sys = p.buildSystemPrompt(subj("chimie"));
  assert.ok(!sys.includes("tu rédiges la correction complète, juste et détaillée"));
  assert.match(sys, /ne rallongent JAMAIS une question de cours/);
  assert.match(sys, /nommes la loi ou la formule utilisée en une ligne/);
  // maths : la rigueur des démonstrations est gardée
  assert.match(p.buildSystemPrompt(subj("math")), /énoncé complet, pas juste son nom/);
  const user = p.buildUserPrompt("Définir une base forte.", 3, []);
  assert.ok(!user.includes("Rappelle en une phrase la méthode et, la première fois, le théorème ou la formule utilisés (énoncé complet)"));
  assert.match(user, /Question de cours \(définir, énoncer, nommer\) : la réponse du cours en une ou deux phrases/);
  assert.ok(!user.includes("détaillée et structurée"));
});

test("pédagogie des matières : pas de théorie non demandée", () => {
  assert.ok(subj("chimie").pedagogy.includes(BASE_FORTE));
  assert.match(subj("chimie").pedagogy, /pas de Brønsted, de Kb ni de pKb/);
  assert.ok(!subj("physique").pedagogy.includes("Tu rappelles toujours les hypothèses simplificatrices avant d'écrire la moindre équation"));
});

test("messages de la route : blocs, consigne de la tâche, règle d'honnêteté", () => {
  const m = p.buildCorrectionMessages({
    subject: subj("chimie"),
    examRef: null,
    exercise: "1. Soit l'acide butyrique.\n1.1. Donner le nom systématique de l'acide butyrique.\n1.4. Définir une base forte.",
    level: 3,
    previousHints: [],
    questionTitles: [],
    bac: BAC,
  });
  assert.ok(m.system.includes("=== RÉPONSES DES CORRIGÉS DU BAC ==="));
  assert.ok(m.system.includes("=== DÉFINITIONS DU BAC ==="));
  assert.ok(m.system.includes("=== STYLE DU CORRECTEUR DU BAC"));
  assert.match(m.system, /RÈGLE D'HONNÊTETÉ : ne cite AUCUN sujet du bac/);
  assert.ok(!m.system.includes("2024"));
  assert.match(m.user, /Questions reconnues dans les annales \(« 1\.1\. »\)/);
  // sans questions reconnues : aucun bloc d'annale, rien dans la tâche
  const n = p.buildCorrectionMessages({
    subject: subj("math"), examRef: null, exercise: "Calculer 2+2.", level: 3, previousHints: [], questionTitles: [], bac: null,
  });
  assert.ok(!n.system.includes("=== RÉPONSES DES CORRIGÉS DU BAC") && !n.user.includes("Questions reconnues"));
  // figures décrites, jamais l'adresse
  assert.equal(p.describeFigures("![Figure 1](/api/figures/abc.png)"), "[FIGURE — tu ne la vois pas, tu n'as que sa description : Figure 1. Ne dis jamais que tu vois la figure.]");
});

test("CLI scripts/hint-prompt.ts : mêmes messages que buildCorrectionMessages", () => {
  const dir = mkdtempSync(join(tmpdir(), "hint-prompt-"));
  const text = join(dir, "exo.txt");
  const qs = join(dir, "q.json");
  const empty = join(dir, "empty.json");
  const exo = "1. Soit l'acide butyrique.\n1.1. Donner le nom systématique de l'acide butyrique.\n";
  writeFileSync(text, exo);
  writeFileSync(qs, JSON.stringify(BAC));
  writeFileSync(empty, "{}");
  const cli = fileURLToPath(new URL("../../scripts/hint-prompt.ts", import.meta.url));
  const run = (args: string[]) => JSON.parse(execFileSync(process.execPath, [cli, ...args], { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }));
  const out = run(["--text-file", text, "--questions-json", qs, "--subject", "chimie"]);
  assert.deepEqual(Object.keys(out).sort(), ["system", "user"]);
  const ref = p.buildCorrectionMessages({
    subject: subj("chimie"), examRef: null, exercise: exo, level: 3, previousHints: [], questionTitles: [], bac: BAC,
  });
  assert.equal(out.system, ref.system);
  assert.equal(out.user, ref.user);
  const none = run(["--text-file", text, "--questions-json", empty, "--subject", "chimie", "--focus", "1.1"]);
  assert.ok(!none.system.includes("=== RÉPONSES DES CORRIGÉS DU BAC") && !none.system.includes("=== DÉFINITIONS DU BAC"));
  assert.match(none.user, /UNIQUEMENT la partie « 1\.1 »/);
});
