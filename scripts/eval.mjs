import { readdirSync, existsSync, statSync } from "node:fs";
import { join, dirname, relative } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

// Periodic eval runner: discovers services/**/*.eval.js, awaits each run(), aggregates.
// Paid (LLM calls). Run before ship and nightly, not on commit.
const repoRoot = dirname(dirname(fileURLToPath(import.meta.url)));

function findEvals(dir) {
  const out = [];
  if (!existsSync(dir)) return out;
  for (const e of readdirSync(dir)) {
    const p = join(dir, e);
    if (statSync(p).isDirectory()) out.push(...findEvals(p));
    else if (e.endsWith(".eval.js")) out.push(p);
  }
  return out;
}

const files = findEvals(join(repoRoot, "services"));
if (files.length === 0) console.log("no evals found under services/");

let failed = 0;
for (const f of files) {
  const rel = relative(repoRoot, f);
  const mod = await import(pathToFileURL(f).href);
  if (typeof mod.run !== "function") { console.log(`SKIP ${rel} — no run() export`); continue; }
  const res = await mod.run();
  if (res.skipped) { console.log(`SKIP ${rel} — ${res.reason}`); continue; }
  if (!res.passed) failed++;
  console.log(`${res.passed ? "PASS" : "FAIL"} ${rel} — score ${res.score} (threshold ${res.threshold})`);
}
process.exit(failed > 0 ? 1 : 0);
