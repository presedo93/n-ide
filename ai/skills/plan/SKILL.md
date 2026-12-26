---
name: plan
description: >-
  Plan a feature or fix before implementation, or refine an existing
  verification contract. Write spec.md and verify.md in the task folder.
---

# Plan a change

1. Read project instructions, docs, local context, glossary and verification
   recipes. Inspect relevant callers, tests and task runners. Resolve facts
   yourself. Use `grilling` for unsettled product decisions and `domain-modeling`
   for conflicting terms or new concepts. Skip settled questions.
2. In siblings, locate the shared store via `rendres:wt`. Reuse the matching
   Scratch Task or create `.scratch/<NN>_<slug>/` (two digits, maximum + 1).
   Preserve intent, original request, constraints, acceptance criteria and
   implementation outline in `spec.md`.
3. Link the spec to `verify.md`, the sole home for executable steps. Reuse
   sufficient plans. Before revising one with results, archive plan and report
   together and invalidate stale acceptance per
   [Preserve attempts](../prove/SKILL.md#preserve-attempts).
   List each check's harness, action, independent expectation and evidence path.
   Link existing recipes as `[id](../VERIFICATION.md#id)`.
4. Include real success and falsifiable negative cases. Prefer reproducing bugs
   before fixing. Identify likely false positives, affected neighbors,
   prerequisites, permissions and cleanup. See
   [harnesses](../prove/references/harnesses.md) for examples.

Return the plan to the caller (drafts in chat if read-only). Stop for plan-only
requests. Never run checks, start services or implement while planning.
