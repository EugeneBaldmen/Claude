// Periodic eval for services/llm. Paid: it makes real calls through local Claude Code.
// Not run on commit. Skips (does not fail) when the CLI is absent so it runs anywhere.
import { complete } from "../index.js";
import { resolveClaudeBin } from "../lib/claude-bin.js";

const cases = [
  { prompt: "Reply with exactly the word: pong", check: (t) => /pong/i.test(t) },
  { prompt: "What is 2+2? Reply with only the number.", check: (t) => /\b4\b/.test(t) },
];

const THRESHOLD = 0.8;

export async function run() {
  if (!resolveClaudeBin()) {
    return { skipped: true, reason: "local Claude Code CLI not found (set CLAUDE_BIN)" };
  }
  let pass = 0;
  const results = [];
  for (const c of cases) {
    const r = await complete({ prompt: c.prompt });
    const ok = r.ok && c.check(r.text);
    if (ok) pass++;
    results.push({ prompt: c.prompt, ok, got: r.ok ? r.text : r.error });
  }
  const score = pass / cases.length;
  return { skipped: false, score, threshold: THRESHOLD, passed: score >= THRESHOLD, results };
}
