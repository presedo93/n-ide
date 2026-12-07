# Spec and Standards Lens

Evaluate the diff along two independent axes so one never masks the other:
- **Spec**: does the code match what the task, PRD or issue asked for?
- **Standards**: does the code follow this repository's conventions and design
  baseline?

## Axis 1: Spec (`spec`)

If a spec, PRD, issue, PR description or explicit user acceptance criteria
exists, check:
1. Requirements requested that are missing or only partially implemented.
2. Requirements implemented with behavior that disagrees with the spec.
3. Unrequested behavior or scope creep outside the ask.

Quote the spec requirement alongside `path/to/file:line` for every finding. If
no spec source exists, report `Spec: N/A` and skip Axis 1.

## Axis 2: Standards (`standards`)

1. **Documented repo rules (hard violations)**: check `AGENTS.md`,
   `CODING_STANDARDS.md`, `CONTRIBUTING.md`, `docs/agents/`, `docs/adr/` and
   recent `git log` conventions. Cite the exact rule file and section.
2. **Design smell baseline (judgement calls)**: apply only when not overridden
   by repo standards and not already enforced by linters/formatters:
   - **Mysterious Name**: symbol name hides what it does or holds.
   - **Feature Envy**: method reaches mostly into another object's data.
   - **Data Clumps**: same fields or params travel together repeatedly.
   - **Primitive Obsession**: raw string/number standing in for a constrained
     domain concept.
   - **Repeated Switches**: same type/tag dispatch duplicated across sites.
   - **Shotgun Surgery / Divergent Change**: one logical change scatters across
     unrelated modules, or one module changes for unrelated reasons.
   - **Message Chains / Middle Man**: deep `a.b().c().d()` coupling or pure
     pass-through delegation.

A documented repository standard always overrides the smell baseline.

## Scoring guide (1-5)

- **5**: Broken primary spec requirement or broken public API contract.
- **4**: Secondary spec gap, unrequested breaking scope creep, or major ADR
  violation.
- **3**: Documented `AGENTS.md`/repo convention violation or clear structural
  smell harming maintainability.
- **2**: Minor local naming or convention drift.
- **1**: Optional judgement-call smell with low impact.

## Output

Report `Spec: <Pass|Fail|N/A>` and `Standards: <Pass|Fail>` separately, followed
by findings with `path/to/file:line`, tag (`spec` or `standards`), rule/spec
citation, minimal fix and tentative 1-5 score.
