import { existsSync } from "node:fs";
import { join } from "node:path";
import { execFileSync } from "node:child_process";

// Resolve the local Claude Code CLI. Order: CLAUDE_BIN override, common installs, PATH.
// Returns the absolute path, or null if it cannot be found.
export function resolveClaudeBin() {
  if (process.env.CLAUDE_BIN && existsSync(process.env.CLAUDE_BIN)) return process.env.CLAUDE_BIN;

  const home = process.env.USERPROFILE || process.env.HOME || "";
  const candidates = [];
  if (process.platform === "win32") {
    const appdata = process.env.APPDATA || "";
    if (appdata) candidates.push(join(appdata, "npm", "claude.cmd"));
    if (home) candidates.push(join(home, ".local", "bin", "claude.exe"), join(home, ".local", "bin", "claude.cmd"));
  } else {
    if (home) candidates.push(join(home, ".local", "bin", "claude"));
    candidates.push("/usr/local/bin/claude", "/usr/bin/claude", "/opt/homebrew/bin/claude");
  }
  for (const c of candidates) if (existsSync(c)) return c;

  try {
    const cmd = process.platform === "win32" ? "where" : "which";
    const out = execFileSync(cmd, ["claude"], { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] })
      .split(/\r?\n/)[0]
      .trim();
    if (out && existsSync(out)) return out;
  } catch {
    // not on PATH
  }
  return null;
}
