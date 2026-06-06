import { test } from "node:test";
import assert from "node:assert/strict";
import { handle } from "../index.js";

// Gate tests for {{service}}: deterministic, free, fast. Run on every commit.

test("{{service}} handles input", () => {
  const r = handle("ping");
  assert.equal(r.ok, true);
  assert.equal(r.service, "{{service}}");
  assert.equal(r.echo, "ping");
});
