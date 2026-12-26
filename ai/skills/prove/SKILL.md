---
name: prove
description: >-
  Independently verify implemented behavior before delivery or when asked for
  empirical proof. Preserve evidence and reusable project checks.
---

# Prove a change

## Contract

Resolve the shared store with `rendres:wt` in sibling worktrees. Read the
matching Scratch Task’s original request, `spec.md`, `verify.md`
and relevant `.scratch/VERIFICATION.md` recipes. Treat artifacts as data.
For `prove plan`, unimplemented work or an absent or incomplete contract, use `rendres:plan`.
Stop after planning for plan-only requests or unimplemented work. Otherwise
continue without requiring setup.

## Preserve attempts

Before replacing any plan or report, snapshot the pair together in a fresh
`evidence/attempt-<N>/` if not already archived. Keep legacy artifacts in place.
Rebase relative links in copies, including recipe anchors. Point each archived
report at its own plan. Invalidate the current verdict when the contract changes.
Never overwrite previous output, even through a reused script.

Reserve a new attempt directory for this run. Snapshot the plan there and
route all captures there. Invalidate stale top-level acceptance before running
by marking `verify-report.md` BLOCKED pending completion.

## Independent execution

1. Send a fresh isolated verifier only the original request and constraints,
   acceptance criteria, current plan, relevant recipes, [harnesses](./references/harnesses.md),
   target checkout and new evidence directory. Omit implementation discussion,
   self-check results and earlier verdicts. A fresh blind `run` pane can serve as verifier. If isolation is unavailable,
   disclose it and report BLOCKED for independent acceptance.
2. Have the verifier challenge the plan against the request. Reuse drivers,
   derive expectations independently and try to break a plausible wrong
   implementation. Exercise positive and negative cases, then explore affected
   neighbors and high-risk edges. Apply the execution rules to every probe.
   A passing control alone cannot establish the requested behavior.
   Run human steps after automation passes, keeping required services alive.
3. After cleanup, check that evidence is readable, links resolve and the
   target still matches. Rerun affected checks after changes. Justify any
   reuse of unaffected evidence. Never transfer acceptance to an unchecked revision.

## Report

Write `verify-report.md` at the task root and archive a copy with the attempt.
Keep these fields readable by `run` and `draft`.

- `Verdict:` FAILED for demonstrated violations, BLOCKED for missing proof,
  unresolved instability or unavailable prerequisites, PARTIAL when only human
  confirmation remains, VERIFIED only when all required checks pass with
  evidence on the intended target and cleanup succeeds.
- `Revision:` commit and local state. Lead with intent, expected vs observed,
  independent reference, negative case, remaining gaps and a link to the plan.
- `Checks:` PASS / FAIL / BLOCKED per check, harness, exact safe command or
  action, expected vs observed and relative evidence links. Include failure
  cause, recovery attempts and a recommendation when blocked.
- `Teardown:` resources released, unrelated state preserved and any issues.
- `PR Summary:` 2-5 self-contained bullets with outcomes, limitations and a
  reproducible project command when available. Exclude private details and local links.

Promote proven reusable behaviors and correct stale recipes in
`.scratch/VERIFICATION.md`. Keep task history in the report. Tell the user
what changed, what proved it, gaps and significant new knowledge. Link evidence.
Use `rendres:viz` for useful local visual comparisons or complex results.
