// node --test src/lib/rappels.test.ts  (Node >= 22.18)
import { test } from "node:test";
import assert from "node:assert/strict";

type Mod = typeof import("./rappels");
const m: Mod = await import(new URL("./rappels.ts", import.meta.url).href);

test("30 rappels, identifiants uniques, fiches complètes", () => {
  assert.equal(m.RAPPELS.length, 30);
  assert.equal(new Set(m.RAPPELS.map((r) => r.id)).size, 30);
  for (const r of m.RAPPELS) {
    assert.match(r.id, /^N\d{2}$/);
    assert.ok(r.niveau === "5e" || r.niveau === "6e", r.id);
    assert.match(r.manuel, /^Vu en [56]e/, r.id);
    for (const s of ["**À retenir**", "**Exemple éclair**", "**Le piège**", "**Au bac**"]) {
      assert.ok(r.contenu.includes(s), `${r.id} : ${s}`);
    }
    // Formules équilibrées : un nombre pair de $.
    assert.equal((r.contenu.match(/\$/g) ?? []).length % 2, 0, `${r.id} : $ impair`);
  }
});

test("un repère devient une ligne de rappel sur un paragraphe à part", () => {
  const out = m.appliquerRappels("On dérive le quotient.\n[[rappel:N33]]\n## Question 2°");
  assert.equal(
    out,
    "On dérive le quotient.\n\n> Ça vient de la 6e : Dérivées usuelles et règles de calcul → [voir le rappel](/rappels/N33)\n\n## Question 2°",
  );
});

test("identifiant inconnu, doublon et excédent retirés", () => {
  const out = m.appliquerRappels(
    "a [[rappel:N99]] b [[rappel:N06]] c [[ Rappel : n06 ]] d [[rappel:N01]] e [[rappel:N02]] f [[rappel:N33]]",
  );
  assert.equal((out.match(/voir le rappel/g) ?? []).length, 3);
  assert.ok(out.includes("/rappels/N06") && out.includes("/rappels/N01") && out.includes("/rappels/N02"));
  assert.ok(!out.includes("N99") && !out.includes("/rappels/N33") && !out.includes("[["));
  assert.ok(out.includes("Ça vient de la 5e : Équation du second degré"));
});

test("texte sans repère inchangé", () => {
  const t = "Pas de rappel ici, $[[a]]$ reste tel quel.\n\n\n";
  assert.equal(m.appliquerRappels(t), t);
  assert.equal(m.appliquerRappels("x [[autre]] y"), "x [[autre]] y");
});

test("le prompt liste les 30 notions", () => {
  for (const r of m.RAPPELS) assert.ok(m.REGLE_RAPPELS.includes(`${r.id} : ${r.titre}`));
});

test("chaque notion a ses mots-clés", () => {
  for (const r of m.RAPPELS) assert.ok(m.MOTS_CLES[r.id] instanceof RegExp, r.id);
});

test("repérage sans IA : discriminant et tableau de signes", () => {
  const t = "On calcule le discriminant : $\\Delta = b^2 - 4ac = 9$. On dresse le tableau de signes de $x^2-3x+2$.";
  const ids = m.detecterRappels(t).map((r: { id: string }) => r.id);
  assert.deepEqual(ids, ["N06", "N07"]);
  const out = m.ajouterRappels(t);
  assert.ok(out.startsWith(t));
  assert.ok(out.includes("> Ça vient de la 5e : Équation du second degré et discriminant → [voir le rappel](/rappels/N06)"));
  assert.ok(out.includes("/rappels/N07"));
});

test("3 lignes au plus, les notions les plus présentes d'abord", () => {
  const t = [
    "La suite géométrique $(v_n)$ … c'est une suite géométrique de raison $q$.",
    "Une primitive de $f$ est … donc la primitive cherchée est …",
    "Le barycentre $G$ … le barycentre de $A$ et $B$ … ce barycentre …",
    "On trouve un encadrement.",
  ].join("\n");
  const out = m.ajouterRappels(t);
  assert.equal((out.match(/voir le rappel/g) ?? []).length, 3);
  assert.ok(out.includes("/rappels/N15") && out.includes("/rappels/N56") && out.includes("/rappels/N35"));
  assert.ok(!out.includes("/rappels/N02"));
});

test("repères de l'IA gardés, complétés sans doublon, et idempotent", () => {
  const t = "On dérive le quotient.\n[[rappel:N33]]\nPuis le tableau de variations et la dérivée d'un quotient.";
  const once = m.ajouterRappels(t);
  assert.equal((once.match(/\/rappels\/N33/g) ?? []).length, 1);
  assert.ok(once.includes("/rappels/N34"));
  assert.equal(m.ajouterRappels(once), once);
});

test("aucune notion repérée : texte inchangé", () => {
  const t = "On applique le théorème de Pythagore : $AB^2 = 25$.";
  assert.equal(m.ajouterRappels(t), t);
});

test("une réponse déjà en cache gagne ses lignes au service", () => {
  const cache = "## Question 1°\nLa fonction est continue sur $\\mathbb{R}$. Elle admet une asymptote horizontale.";
  const out = m.ajouterRappels(cache);
  assert.ok(out.includes("/rappels/N30") && out.includes("/rappels/N31"));
});
