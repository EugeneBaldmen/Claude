# Project scaffold

A project-agnostic skeleton built to the rules in [CLAUDE.md](CLAUDE.md): services-first, parallel-friendly, tests + evals in every change, LLM access routed through local Claude Code. Vanilla Node, zero dependencies, built-in test runner.

## Layout

```
contracts/        typed boundaries between services (import from both sides)
services/         one concern per directory; each owns code, tests, evals, README
  llm/            the only path to an LLM — shells out to local Claude Code
scripts/          glue: scaffolder, test/eval runners, background-job monitor
templates/        the template a new service is stamped from
tmp/              background-job logs/snapshots/reports (gitignored)
```

Top level holds glue only. Business logic lives in a service.

## Daily commands

```
npm test                              # gate tests across all services + scripts
npm run eval                          # periodic evals (paid; skips LLM evals if no CLI)
npm run new <service-name>            # scaffold services/<name> from the template
node scripts/monitor.mjs <job> <state.json>   # emit a deterministic progress line
```

`npm test` is the gate lane: deterministic, free, fast. `npm run eval` is the quality lane: paid, threshold-gated, run before ship and nightly.

## Add a service

```
npm run new billing
node --test services/billing
```

You get `index.js`, `contract.js`, `tests/`, `evals/`, and a README, all with the service name filled in. Two Claude sessions can work in two different services without colliding — coordinate only at the `contracts/` boundary.

## LLM access

Call `services/llm` via its contract; never hit a hosted API directly.

```js
import { complete } from "./services/llm/index.js";
const res = await complete({ prompt: "summarize this", system: "be terse" });
```

It resolves the local Claude Code binary via `CLAUDE_BIN`, then common install paths, then PATH. Set `CLAUDE_BIN` if it isn't found.

## Background jobs

`scripts/monitor.mjs` turns a JSON state file (`{ title, processed, total, startedAt }`) into a timestamped progress line with percent / rate / ETA, computed deterministically, and appends it to `tmp/<job>/progress.log`. On Windows there is no `/tmp`, so jobs write under `tmp/` (override with the `JOBS_TMP` env var).

## Pre-commit hook

```
git config core.hooksPath .githooks
```

Runs the gate tests before each commit and blocks on failure.
