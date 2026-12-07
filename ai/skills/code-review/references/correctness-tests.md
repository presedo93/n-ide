# Correctness and Tests Lens

Review the diff and its connected callers like the engineer who gets paged when
it fails. Every finding requires a concrete trigger case ("this input or state
leads to this wrong result"); drop vague worries.

## What to check

- `bug`: wrong result, crash, off-by-one, empty/zero/null/last-item edge case,
  timezone/rounding mismatch, swallowed error, wrong write ordering, missing
  rollback on partial failure, or callers broken by a signature/behavior change
  (grep callers via LSP or `rg`).
- `concurrency`: check-then-write races, shared mutable state across threads or
  processes, deadlocks, missing timeouts/cancellation, unclosed handles or
  unbounded memory growth.
- `perf`: query-per-item (N+1), O(n^2) on realistic input sizes, repeated
  expensive work inside hot loops, or blocking I/O on async event loops. Judge
  against the repository's expected load.
- `test-gap`: new or changed risky logic (branching, parsing, state machines,
  money, persistence, bug fixes) lacking a focused behavioral test that fails
  when the logic breaks. Prefer one sharp behavioral test over coverage padding.

## Scoring guide (1-5)

- **5**: Confirmed bug, crash, data loss/corruption or broken caller under
  normal usage.
- **4**: High-probability edge-case failure, race/resource leak under load, or
  risky changed logic with no behavioral test.
- **3**: Error-handling gap on secondary path or bounded performance waste.
- **2**: Non-critical edge-case test or minor micro-optimization.
- **1**: Informational note only.

## Output

Return each finding with `path/to/file:line`, tag (`bug`, `concurrency`, `perf`
or `test-gap`), concrete failing input/scenario, minimal fix and tentative 1-5
score (or `CLEAN` if none).
