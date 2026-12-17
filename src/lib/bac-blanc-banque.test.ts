import { test } from "node:test";
import assert from "node:assert/strict";
import katex from "katex";

// Contrôle de la banque de QCM : forme des données et rendu de chaque formule.
// La justesse mathématique des bonnes réponses se vérifie avec
// scripts/verifier-qcm.py (sympy).
type Banque = import("./bac-blanc").ChapitreBanque;
const { chargerChapitresDeDepart, texteIndex } = await import(new URL("./bac-blanc-depart.test-util.ts", import.meta.url).href);
const { KATEX_MACROS } = await import(new URL("./latex-sanitize.ts", import.meta.url).href);

const CHAPITRES: (Banque & { exportNom: string })[] = await chargerChapitresDeDepart();

test("chaque fichier de src/data/bac-blanc est listé dans index.ts, sans identifiant en double", async () => {
  const index: string = await texteIndex();
  for (const c of CHAPITRES) assert.match(index, new RegExp(`\\b${c.exportNom}\\b`), `${c.exportNom} absent de index.ts`);
  const ids = CHAPITRES.map((c) => c.id);
  assert.equal(new Set(ids).size, ids.length, "chapitres en double");
  const qcmIds = CHAPITRES.flatMap((c) => [...c.qcm.map((q) => q.id), ...c.exercices.map((e) => e.id)]);
  assert.equal(new Set(qcmIds).size, qcmIds.length, "identifiant de QCM ou d'exercice en double entre chapitres");
  for (const c of CHAPITRES) assert.ok(c.matiere === undefined || c.matiere === "maths" || c.matiere === "pc", c.id);
});

/** Formules $…$ et $$…$$ d'un texte. */
function formules(texte: string): { tex: string; bloc: boolean }[] {
  const out: { tex: string; bloc: boolean }[] = [];
  const re = /\$\$([\s\S]+?)\$\$|\$([^$]+?)\$/g;
  for (const m of texte.matchAll(re)) out.push(m[1] !== undefined ? { tex: m[1], bloc: true } : { tex: m[2], bloc: false });
  return out;
}

function textes(ch: Banque): { ou: string; texte: string }[] {
  const t: { ou: string; texte: string }[] = [];
  for (const e of ch.erreurs) t.push({ ou: e.id, texte: e.conseil });
  for (const q of ch.qcm) {
    t.push({ ou: `${q.id} énoncé`, texte: q.enonce }, { ou: `${q.id} explication`, texte: q.explication });
    q.choix.forEach((c, i) => t.push({ ou: `${q.id} choix ${i + 1}`, texte: c.texte }));
  }
  for (const e of ch.exercices) t.push({ ou: `${e.id} énoncé`, texte: e.enonce }, { ou: `${e.id} corrigé`, texte: e.corrige });
  return t;
}

for (const ch of CHAPITRES) {
  test(`${ch.nom} : forme des QCM`, () => {
    const ids = new Set<string>();
    const erreurs = new Set(ch.erreurs.map((e) => e.id));
    assert.equal(erreurs.size, ch.erreurs.length, "identifiants d'erreur en double");
    for (const q of ch.qcm) {
      assert.ok(!ids.has(q.id), `QCM en double : ${q.id}`);
      ids.add(q.id);
      assert.equal(q.choix.length, 4, `${q.id} : 4 choix attendus`);
      assert.equal(q.choix.filter((c) => c.juste).length, 1, `${q.id} : une seule bonne réponse`);
      assert.equal(new Set(q.choix.map((c) => c.texte)).size, 4, `${q.id} : choix en double`);
      for (const c of q.choix) {
        if (c.juste) continue;
        assert.ok(c.erreur && erreurs.has(c.erreur), `${q.id} : erreur inconnue ${c.erreur}`);
      }
      assert.ok(q.explication.trim().length > 20, `${q.id} : explication manquante`);
      assert.equal(typeof q.relu, "boolean");
    }
  });

  test(`${ch.nom} : au moins 3 QCM par niveau, niveaux 4 et 5 tirés des annales`, () => {
    for (const n of [1, 2, 3, 4, 5] as const) {
      const duNiveau = ch.qcm.filter((q) => q.niveau === n);
      assert.ok(duNiveau.length >= 3, `niveau ${n} : ${duNiveau.length} QCM`);
      if (n >= 4) assert.ok(duNiveau.filter((q) => q.source).length >= 3, `niveau ${n} : sources d'annales`);
    }
  });

  test(`${ch.nom} : exercices sur papier avec barème`, () => {
    assert.ok(ch.exercices.length >= 3);
    for (const e of ch.exercices) {
      assert.ok(e.bareme.length > 0, `${e.id} : barème vide`);
      for (const c of e.bareme) assert.ok(c.points > 0, `${e.id} : point nul`);
      assert.ok(e.corrige.trim().length > 20, `${e.id} : corrigé manquant`);
    }
  });

  test(`${ch.nom} : chaque formule passe dans KaTeX`, () => {
    const fautes: string[] = [];
    for (const { ou, texte } of textes(ch)) {
      assert.ok(!texte.includes("${"), `${ou} : séquence interdite`);
      const nb = (texte.replace(/\$\$/g, "").match(/\$/g) ?? []).length;
      if (nb % 2) fautes.push(`${ou} : nombre impair de $`);
      for (const f of formules(texte)) {
        try {
          katex.renderToString(f.tex, { displayMode: f.bloc, throwOnError: true, strict: false, macros: { ...KATEX_MACROS } });
        } catch (err) {
          fautes.push(`${ou} : ${(err as Error).message}`);
        }
      }
    }
    assert.deepEqual(fautes, []);
  });
}
