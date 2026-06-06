# services/llm

The one place the app talks to an LLM. Every other service calls this contract; none calls a hosted API directly (CLAUDE.md rule). Calls route through the local Claude Code CLI.

## Contract

`contracts/llm.contract.js`

```js
import { complete } from "../llm/index.js";
const res = await complete({ prompt: "summarize this", system: "be terse" });
// { ok: true, text: "...", model: "claude-opus-4-8" }  |  { ok: false, error: "..." }
```

## Binary resolution

`lib/claude-bin.js` finds the CLI in this order: `CLAUDE_BIN` env var, common install paths, then PATH. If it can't be found, `complete` returns `{ ok: false, error: "...set CLAUDE_BIN..." }`.

## Tests vs evals

- `tests/llm.test.js` — gate tests. Deterministic, free, the CLI is injected/mocked. Run on every commit.
- `evals/llm.eval.js` — periodic eval. Real CLI calls, has a pass threshold (0.8). Skips when no CLI is present.

```
node --test services/llm        # gate tests
node scripts/eval.mjs           # evals (all services)
```
