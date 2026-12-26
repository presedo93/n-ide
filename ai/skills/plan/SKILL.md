---
name: plan
description: >-
  Plan a feature or fix before implementation, or refine an existing
  verification contract. Write spec.md and verify.md in the task folder.
---

# Plan a change

1. Read project instructions, docs, local context, glossary and verification
   recipes. Inspect relevant callers, tests and task runners. Resolve facts
   yourself. Use `grilling` for open product decisions and `domain-modeling`
   when terminology conflicts or new concepts emerge. Skip settled questions.
2. Reuse the matching Scratch Task or allocate the next two-digit
   `.scratch/<NN>_<slug>/` (maximum + 1). Use `rendres:wt` to resolve the
   shared store in siblings. Keep the original request, constraints, acceptance
   criteria and implementation outline in `spec.md`. Preserve existing intent.
3. Put executable steps only in `verify.md` and link it from the spec. Reuse
   a sufficient plan. Before revising a plan with prior results, preserve the
   old plan and report together and invalidate stale acceptance per
   [Preserve attempts](../prove/SKILL.md#preserve-attempts). For each check record
   the harness, action, independently expected observation and evidence path.
   Link existing recipes as `[id](../VERIFICATION.md#id)`.
4. Cover a real success and a falsifiable negative case. Prefer reproducing
   bugs before the fix. Identify likely false positives, affected neighbors,
   prerequisites, permissions and cleanup. Consult the
   [harnesses](../prove/references/harnesses.md) for examples.

Return the plan to the caller. Stop for plan-only requests. Never run checks, start services or implement
during planning. In a read-only planning session return drafts in chat.
