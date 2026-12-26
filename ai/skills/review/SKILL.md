---
name: review
description: >-
  Runs a multi-lens code review using parallel isolated subagents (ponytail
  minimalism, spec and repo standards, correctness and tests, security and
  trust boundaries) and scores verified findings from 1 to 5 (5 = most
  critical). Use whenever the user asks to review code, uncommitted or staged
  diffs, a branch, or a PR/MR, or invokes rendres:review or ponytail-review.
---

# Multi-Lens Code Review

Read-only review of code changes using parallel blind subagents and a calibrated
1-5 severity rubric. Keep the reviewed files unchanged unless asked to apply fixes.

## Modes

- **Full panel (default)**: launch all 4 lenses in parallel via isolated
  read-only subagents.
- **Single-lens mode**: when the user asks for one lens only (for example
  `ponytail-review`), run only that reference file and still apply the 1-5
  rubric (plus `net: -<N> lines possible` for Ponytail).

## Workflow

### 1. Pin scope and context

1. Resolve the review target:
   - `uncommitted` (default when the working tree is dirty): `git diff HEAD`
     plus untracked source files (`git ls-files --others --exclude-standard`).
   - `staged`: `git diff --cached`.
   - `branch` or fixed ref (default when clean on a non-default branch):
     `git diff --merge-base <base>` and `git log <base>..HEAD --oneline`.
   - `PR` or `MR`: `gh pr view` + `gh pr diff`, or `glab mr view` + `glab mr diff`.
2. Exclude lockfiles and generated files. If the diff is empty, report the empty scope and stop.
3. Gather repository context once: `AGENTS.md`, `CODING_STANDARDS.md`,
   `CONTRIBUTING.md`, `docs/`, `.scratch/CONTEXT.md`, and
   any originating spec, PRD, issue or PR description.

### 2. Run 4 blind read-only subagents in parallel

In full-panel mode, spawn four read-only subagents with fresh contexts.
In single-lens mode, use only the selected reviewer. Pass each subagent the diff target, changed file list,
gathered context paths, and **only** its assigned lens file:

1. **Ponytail Reviewer**: [ponytail-review.md](./references/ponytail-review.md)
2. **Spec & Standards Reviewer**: [spec-and-standards.md](./references/spec-and-standards.md)
3. **Correctness & Tests Reviewer**: [correctness-tests.md](./references/correctness-tests.md)
4. **Security & Boundaries Reviewer**: [security-bounds.md](./references/security-bounds.md)

Pass this instruction to every reviewer, including in single-lens mode.
Inspect connected callers, callees and types via LSP, `sem` or `rg`. For each
finding give `path/to/file:line`, a tag, the concrete failure or cost, a minimal
fix and a tentative 1-5 score. Report `CLEAN` if none. Include the extra
details required by the assigned lens.

### 3. Judge and calibrate (main agent)

1. **Evidence gate**: verify `path/to/file:line` and caller context. Drop
   disproven claims and style notes already enforced by formatters or linters.
   Cap unverified hypotheticals at score 2.
2. **Deduplicate**: merge overlapping findings across lenses, keep combined
   tags and the highest justified score.
3. **Arbitrate conflicts**: when another lens proposes adding defensive layers
   or wrappers while `ponytail-review` proposes inlining or deleting, keep
   guards only at real trust boundaries, external I/O or proven failure modes;
   otherwise favor Ponytail simplicity.
4. **Score 1-5 using this rubric**:

| Score | Severity | Correctness / Spec / Security / Standards | Ponytail / Minimalism |
| ----- | -------- | ----------------------------------------- | --------------------- |
| 5 | Critical | Confirmed bug, crash, data loss, security flaw, broken spec requirement or broken public contract | Unneeded new external dependency or wrong public abstraction locking callers in |
| 4 | High | Likely edge-case failure, race/leak, risky logic without behavioral test, secondary spec gap | Speculative single-caller abstraction, reinvented stdlib, dead flexibility (>30 LOC) |
| 3 | Medium | Error-handling gap, convention/ADR violation, bounded perf waste (N+1 or hot allocations) | Boilerplate reducible by >30% via existing helpers or stdlib |
| 2 | Low | Minor readability tweak or non-critical edge test | Small local simplification (<10 LOC saved) |
| 1 | Nit | Optional idiom or naming note not covered by linters | Micro-shortening with minimal clarity gain |

### 4. Report format

1. **Header**:
   - `Revision:` reviewed HEAD and local changes.
   - `Verdict:` `BLOCKED` (any score 5), `NEEDS ATTENTION` (any score 4, `NEEDS_ATTENTION` under `rendres:run`), or
     `CLEAN` (all scores <= 3), with counts per score.
   - `Axes:` `Spec: <Pass|Fail|N/A>` | `Standards: <Pass|Fail>`.
   - `Lean:` `net: -<N> lines possible` (or `Lean already`).
2. **Detailed findings (Score 5 down to 3)**, numbered continuously so the user
   can say "fix 1 and 3":
   - `N. [Score/5] [tag] path/to/file:line - Short title`
   - **Why**: concrete failure mode, spec mismatch or complexity cost (1-2 lines).
   - **Fix**: minimal replacement or deletion.
3. **Low-severity summary (Score 1-2)**: collapse to 1 short bullet per item
   (or a single count if more than 5 items, unless the user requested `--all`).
