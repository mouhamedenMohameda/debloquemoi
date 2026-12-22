// Tests de `subQuestions.ts` : même découpage que le site (src/lib/sub-questions.ts).
//
//   bun run lib/subQuestions.test.ts     (ou: npm test)

import { detectSubQuestions, splitExercises } from "./subQuestions";
import deux from "./subQuestions.deux-exercices.json";

let passed = 0;
const failures: string[] = [];

function test(name: string, fn: () => void): void {
  try {
    fn();
    passed++;
    console.log("  ✓ " + name);
  } catch (e) {
    failures.push(name + " — " + (e as Error).message);
    console.log("  ✗ " + name + "\n      " + (e as Error).message);
  }
}
function eq(a: unknown, b: unknown): void {
  const x = JSON.stringify(a);
  const y = JSON.stringify(b);
  if (x !== y) throw new Error(`attendu ${y}, obtenu ${x}`);
}

test("un renvoi à une autre question n'ouvre pas de question", () => {
  const s = "1° a) Calculer f(0).\nb) En utilisant la question 1° a), en déduire g(0).\n2° a) Étudier f (on pourra utiliser 1° b)).\nb) D'après la question 2 a), conclure.\n3° Conclure.";
  eq(detectSubQuestions(s).length, 5);
});

test("« a) » suivi d'une minuscule reste une question", () => {
  eq(detectSubQuestions("1° Soit f.\na) montrer que f est paire.\nb) conclure.\n2° Calculer.").length, 3);
});

test("parties A et B numérotées pareil : questions distinctes", () => {
  eq(
    detectSubQuestions("Partie A\n1. Calculer u1.\n2. a) Montrer.\nb) Conclure.\nPartie B\n1. Étudier g.\n2. Tracer."),
    ["A. 1.", "A. 2. a)", "A. 2. b)", "B. 1.", "B. 2."],
  );
});

test("« b) » mal lu « 6) » n'invente pas de question 6", () => {
  const qs = detectSubQuestions("1° a) Calculer.\nb) Montrer.\n2° a) Étudier.\n6) Conclure.\n3° Tracer.");
  if (qs.some((q) => /^6/.test(q))) throw new Error(JSON.stringify(qs));
});

test("photo de deux exercices (Bac C 2013 SC) : séparés, 7 + 5 questions", () => {
  const parts = splitExercises(deux.ocr);
  eq(parts.map((p) => p.title), ["Exercice 1 (3 points)", "Exercice 2 (4 points)"]);
  eq(detectSubQuestions(parts[0].text), ["1. a)", "1. b)", "1. c)", "2. a)", "2. b)", "3. a)", "3. b)"]);
  eq(detectSubQuestions(parts[1].text), ["1. a)", "1. b)", "2. a)", "2. b)", "2. c)"]);
});

test("un seul exercice : rien à découper, même s'il cite « l'exercice 1 »", () => {
  eq(splitExercises("Exercice 3\nOn reprend la fonction de l'exercice 1.\n1. Calculer f(0).\n2. Conclure."), []);
});

test("numéros « 1- », « 2/ », « 3-a) », « 4.b) »", () => {
  eq(
    detectSubQuestions("Soit f.\n1- Calculer la limite.\n2/ Étudier f.\n3-a) Montrer.\nb) En déduire.\n4.a) Résoudre.\n4.b) Interpréter."),
    ["1-", "2-", "3- a)", "3- b)", "4. a)", "4. b)"],
  );
});

console.log(`\n${passed} passés, ${failures.length} échoués`);
if (failures.length) {
  console.error(failures.join("\n"));
  throw new Error("tests en échec");
}
