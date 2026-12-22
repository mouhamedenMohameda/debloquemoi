import { test } from "node:test";
import assert from "node:assert/strict";

const { clientIp }: typeof import("./client-ip") = await import(new URL("./client-ip.ts", import.meta.url).href);

test("adresse ajoutée par le proxy, pas celle inventée par le navigateur", () => {
  assert.equal(clientIp("41.188.0.1"), "41.188.0.1");
  assert.equal(clientIp("1.2.3.4, 41.188.0.1"), "41.188.0.1");
  assert.equal(clientIp("1.2.3.4,2001:db8::1 "), "2001:db8::1");
  assert.equal(clientIp(null), null);
  assert.equal(clientIp(""), null);
});
