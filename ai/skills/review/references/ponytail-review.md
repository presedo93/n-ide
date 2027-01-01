# Ponytail Review Lens

Find over-engineering, structural bloat and removable or verbose code.
Read the diff, callers, callees, existing helpers and manifest.

## What to flag

Verify every claim against real callers via LSP or `rg` before reporting.

- `delete` — dead code, unused parameters, unreachable branches, speculative
  hooks, flags or config nobody sets.
- `reuse` — duplicated repo helper, service or pattern (cite existing path).
- `stdlib` — hand-rolled standard library utility (name the function).
- `native` — custom code or new dependency duplicating a platform or runtime
  feature (name it).
- `yagni` — single-implementation interface or trait, single-caller wrapper
  lacking I/O isolation or non-trivial invariant, premature layering.
- `merge` — near-duplicates that must evolve together.
- `split` — unrelated jobs making a function hard to read or test. Split by
  job, never line count.
- `shrink` — verbose logic equally clear in far fewer lines.
- `test-bloat` — redundant duplicate tests catching the same failure mode or
  exploratory probes left in product tests. Evaluate duplication by the
  distinct regressions detected, never similarity or line count.

## Protected items (never cut)

- External trust-boundary validation.
- Security checks (auth, permissions, secrets, injection, path validation).
- Error handling preventing silent failures or data loss.
- Accessibility basics.
- Behavioral tests or self-checks for risky logic.
- Deliberate `shortcut: <limit>, <when to upgrade>` shortcuts unless expected
  load already exceeds the stated limit.

## Scoring guide (1-5)

- **5** — Unneeded new external dependency or wrong public abstraction locking
  callers into needless complexity.
- **4** — Demonstrated substantial simplification preserving behavior,
  readability and safety, with a concrete replacement and evidence (e.g.
  equivalent existing helper, stdlib/native API, speculative single-caller
  abstraction, dead flexibility or redundant tests). Line savings alone are
  insufficient.
- **3** — Clear boilerplate or avoidable complexity reducible via repo helpers
  or stdlib (advisory).
- **2** — Minor local cleanup with limited clarity or maintenance gain
  (advisory).
- **1** — Micro-shortening with minimal clarity gain (advisory).

Estimate removable lines per finding. End with `net: -<N> lines possible` or `Lean already`.
