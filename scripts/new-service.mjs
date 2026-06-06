import { readdirSync, statSync, readFileSync, writeFileSync, mkdirSync, existsSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const repoRoot = dirname(dirname(fileURLToPath(import.meta.url)));
const TEMPLATE = join(repoRoot, "templates", "service");

// Scaffold a new self-contained service from templates/service. This is the "third time is a
// command" rule made real: every service gets the same code/tests/evals/README/contract shape.
export function createService(name, { root = repoRoot } = {}) {
  if (!/^[a-z][a-z0-9-]*$/.test(name)) {
    throw new Error(`invalid service name "${name}" (use lowercase letters, digits, hyphens)`);
  }
  const dest = join(root, "services", name);
  if (existsSync(dest)) throw new Error(`service already exists: services/${name}`);
  copyTemplate(TEMPLATE, dest, name);
  return dest;
}

function copyTemplate(src, dest, name) {
  mkdirSync(dest, { recursive: true });
  for (const entry of readdirSync(src)) {
    const from = join(src, entry);
    const to = join(dest, entry.replace(/__service__/g, name));
    if (statSync(from).isDirectory()) copyTemplate(from, to, name);
    else writeFileSync(to, readFileSync(from, "utf8").replace(/\{\{service\}\}/g, name));
  }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const name = process.argv[2];
  if (!name) { console.error("usage: node scripts/new-service.mjs <service-name>"); process.exit(1); }
  const dest = createService(name);
  console.log(`created services/${name}`);
  console.log(`next: node --test services/${name}`);
}
