/**
 * Étiquette des questions : consigne et lecture de réponses écrites à la main
 * (aucun appel à l'IA).
 * Lancer : node --test src/lib/notions-questions.test.ts   (Node ≥ 22.18)
 */
import { test } from "node:test";
import assert from "node:assert/strict";

type M = typeof import("./notions-questions");
const m: M = await import(new URL("./notions-questions.ts", import.meta.url).href);

const liste = [
  { id: "pc.newton.cinematique", label: "Vitesse, accélération et équations horaires" },
  { id: "pc.newton.deuxieme-loi", label: "Deuxième loi de Newton et bilan des forces" },
  { id: "pc.newton.ressort", label: "Ressort : tension et allongement" },
];

test("consigne : liste fermée et questions numérotées", () => {
  const c = m.consigneNotions("Cinématique et lois de Newton", liste, ["Calculer la vitesse\nen B.", "Bilan des forces."]);
  assert.match(c.user, /« Cinématique et lois de Newton »/);
  assert.match(c.user, /pc\.newton\.ressort : Ressort/);
  assert.match(c.user, /Q1\. Calculer la vitesse en B\./);
  assert.match(c.user, /Q2\. Bilan des forces\./);
  assert.match(c.system, /uniquement dans la liste/);
});

test("réponse propre : une ou deux notions par question", () => {
  const r = m.lireNotions("Q1: pc.newton.cinematique\nQ2: pc.newton.deuxieme-loi, pc.newton.ressort", 2, liste);
  assert.deepEqual(r, [["pc.newton.cinematique"], ["pc.newton.deuxieme-loi", "pc.newton.ressort"]]);
});

test("identifiants hors liste, inventés ou en trop : ignorés", () => {
  const r = m.lireNotions(
    "Q1: pc.cinetique.vitesse, pc.newton.cinematique\nQ2: -\nQ3: pc.newton.ressort, pc.newton.cinematique, pc.newton.deuxieme-loi\nQ9: pc.newton.ressort",
    3,
    liste,
  );
  assert.deepEqual(r, [["pc.newton.cinematique"], [], ["pc.newton.ressort", "pc.newton.cinematique"]]);
});

test("mise en forme libre du modèle : gras, tirets, guillemets", () => {
  const r = m.lireNotions("**Q1** – `pc.newton.deuxieme-loi`\n- Q2) « pc.newton.ressort ».", 2, liste);
  assert.deepEqual(r, [["pc.newton.deuxieme-loi"], ["pc.newton.ressort"]]);
  assert.deepEqual(m.lireNotions("Q2: pc.newton.ressort", 2, liste), [[], ["pc.newton.ressort"]]);
});

test("réponse vide ou sans notion valide : null, les mots-clés restent", () => {
  assert.equal(m.lireNotions("", 2, liste), null);
  assert.equal(m.lireNotions("Q1: -\nQ2: aucune", 2, liste), null);
  assert.equal(m.lireNotions("Je pense que Q1 parle de vitesse.", 1, liste), null);
});
