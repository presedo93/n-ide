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

Keep reviewed files unchanged unless asked to apply fixes.

## Modes

- **Full panel (default)** runs all four lenses in parallel.
- **Single-lens mode** runs only the requested lens file (e.g.
  `ponytail-review`). Apply the same 1-5 rubric, including
  `net: -<N> lines possible` for Ponytail.

## Workflow

### 1. Pin scope and context

1. Resolve the target.
   - `uncommitted` (dirty tree default) uses `git diff HEAD` plus
     untracked sources (`git ls-files --others --exclude-standard`).
   - `staged` uses `git diff --cached`.
   - `branch` or fixed ref (default on a clean non-default branch) uses
     `git diff --merge-base <base>` and `git log <base>..HEAD --oneline`.
   - `PR` or `MR` uses `gh pr view` + `gh pr diff` or `glab mr view` + `glab mr diff`.
2. Exclude lockfiles and generated files. If the diff is empty, report it and stop.
3. Gather `AGENTS.md`, `CODING_STANDARDS.md`, `CONTRIBUTING.md`, `docs/`,
   `.scratch/CONTEXT.md` and any originating spec, PRD, issue or PR
   description once.

### 2. Run 4 blind read-only subagents in parallel

Spawn one isolated read-only subagent per active lens with fresh context,
diff target, changed file list, context paths and **only** its lens file.

1. **Ponytail Reviewer** — [ponytail-review.md](./references/ponytail-review.md)
2. **Spec & Standards Reviewer** — [spec-and-standards.md](./references/spec-and-standards.md)
3. **Correctness & Tests Reviewer** — [correctness-tests.md](./references/correctness-tests.md)
4. **Security & Boundaries Reviewer** — [security-bounds.md](./references/security-bounds.md)

Instruct every reviewer in either mode to inspect callers, callees and types
via LSP, `sem` or `rg`. Require `path/to/file:line`, tag, concrete failure
or cost, minimal fix, tentative 1-5 score and lens-specific details per
finding. Require `CLEAN` if none.

### 3. Judge and calibrate (main agent)

1. Verify `path/to/file:line` and caller context. Drop disproven claims and
   style notes enforced by formatters or linters. Cap unverified hypotheticals at 2.
2. Merge overlapping findings across lenses, combining tags and keeping the
   highest justified score.
3. When defensive layers or wrappers conflict with `ponytail-review` inlining
   or deletion, retain guards only for real trust boundaries, external I/O or
   proven failure modes. Otherwise favor Ponytail simplicity. Score a
   simplification at 4 only after verifying equivalent behavior, readability
   and safety with a concrete replacement and evidence; line savings alone are
   insufficient. Evaluate test removal by the distinct regressions caught.
4. Score each finding using this rubric.

| Score | Severity | Correctness / Spec / Security / Standards | Ponytail / Minimalism |
| ----- | -------- | ----------------------------------------- | --------------------- |
| 5 | Critical | Confirmed bug, crash, data loss, security flaw, broken spec requirement or broken public contract | Unneeded new external dependency or wrong public abstraction locking callers in |
| 4 | High | Likely edge-case failure, race/leak, risky logic without behavioral test, secondary spec gap | Demonstrated substantial simplification preserving behavior, readability and safety, with concrete replacement and evidence (line savings alone insufficient) |
| 3 | Medium | Error-handling gap, convention/ADR violation, bounded perf waste (N+1 or hot allocations) | Clear boilerplate or avoidable complexity reducible via existing helpers or stdlib (advisory) |
| 2 | Low | Minor readability tweak or non-critical edge test | Minor local cleanup (advisory) |
| 1 | Nit | Optional idiom or naming note not covered by linters | Micro-shortening with minimal clarity gain |

### 4. Report format

1. **Header**
   - `Revision:` reviewed HEAD and local changes.
   - `Verdict:` `BLOCKED` (any 5), `NEEDS ATTENTION` (any 4,
     `NEEDS_ATTENTION` under `rendres:run`) or `CLEAN` (all <= 3).
     Include counts per score.
   - `Axes:` `Spec: <Pass|Fail|N/A>` | `Standards: <Pass|Fail>`.
   - `Lean:` `net: -<N> lines possible` or `Lean already`.
2. **Findings** from score 5 down to 3, numbered continuously for requests
   like "fix 1 and 3".
   - `N. [Score/5] [tag] path/to/file:line - Short title`
   - **Why** — concrete failure, spec mismatch or complexity cost (1-2 lines).
   - **Fix** — minimal replacement or deletion.
3. **Scores 1-2** get one short bullet each. Above 5 items give only the
   count unless the user requested `--all`.
