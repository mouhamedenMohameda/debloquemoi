import { test } from "node:test";
import assert from "node:assert/strict";

const { aiError }: typeof import("./ai-error") = await import(new URL("./ai-error.ts", import.meta.url).href);

test("quota atteint : « réessaie dans une minute », sans détail du compte", () => {
  const e = Object.assign(new Error("429 Rate limit reached in organization `org_123`"), { status: 429 });
  for (const ar of [true, false]) {
    const r = aiError(e, ar);
    assert.equal(r.code, "ai_busy");
    assert.equal(r.status, 503);
    assert.doesNotMatch(r.error, /org_|Rate limit|Groq/);
  }
});

test("autre panne", () => {
  assert.equal(aiError(new Error("socket hang up"), false).code, "ai_error");
  assert.equal(aiError(null, true).status, 502);
});
