import { test } from "node:test";
import assert from "node:assert/strict";

const { newFlight, inFlight }: typeof import("./single-flight") = await import(
  new URL("./single-flight.ts", import.meta.url).href
);
const pause = (ms: number) => new Promise((r) => setTimeout(r, ms));

/** Même déroulé que /api/hint : cache, sinon attendre, sinon rédiger. */
function server(write: (n: number) => Promise<string | null>) {
  let calls = 0;
  let cache: string | null = null;
  const ask = async () => {
    const f = newFlight();
    try {
      let found = cache;
      for (let i = 0; !found && i < 2; i++) {
        const other = f.join(["k", null]);
        if (other) await other;
        found = cache;
        if (!other) break;
      }
      if (found) return found;
      const text = await write(++calls);
      if (text) cache = text;
      return text;
    } finally {
      f.release();
    }
  };
  return { ask, calls: () => calls };
}

test("50 élèves, le même exercice : une seule rédaction", async () => {
  const s = server(async () => (await pause(20), "corrigé"));
  const all = await Promise.all(Array.from({ length: 50 }, s.ask));
  assert.equal(s.calls(), 1);
  assert.ok(all.every((x) => x === "corrigé"));
  assert.equal(inFlight(), 0);
});

test("la première échoue : une autre prend le relais, personne ne reste bloqué", async () => {
  const s = server(async (n) => {
    await pause(10);
    if (n === 1) throw new Error("IA en panne");
    return "corrigé";
  });
  const all = await Promise.allSettled(Array.from({ length: 10 }, s.ask));
  assert.equal(all.filter((r) => r.status === "fulfilled").length, 9);
  assert.equal(s.calls(), 2);
  assert.equal(inFlight(), 0);
});

test("autre exercice : pas d'attente ; attente limitée dans le temps", async () => {
  const a = newFlight();
  assert.equal(a.join(["x"]), null);
  assert.equal(a.join(["x"]), null, "jamais bloqué par soi-même");
  const b = newFlight();
  assert.equal(b.join(["y"]), null);
  const c = newFlight();
  const t = Date.now();
  await c.join(["z", "x"], 30);
  assert.ok(Date.now() - t < 1000);
  a.release();
  a.release();
  assert.equal(c.join(["x"]), null);
  b.release();
  c.release();
  assert.equal(inFlight(), 0);
});
