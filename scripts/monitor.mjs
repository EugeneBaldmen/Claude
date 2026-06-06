import { appendFileSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { jobDir } from "./lib/tmpdir.mjs";

// Background-job progress, computed deterministically (CLAUDE.md: percent/rate/ETA are not
// eyeballed in latent space). State file is JSON: { title, processed, total, startedAt }.

/** @param {{title:string,processed:number,total:number,startedAt:number}} state */
export function progressLine(state, now = Date.now()) {
  const { title, processed, total, startedAt } = state;
  const pct = total > 0 ? (processed / total) * 100 : 0;
  const elapsedSec = Math.max((now - startedAt) / 1000, 0.001);
  const rate = processed / elapsedSec;
  const remaining = Math.max(total - processed, 0);
  const etaSec = rate > 0 ? remaining / rate : Infinity;
  const ts = new Date(now).toISOString();
  const eta = Number.isFinite(etaSec) ? `${etaSec.toFixed(0)}s` : "unknown";
  return `${ts} ${title} | ${pct.toFixed(1)}% | ETA ${eta} | ${processed}/${total} | ${rate.toFixed(2)}/s`;
}

export function emit(jobName, statePath) {
  const dir = jobDir(jobName);
  const state = JSON.parse(readFileSync(statePath, "utf8"));
  const line = progressLine(state);
  const logPath = join(dir, "progress.log");
  appendFileSync(logPath, line + "\n");
  console.log(line);
  return { line, logPath };
}

// CLI: node scripts/monitor.mjs <jobName> <stateFile.json>
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const [jobName, statePath] = process.argv.slice(2);
  if (!jobName || !statePath) {
    console.error("usage: node scripts/monitor.mjs <jobName> <stateFile.json>");
    process.exit(1);
  }
  const { logPath } = emit(jobName, statePath);
  console.log(`follow: tail -f ${logPath}`);
}
