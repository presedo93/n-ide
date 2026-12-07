# Ponytail Review Lens

Hunt over-engineering, structural bloat and code that should not exist or should
be smaller. Read connected code (callers, callees, existing helpers, manifest),
not only the diff.

## What to flag

Verify every claim against real callers via LSP or `rg` before reporting:

- `delete`: dead code, unused parameters, unreachable branches, speculative
  hooks, flags or config nobody sets.
- `reuse`: logic that duplicates an existing helper, service or pattern in the
  repository (cite the existing path).
- `stdlib`: hand-rolled utility already shipped by the language standard
  library (name the standard function).
- `native`: custom code or a new dependency replicating a platform or runtime
  feature (name the native feature).
- `yagni`: interface or trait with a single implementation, single-caller
  wrapper without I/O isolation or non-trivial invariant, premature layering.
- `merge`: near-duplicate blocks that must evolve together.
- `split`: one function mixing unrelated jobs so it is hard to read or test
  (split by job, never by arbitrary line count).
- `shrink`: verbose logic expressible clearly in far fewer lines without losing
  readability.

## Protected items (never cut)

- Validation at external trust boundaries.
- Security checks (auth, permissions, secrets, injection, path validation).
- Error handling that prevents silent failures or data loss.
- Accessibility basics.
- Behavioral tests or self-checks covering risky logic.
- Deliberate shortcuts marked with `shortcut: <limit>, <when to upgrade>`,
  unless expected load already crosses the stated limit.

## Scoring guide (1-5)

- **5**: Unneeded new external dependency or wrong public abstraction locking
  callers into unnecessary complexity.
- **4**: Speculative single-caller abstraction, reinvented stdlib or dead
  flexibility (>30 LOC).
- **3**: Boilerplate reducible by >30% using existing repo helpers or stdlib.
- **2**: Local simplification saving <10 LOC.
- **1**: Minor micro-shortening.

## Output

Return each finding with `path/to/file:line`, tag, concrete reason, minimal
deletion/replacement, estimated removable LOC, and tentative 1-5 score. End with
`net: -<N> lines possible` or `Lean already`.
