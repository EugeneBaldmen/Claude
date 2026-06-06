import { test } from "node:test";
import assert from "node:assert/strict";
import { complete } from "../index.js";
import { DEFAULT_MODEL, validateRequest } from "../../../contracts/llm.contract.js";

// Gate tests: deterministic, free, fast. The real CLI is never called here.

test("rejects empty prompt via contract", async () => {
  const r = await complete({ prompt: "" });
  assert.equal(r.ok, false);
  assert.match(r.error, /non-empty/);
});

test("uses the default model when none is given", async () => {
  const r = await complete({ prompt: "hi" }, { callClaude: async ({ model }) => `model=${model}` });
  assert.deepEqual(r, { ok: true, text: `model=${DEFAULT_MODEL}`, model: DEFAULT_MODEL });
});

test("honors an explicit model", async () => {
  const r = await complete({ prompt: "hi", model: "claude-haiku-4-5-20251001" }, { callClaude: async ({ model }) => model });
  assert.equal(r.model, "claude-haiku-4-5-20251001");
  assert.equal(r.text, "claude-haiku-4-5-20251001");
});

test("passes the system prompt through to the backend", async () => {
  let seen;
  await complete({ prompt: "hi", system: "be terse" }, { callClaude: async (a) => { seen = a.system; return "ok"; } });
  assert.equal(seen, "be terse");
});

test("surfaces backend failure as ok:false", async () => {
  const r = await complete({ prompt: "x" }, { callClaude: async () => { throw new Error("boom"); } });
  assert.deepEqual(r, { ok: false, error: "boom" });
});

test("contract rejects non-string system", () => {
  assert.match(validateRequest({ prompt: "x", system: 5 }), /system must be a string/);
});
