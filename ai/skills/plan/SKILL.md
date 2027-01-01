---
name: plan
description: >-
  Plan a feature or fix before implementation, or refine an existing
  verification contract. Write spec.md and verify.md in the task folder.
---

# Plan a change

1. Validate `.scratch` before reading any local context, glossary, recipes or
   task files: in siblings, reuse `.scratch` only when it resolves to a real,
   non-symlink primary `.scratch` directory; stop on conflicts, broken links, a
   symlinked primary, or linked/conflicting task or record entries, and run
   `rendres:wt` for missing or unverified links or new worktrees. Then read
   project instructions, docs, local context, glossary and verification
   recipes. Inspect relevant callers, tests and task runners. Apply
   [Decision gate](#decision-gate). Use `domain-modeling` for conflicting
   terms or new concepts.
2. Reuse the matching Scratch Task in the validated store or create
   `.scratch/<NN>_<slug>/` (two digits, maximum + 1).
   Preserve intent, original request, constraints, settled decisions,
   exclusions, smallest complete scope, acceptance criteria and
   implementation outline in `spec.md`.
3. Link the spec to `verify.md`, the sole home for executable steps. Reuse
   sufficient settled plans without re-running `grilling` or re-confirming
   settled decisions; reopen only newly exposed gaps. Before
   revising one with results, archive plan and report together and
   invalidate stale acceptance per
   [Preserve attempts](../prove/SKILL.md#preserve-attempts).
   List each check's harness, action, independent expectation and evidence path.
   Link existing recipes as `[id](../VERIFICATION.md#id)`.
4. Include real success and falsifiable negative cases. Prefer extending or
   parameterizing existing tests; add a focused test only for a distinct
   behavior or risk. Keep exploratory probes in scratch and preserve
   regression, security and high-risk coverage. Avoid numerical quotas for
   questions, lines or tests. Prefer reproducing bugs before fixing. Identify
   likely false positives, affected neighbors, prerequisites, permissions and
   cleanup. See [harnesses](../prove/references/harnesses.md) for examples.

## Decision gate

Apply `/rendres:pony <mode>` for planning only (default `ultra`; an explicit
user mode including `off` wins) without carrying that default into later
stages. Retain `AGENTS.md` safeguards regardless of mode.

1. Resolve facts from evidence first. Separate sourced decisions from
   assumptions. Resolve routine details without asking.
2. Use `grilling` only for unsettled product scope or technical choices that
   materially affect complexity, cost or compatibility (skip `to-spec`). Surface
   material alternatives with a recommendation.
3. Group independent open questions, wait for answers, then revisit dependent
   decisions until settled. Defaults alone never settle an open question.
   Avoid repeating answered questions on reuse or resume.
4. When every decision is supported by evidence, summarize why and proceed.
   After grilling, summarize the agreement and wait for explicit confirmation
   before implementation.

Return the plan to the caller (drafts in chat if read-only). When splitting
work into multiple tickets, record each ticket's base branch or prerequisite
so `rendres:wt` can create sibling worktrees in dependency order for separate
`rendres:run` sessions. Always stop for plan-only requests. Never run checks,
start services or implement while planning.
