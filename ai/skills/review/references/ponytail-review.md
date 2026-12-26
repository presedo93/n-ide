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
- **4** — Speculative single-caller abstraction, reinvented stdlib or dead
  flexibility (>30 LOC).
- **3** — Boilerplate reducible by >30% via repo helpers or stdlib.
- **2** — Local simplification saving <10 LOC.
- **1** — Minor micro-shortening.

Estimate removable lines per finding. End with `net: -<N> lines possible` or `Lean already`.
