# services/{{service}}

One concern, one directory. Owns its code, tests, evals, contract, and config. Talks to other services only through contracts.

## Layout

- `index.js` — the service.
- `contract.js` — local input/output shape. Shared contracts live in `/contracts`.
- `tests/` — gate tests (deterministic, free, `<2s`). Run on every commit.
- `evals/` — periodic evals (paid, threshold-gated). Run before ship and nightly.

## Run

```
node --test services/{{service}}     # gate tests
node scripts/eval.mjs                # evals (all services)
```
