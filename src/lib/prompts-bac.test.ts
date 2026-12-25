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
        donnees_identiques: true,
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
  chapitre: "Chimie Organique",
  methode: [
    "Nommer en chimie organique : le nom en gras avec la raison en quelques mots (chaîne, groupe fonctionnel). Exemple : « Chaîne de 4 atomes de carbone portant le groupe carboxyle : acide butanoïque. »",
    "Chimie organique : formules semi-développées et noms systématiques.",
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
  assert.match(b, /Question « 1\.1\. » de l'élève \(mêmes données ; corrigé officiel\)/);
  assert.match(b, /Réponse du corrigé officiel :/);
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
  assert.match(b, /Réponse du corrigé non officiel BacUp :/);
  assert.ok(!/Réponse du corrigé officiel/.test(b));
});

test("« mêmes données » seulement si le service le dit", () => {
  const m = BAC.questions[1].match!;
  const changed = { ...BAC, questions: [{ ...BAC.questions[1], match: { ...m, donnees_identiques: false } }] };
  const b = p.bacAnswersBlock(changed);
  assert.ok(!b.includes("mêmes données"));
  assert.match(b, /\(une donnée de l'élève diffère ; corrigé officiel\) ---/);
  // ancien service (champ absent) : on n'affirme rien
  const { donnees_identiques: _drop, ...old } = m;
  const o = p.bacAnswersBlock({ ...BAC, questions: [{ ...BAC.questions[1], match: old }] });
  assert.match(o, /Question « 1\.1\. » de l'élève \(corrigé officiel\) ---/);
  assert.ok(!o.includes("mêmes données"));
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
  assert.match(d, /- base forte et base faible \(corrigé officiel\) :/);
  const bacup = p.bacDefinitionsBlock({
    questions: [],
    definitions: [{ concept: "deuxième loi de Newton", definition: "Dans un référentiel galiléen, ΣF = ma.", source: "formulation BacUp à valider", officielle: false }],
  });
  assert.match(bacup, /- deuxième loi de Newton \(formulation BacUp à valider\) :/);
  assert.ok(!bacup.includes("(corrigé officiel)"));
  assert.equal(p.bacDefinitionsBlock({ questions: [], definitions: [] }), "");
});

test("style du correcteur : principes courts, forme des seuls types de l'énoncé", () => {
  const lines = p.CORRECTEUR_STYLE.split("\n");
  assert.ok(lines.length <= 8, `${lines.length} lignes`);
  for (const t of ["Définir", "Justifier", "Calculer", "Montrer", "En déduire"]) assert.ok(p.CORRECTEUR_STYLE.includes(t), t);
  // sans le service : les principes seuls (pas de catalogue complet)
  assert.equal(p.correcteurStyle(null), p.CORRECTEUR_STYLE);
  assert.ok(!p.CORRECTEUR_STYLE.includes("Discussion graphique"));
  // avec le service : les lignes `methode` et le chapitre
  const st = p.correcteurStyle(BAC);
  assert.ok(st.startsWith(p.CORRECTEUR_STYLE));
  assert.match(st, /Chapitre : Chimie Organique\./);
  assert.match(st, /- Nommer en chimie organique : .* Exemple : « Chaîne de 4 atomes/);
  assert.ok(!p.correcteurStyle(BAC, true).includes("Chapitre :")); // chapitre déjà choisi par l'élève
  // budget : au plus 5 lignes, exemples retirés au-delà de la limite
  const big = p.correcteurStyle({ ...BAC, methode: Array.from({ length: 8 }, (_, i) => `Type ${i} : forme. Exemple : « ${"x".repeat(200)} »`) });
  const extra = big.slice(p.CORRECTEUR_STYLE.length);
  assert.ok(extra.length <= 1100, String(extra.length));
  assert.ok((extra.match(/\n- /g) ?? []).length <= 5);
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
  assert.match(sys, /INTERDICTIONS STRICTES \(calculs et démonstrations\)/);
  assert.match(sys, /nommes la loi utilisée en une ligne/);
  // maths : comme le corrigé officiel, théorème nommé avec ses hypothèses, sans son énoncé récité
  const maths = p.buildSystemPrompt(subj("math"));
  assert.match(maths, /tu cites le théorème ou la propriété par son nom et tu vérifies ses hypothèses/);
  assert.ok(!maths.includes("énoncé complet, pas juste son nom"));
  assert.match(maths, /f est continue et strictement croissante sur I, donc f réalise une bijection/);
  const user = p.buildUserPrompt("Définir une base forte.", 3, []);
  assert.ok(!user.includes("Rappelle en une phrase la méthode et, la première fois, le théorème ou la formule utilisés (énoncé complet)"));
  assert.match(user, /Question de cours : une ou deux phrases/);
  assert.ok(!user.includes("détaillée et structurée"));
});

test("pédagogie des matières : pas de théorie non demandée", () => {
  assert.ok(subj("chimie").pedagogy.includes("Une base forte est toute espèce chimique qui réagit totalement avec l'eau en donnant OH⁻."));
  assert.match(subj("chimie").pedagogy, /sans Brønsted ni Kb non demandés/);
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
  assert.match(m.system, /Pour les questions de cet énoncé :\n- Nommer en chimie organique/);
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

test("style du correcteur propre à la matière (corrigés officiels de maths et de SVT)", () => {
  // maths et SVT : leurs principes ; PC : les principes communs
  const maths = p.correcteurStyle(null, false, "math");
  assert.ok(maths.startsWith("=== STYLE DU CORRECTEUR DU BAC ==="));
  for (const l of p.CORRECTEUR_STYLE_MATIERE.math) assert.ok(maths.includes(`- ${l}`), l);
  const svt = p.correcteurStyle(null, false, "svt");
  assert.match(svt, /« étiquette : réponse »/);
  assert.match(svt, /phénotypes entre crochets/);
  assert.ok(!svt.includes("⟹") && !maths.includes("phénotype"));
  assert.equal(p.correcteurStyle(null, false, "chimie"), p.CORRECTEUR_STYLE);
  assert.equal(p.correcteurStyle(null, false, "physique"), p.CORRECTEUR_STYLE);
  // les principes du service l'emportent sur la copie locale
  const s2 = p.correcteurStyle({ ...BAC, principes: ["Principe du service."] }, true, "svt");
  assert.match(s2, /- Principe du service\./);
  assert.ok(!s2.includes("« étiquette : réponse »"));
  // trop longs : copie locale
  const s3 = p.correcteurStyle({ ...BAC, principes: ["x".repeat(2000)] }, true, "svt");
  assert.match(s3, /« étiquette : réponse »/);
  // la méthode du service suit les principes
  const s4 = p.correcteurStyle({ ...BAC, methode: ["Analyser : constats chiffrés."] }, true, "svt");
  assert.match(s4, /Pour les questions de cet énoncé :\n- Analyser : constats chiffrés\./);
  assert.ok(s4.indexOf("étiquette") < s4.indexOf("Analyser"));
  assert.match(p.buildSystemPrompt(subj("svt")), /« étiquette : réponse »/);
  assert.match(p.buildSystemPrompt(subj("math")), /Étude de fonction en rubriques/);
});

test("fiches des cours BacUp : en fin de consigne, seulement quand le service les envoie", () => {
  const math = getSubject("math")!;
  const fiches = {
    texte: "[complexes, notion 10] Équation du second degré\nÀ retenir :\n- $\\Delta = b^2 - 4ac$",
    tokens: 30,
    refs: [{ ref: "complexes#10", cours: "complexes", titre: "Équation du second degré", tokens: 30 }],
    sans_fiche: [],
  };
  const sans = p.buildSystemPrompt(math, undefined, undefined, false, BAC, false);
  const avec = p.buildSystemPrompt(math, undefined, undefined, false, { ...BAC, fiches }, false);
  assert.ok(!sans.includes("COURS BACUP"));
  assert.ok(avec.includes("=== COURS BACUP À SUIVRE ===") && avec.includes("$\\Delta = b^2 - 4ac$"));
  // Le début de la consigne ne bouge pas : il reste en cache chez le fournisseur.
  assert.ok(avec.startsWith(sans));
  assert.ok(avec.trimEnd().endsWith("=== FIN DU COURS BACUP ==="));
  // Signalement caché des manques : demandé seulement avec les fiches.
  assert.ok(avec.includes("[[manque-cours:") && !sans.includes("manque-cours"));
  assert.equal(p.coursFichesBlock({ ...BAC, fiches: { ...fiches, texte: "  " } }), "");
  assert.equal(p.coursFichesBlock(null), "");
});
