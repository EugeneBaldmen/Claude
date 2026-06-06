import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, existsSync, readFileSync, rmSync, cpSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { createService } from "../new-service.mjs";
import { progressLine } from "../monitor.mjs";
import { jobDir } from "../lib/tmpdir.mjs";

const repoRoot = dirname(dirname(dirname(fileURLToPath(import.meta.url))));

// Give createService a sandbox that has the real templates/ but a throwaway services/.
function sandbox() {
  const dir = mkdtempSync(join(tmpdir(), "scaffold-"));
  cpSync(join(repoRoot, "templates"), join(dir, "templates"), { recursive: true });
  return dir;
}

test("createService rejects invalid names", () => {
  assert.throws(() => createService("Bad Name"), /invalid service name/);
  assert.throws(() => createService("1bad"), /invalid service name/);
});

test("createService scaffolds code, tests, evals with placeholders replaced", () => {
  const root = sandbox();
  try {
    const dest = createService("widget", { root });
    assert.ok(existsSync(join(dest, "index.js")));
    assert.ok(existsSync(join(dest, "tests", "index.test.js")));
    assert.ok(existsSync(join(dest, "evals", "index.eval.js")));
    const idx = readFileSync(join(dest, "index.js"), "utf8");
    assert.match(idx, /widget/);
    assert.ok(!idx.includes("{{service}}"), "placeholders must be replaced");
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test("createService refuses to overwrite an existing service", () => {
  const root = sandbox();
  try {
    createService("dup", { root });
    assert.throws(() => createService("dup", { root }), /already exists/);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test("progressLine computes pct, rate, eta deterministically", () => {
  const state = { title: "BACKFILL", processed: 50, total: 100, startedAt: 0 };
  const line = progressLine(state, 10_000); // 10s elapsed, 50/10 = 5/s, 50 left -> 10s eta
  assert.match(line, /BACKFILL/);
  assert.match(line, /50\.0%/);
  assert.match(line, /ETA 10s/);
  assert.match(line, /5\.00\/s/);
  assert.equal(line, progressLine(state, 10_000)); // same input, same output
});

test("progressLine reports unknown eta before any progress", () => {
  const line = progressLine({ title: "X", processed: 0, total: 100, startedAt: 0 }, 5_000);
  assert.match(line, /ETA unknown/);
});

test("jobDir rejects path-traversal job names", () => {
  assert.throws(() => jobDir("../evil"), /invalid job name/);
});
