# Correctness and Tests Lens

Review the diff and callers as the on-call engineer. Require a concrete
trigger ("this input or state leads to this wrong result").
Drop vague concerns.

## What to check

- `bug` — wrong result, crash, off-by-one, empty/zero/null/last-item errors,
  timezone/rounding mismatch, swallowed error, misordered writes, missing
  rollback after partial failure or signature/behavior changes breaking
  callers (check via LSP or `rg`).
- `concurrency` — check-then-write races, mutable state shared across threads
  or processes, deadlocks, missing timeouts/cancellation, leaked handles or
  unbounded memory growth.
- `perf` — at expected repo load, query per item (N+1), O(n^2) on realistic
  inputs, repeated costly work in hot loops or blocking I/O on async event loops.
- `test-gap` — new or changed risky logic (branches, parsing, state machines,
  money, persistence, bug fixes) without a focused behavioral test that fails
  on regression. Prefer extending or parameterizing existing coverage over
  adding redundant cases; never flag missing coverage padding.

## Scoring guide (1-5)

- **5** — Confirmed bug, crash, data loss/corruption or broken caller in normal use.
- **4** — Likely edge failure, race/leak under load or risky changed logic
  without behavioral tests.
- **3** — Secondary error-handling gap or bounded performance waste.
- **2** — Non-critical edge test or minor micro-optimization.
- **1** — Informational only.

Tag findings `bug`, `concurrency`, `perf` or `test-gap` and give a failing scenario.
