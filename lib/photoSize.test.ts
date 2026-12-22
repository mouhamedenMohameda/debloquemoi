// bun run lib/photoSize.test.ts
import { resizeTo } from "./photoSize";

const show = (v: unknown) => JSON.stringify(v);
const assert = {
  deepEqual(a: unknown, b: unknown, msg = ""): void {
    if (show(a) !== show(b)) throw new Error(`${msg} attendu ${show(b)}, obtenu ${show(a)}`);
  },
  equal(a: unknown, b: unknown, msg = ""): void {
    if (a !== b) throw new Error(`${msg} attendu ${show(b)}, obtenu ${show(a)}`);
  },
};

assert.deepEqual(resizeTo(4032, 3024), { width: 1600 });
assert.deepEqual(resizeTo(3024, 4032), { height: 1600 });
assert.equal(resizeTo(1600, 1200), null, "jamais agrandie");
assert.equal(resizeTo(0, 0), null, "taille inconnue : pas de réduction");
console.log("photoSize : ok");
