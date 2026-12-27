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
10× speedup inquiry. Keeping current code is valid.

## Set the boundary

Honor the user's scope and focus, from function to repository.
`$rendres:challenge src/parser can we halve allocations?` limits proposals
to the parser. Without a target, inspect staged, unstaged and relevant new
files. If none, diff the branch from the default branch's merge base.
If scope is missing or ambiguous, ask and wait.

Start with current code. Consult callers, contracts and history as needed.
Keep experiments and recommendations in scope. Explicitly question
requirements and flag behavior changes. Leave production untouched until
selection. Use existing tools. Ask before adding dependencies.

## Investigate

1. Pin revision and local changes. Trace observable behavior, errors, side
   effects, constraints, costs and implicit invariants. Specify what would
   refute each invariant.
2. Use [the challenge catalog](references/challenges.md) to frame questions.
   Add language, workload and domain questions. Prioritize the user's
   question and highest plausible gains.
3. Apply relevant [investigation methods](references/investigation.md).
   Size the team to scope (at most 20 agents total). Give independent agents
   distinct hypotheses, a common baseline and separate temporary workspaces
   when available. Only the coordinator reports.
4. Before recommending promising results, give a fresh reviewer the contract,
   candidate and reproduction steps to challenge them. Check for lost behavior,
   shifted costs and measurement bias. If alone, run a separate adversarial pass
   and disclose the lack of independent review.
5. Pursue leads that could materially change recommendations. Stop at
   diminishing returns, exhausted leads or the agreed budget. Never sacrifice
   correctness, safety or maintainability for a target.

## Report and pause

Write `challenge.md` in a new `.scratch/NN_challenge_<scope>/` (snake_case,
maximum plus one, padded to two digits). Use the repository root in standalone clones.
In siblings verify `.scratch` links to `../<primary-folder>/.scratch`.
Create only missing entries. Preserve conflicts and stop before using a
conflicting store. Never stage scratch files.

Record scope, baseline, contracts, relevant questions, invariants, findings
and coverage gaps. Cite `file:line`. Keep only supporting reproductions in
`experiments/`, `evidence/` or `counterexamples/`. Exclude failed experiments
and rejected alternatives from both store and report. Label every claim.

- **PROVEN** — Formal derivation under explicit assumptions.
- **MEASURED** — Reproducible observation limited to tested conditions.
- **REFUTED** — Valid counterexample or decisive contradictory evidence.
- **INCONCLUSIVE** — Evidence cannot settle the claim.

Summarize in chat and link the report. Rank supported opportunities by
impact, confidence, effort and risk. Explain dependencies, conflicts and
overlapping benefits. Separate contract changes from equivalent improvements.
If none qualify, explain search limits. Otherwise number the options and
await explicit selection and approval of any behavior changes before
implementing.
