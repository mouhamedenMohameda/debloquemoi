/**
 * Les messages que /api/hint enverrait à l'IA, hors ligne.
 *
 *   node scripts/hint-prompt.ts --text-file FICHIER --questions-json FICHIER_JSON \
 *        --subject math|physique|chimie [--focus "…"]
 *
 * Imprime {system, user} : exactement les deux messages de la route pour ce
 * texte sur le chemin IA (aucun corrigé d'exercice entier servi), avec
 * `--questions-json` = la sortie de rag-service scripts/questions_offline.py
 * (ou `{}` : aucune question reconnue, aucune définition).
 * Même construction que la route (buildCorrectionMessages) : pas de chapitre
 * choisi, aucun indice précédent, contexte vide. Seule différence : le calcul
 * Newton (appel réseau, maths) n'est pas fait.
 * Champs lus : questions, definitions, et s'ils sont là chapitre et methode
 * (forme du correcteur pour les types de questions présents).
 * Node ≥ 22.18 (types effacés), sans npm install.
 */
import { readFileSync } from "node:fs";

// src/lib n'a pas de "type" dans package.json (Next.js) : Node signalerait
// l'import du module ESM ci-dessous. Seul cet avertissement est tu (les .ts
// importés ensuite sont déclarés ESM par registerTsResolve).
process.removeAllListeners("warning");
process.on("warning", (w: Error & { code?: string }) => {
  if (w.code !== "MODULE_TYPELESS_PACKAGE_JSON") process.stderr.write(`${w.name}: ${w.message}\n`);
});

type Util = typeof import("../src/lib/resolve-ts.test-util");
type Prompts = typeof import("../src/lib/prompts");
type Subjects = typeof import("../src/lib/subjects");
type SubQ = typeof import("../src/lib/sub-questions");

const lib = (f: string) => new URL(`../src/lib/${f}`, import.meta.url).href;
const { registerTsResolve }: Util = await import(lib("resolve-ts.test-util.ts"));
registerTsResolve();
const prompts: Prompts = await import(lib("prompts.ts"));
const { getSubject }: Subjects = await import(lib("subjects.ts"));
const { statementQuestions, questionTitle }: SubQ = await import(lib("sub-questions.ts"));

function arg(name: string): string | undefined {
  const argv = process.argv.slice(2);
  const i = argv.indexOf(`--${name}`);
  if (i >= 0) return argv[i + 1];
  const eq = argv.find((a) => a.startsWith(`--${name}=`));
  return eq ? eq.slice(name.length + 3) : undefined;
}

function fail(msg: string): never {
  process.stderr.write(`${msg}\nUsage : node scripts/hint-prompt.ts --text-file FICHIER --questions-json FICHIER_JSON --subject math|physique|chimie [--focus "…"]\n`);
  process.exit(2);
}

const textFile = arg("text-file") ?? fail("--text-file manquant");
const questionsFile = arg("questions-json") ?? fail("--questions-json manquant");
const subjectId = arg("subject") ?? fail("--subject manquant");
if (!["math", "physique", "chimie"].includes(subjectId)) fail("--subject doit être math, physique ou chimie");
const subject = getSubject(subjectId) ?? fail(`matière inconnue : ${subjectId}`);

const exercise = readFileSync(textFile, "utf8");
const raw = JSON.parse(readFileSync(questionsFile, "utf8")) as Partial<import("../src/lib/prompts").BacQuestions>;
// Réponse de /catalog/questions, ou {} (rien de reconnu) : comme un échec du service.
const bac =
  raw && Array.isArray(raw.questions) && Array.isArray(raw.definitions)
    ? {
        questions: raw.questions,
        definitions: raw.definitions,
        chapitre: typeof raw.chapitre === "string" ? raw.chapitre : null,
        methode: Array.isArray(raw.methode) ? raw.methode.filter((l): l is string => typeof l === "string") : [],
      }
    : null;

// Comme la route : focus de l'élève, sinon toutes les questions de l'énoncé.
const focus = arg("focus")?.trim() || undefined;
const questions = !focus ? statementQuestions(exercise) : [];

const out = prompts.buildCorrectionMessages({
  subject,
  chapter: undefined,
  ragContext: "",
  lowConfidence: false,
  examRef: null,
  exercise,
  level: 3,
  previousHints: [],
  focus,
  treatAll: false,
  questionTitles: questions.map((q) => questionTitle(q.label)),
  bac,
});
process.stdout.write(JSON.stringify({ system: out.system, user: out.user }, null, 2) + "\n");
