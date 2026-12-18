// node --test src/lib/corrige-extrait.test.ts  (Node >= 22.18)
import { test } from "node:test";
import assert from "node:assert/strict";

type Mod = typeof import("./corrige-extrait");
const { extraitCorrige }: Mod = await import(new URL("./corrige-extrait.ts", import.meta.url).href);

test("un seul bloc : tout est réservé", () => {
  assert.deepEqual(extraitCorrige("$|z| = 2$."), { debut: "", coupe: true });
});

test("un seul paragraphe sur plusieurs lignes : coupé entre deux lignes", () => {
  assert.deepEqual(extraitCorrige("On a $a=1$.\nDonc $b=2$.\nEnfin $c=3$."), { debut: "On a $a=1$.", coupe: true });
});

test("garde le début et cache au moins un paragraphe", () => {
  const md = ["**1)** On a $a=1$.", "**2)** Donc $b=2$.", "**3)** Enfin $c=3$."].join("\n\n");
  const r = extraitCorrige(md);
  assert.equal(r.coupe, true);
  assert.equal(r.debut, "**1)** On a $a=1$.");
});

test("ne coupe jamais dans un bloc $$ … $$", () => {
  const md = "Intro.\n\n$$\na = 1\n\nb = 2\n$$\n\nSuite.\n\nFin.";
  const r = extraitCorrige(md, 0.6);
  assert.equal(((r.debut.match(/\$\$/g) ?? []).length) % 2, 0);
  assert.ok(r.coupe);
});
