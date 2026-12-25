/**
 * Signalement caché des manques de cours : lecture et retrait des lignes
 * [[manque-cours: …]], sur des réponses écrites à la main (aucun appel à l'IA).
 * Lancer : node --test src/lib/manques-cours.test.ts   (Node ≥ 22.18)
 */
import { test } from "node:test";
import assert from "node:assert/strict";

type M = typeof import("./manques-cours");
const m: M = await import(new URL("./manques-cours.ts", import.meta.url).href);

test("réponse sans manque : rien ne change", () => {
  const r = m.extraireManques("### 1.\n$\\Delta = -16$, donc $z = 1 \\pm 2i$.");
  assert.deepEqual(r.manques, []);
  assert.equal(r.texte, "### 1.\n$\\Delta = -16$, donc $z = 1 \\pm 2i$.");
});

test("SVT : rhéobase et transcription (manques de l'étape 1) lus puis retirés", () => {
  const sortie = [
    "### 2.",
    "La rhéobase est l'intensité minimale qui provoque une réponse.",
    "",
    "### 3.",
    "L'ARNm est traduit en protéine au niveau des ribosomes.",
    "",
    "[[manque-cours: 2 | rhéobase, chronaxie et temps utile | absente]]",
    "[[manque-cours: 3 | transcription et traduction | absente]]",
    "",
  ].join("\n");
  const r = m.extraireManques(sortie);
  assert.deepEqual(r.manques, [
    { question: "2", notion: "rhéobase, chronaxie et temps utile", statut: "absente" },
    { question: "3", notion: "transcription et traduction", statut: "absente" },
  ]);
  assert.ok(!r.texte.includes("manque-cours"));
  assert.ok(r.texte.endsWith("au niveau des ribosomes."));
});

test("maths : « trop peu traitée », casse et espaces libres, doublon et ligne mal formée", () => {
  const sortie =
    "### 4.b\n$n \\geq 10$.\n\n[[ Manque-Cours : 4.b | plus petit entier n tel que $q^n > A$ | trop peu traitée ]]\n" +
    "[[manque-cours: 4.c | plus petit entier n tel que $q^n > A$ | trop peu]]\n[[manque-cours: 5 | famille de courbes | ???]]";
  const r = m.extraireManques(sortie);
  assert.equal(r.manques.length, 1);
  assert.deepEqual(r.manques[0], { question: "4.b", notion: "plus petit entier n tel que $q^n > A$", statut: "trop peu" });
  assert.equal(r.texte, "### 4.b\n$n \\geq 10$.");
});

test("au plus 5 manques gardés, tous retirés", () => {
  const lignes = Array.from({ length: 7 }, (_, i) => `[[manque-cours: ${i} | notion ${i} | absente]]`).join("\n");
  const r = m.extraireManques(`Réponse.\n\n${lignes}`);
  assert.equal(r.manques.length, m.MANQUES_MAX);
  assert.equal(r.texte, "Réponse.");
});

test("forme abîmée : jamais montrée à l'élève", () => {
  const r = m.extraireManques("Réponse.\n\n[[manque-cours 2 | rhéobase | absente]]\nmanque-cours: notion oubliée\n`[[manque-cours: 3 | x`");
  assert.equal(r.texte, "Réponse.");
  assert.equal(r.manques.length, 1);
});
