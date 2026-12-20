---
name: challenge
description: >-
  Investigate ambitious improvements to existing code through isolated
  experiments, proofs and counterexamples. Rank supported changes before
  implementation. Only on explicit invocation of $rendres:challenge,
  /rendres:challenge or the equivalent short name.
disable-model-invocation: true
---

# Challenge

Treat extreme goals as questions. A reproducible 30% gain can answer a
request to investigate a 10× speedup. Keeping the current code is valid.

## Set the boundary

Honor the user's scope and focus, from one function to an entire repository.
For example, `$rendres:challenge src/parser can we halve allocations?` limits
proposals to the parser. Without a target, inspect the current change
(staged, unstaged and relevant new files, otherwise the branch diff from
the default branch's merge base). If absent or ambiguous, ask and wait.

Start from the existing implementation. Read callers, contracts and history
as needed, but keep experiments and recommendations within scope. Question
requirements explicitly and flag any proposal that would change behavior.
Keep production files untouched until selection. Use existing tools and
ask before adding dependencies.

## Investigate

1. Pin the revision and local changes. Trace observable behavior, errors,
   side effects, constraints, implicit invariants and current costs. Identify
   what would disprove each suspected invariant.
2. Use [the challenge catalog](references/challenges.md) to generate relevant
   questions. Add challenges specific to the language, workload and domain.
   Prioritize the user's question and the highest plausible gains.
3. Follow the relevant [investigation methods](references/investigation.md).
   Give independent agents distinct hypotheses, the same baseline and
   separate temporary workspaces when available. Choose the team by scope,
   up to 20 agents total. Keep reporting with the coordinator.
4. Have a fresh reviewer try to break promising results before recommending
   them. Provide the contract, candidate and reproduction steps. Check for
   lost behavior, displaced costs and measurement bias. If working alone,
   make a separate adversarial pass and disclose the lack of independent review.
5. Follow new leads while they could materially change the recommendation.
   Stop at diminishing returns, exhausted leads or the agreed budget.
   Never trade away correctness, safety or maintainability to hit a target.

## Report and pause

Write `challenge.md` in a new `.scratch/NN_challenge_<scope>/` using snake_case
and the next two-digit number (maximum plus one). Use the repository root in
standalone clones. In a sibling worktree, verify that `.scratch` links to
`../<primary-folder>/.scratch`. Create missing entries only, preserving
conflicts and stopping before using a conflicting store. Never stage scratch
files.

Record scope, baseline, contracts, relevant questions, invariants, findings
and coverage gaps. Cite source locations as `file:line`. Label each claim
using the evidence rules below. Retain only supporting reproductions in
`experiments/`, `evidence/` or `counterexamples/` as needed. Leave failed
experiments and rejected alternatives out of the store and report.

- **PROVEN** — Formal derivation under explicit assumptions.
- **MEASURED** — Reproducible observation limited to tested conditions.
- **REFUTED** — A valid counterexample or decisive contradictory evidence.
- **INCONCLUSIVE** — Evidence cannot settle the claim.

Summarize in chat and link the report. Rank supported opportunities by
impact, confidence, effort and risk. Explain dependencies, conflicts and
overlapping benefits. Separate contract changes from equivalent improvements.
If none qualify, explain the limits of the search. Otherwise offer numbered
choices and wait for explicit selection before implementing any change,
including approval for any altered behavior.
