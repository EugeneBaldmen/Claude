import { mkdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const repoRoot = dirname(dirname(dirname(fileURLToPath(import.meta.url)))); // scripts/lib/.. /..

// Cross-platform replacement for the CLAUDE.md /tmp/<job> convention.
// Windows has no /tmp, so jobs write under <repo>/tmp (gitignored). Override with JOBS_TMP.
export function jobDir(jobName) {
  if (!/^[A-Za-z0-9][A-Za-z0-9._-]*$/.test(jobName)) throw new Error(`invalid job name "${jobName}"`);
  const base = process.env.JOBS_TMP || join(repoRoot, "tmp");
  const dir = join(base, jobName);
  mkdirSync(dir, { recursive: true });
  return dir;
}
