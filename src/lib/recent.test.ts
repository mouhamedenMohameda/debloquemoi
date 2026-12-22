import { test } from "node:test";
import assert from "node:assert/strict";

const { createRecent }: typeof import("./recent") = await import(new URL("./recent.ts", import.meta.url).href);
const pause = (ms: number) => new Promise((r) => setTimeout(r, ms));

test("photo renvoyée pendant ou après la lecture : un seul travail", async () => {
  let now = 0;
  let n = 0;
  const run = createRecent<string>({ ttlMs: 100, max: 10, keep: () => true, now: () => now });
  const work = async () => (await pause(5), `texte ${++n}`);
  const [a, b] = await Promise.all([run("p", work), run("p", work)]);
  assert.deepEqual([a, b], [{ value: "texte 1", reused: false }, { value: "texte 1", reused: true }]);
  now = 99;
  assert.equal((await run("p", work)).reused, true);
  assert.equal((await run("autre", work)).value, "texte 2");
  now = 100;
  assert.deepEqual(await run("p", work), { value: "texte 3", reused: false });
});

test("un échec n'est pas gardé, celui qui attendait réessaie", async () => {
  let n = 0;
  const run = createRecent<string | number>({ ttlMs: 1000, max: 10, keep: (v) => typeof v === "string" });
  const work = async () => (await pause(5), ++n === 1 ? 500 : "ok");
  const [a, b] = await Promise.all([run("p", work), run("p", work)]);
  assert.deepEqual([a.value, b.value, b.reused], [500, "ok", false]);
  const boom = createRecent<string>({ ttlMs: 1000, max: 10, keep: () => true });
  await assert.rejects(boom("p", async () => { throw new Error("x"); }));
  assert.equal((await boom("p", async () => "ok")).value, "ok");
});

test("mémoire limitée : les plus anciens partent", async () => {
  const run = createRecent<string>({ ttlMs: 1000, max: 2, keep: () => true });
  for (const k of ["a", "b", "c"]) await run(k, async () => k);
  assert.equal((await run("c", async () => "x")).reused, true);
  assert.equal((await run("a", async () => "x")).reused, false);
});
