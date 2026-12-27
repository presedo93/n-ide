# Spec and Standards Lens

Assess the diff independently for **Spec** (task, PRD or issue requirements)
and **Standards** (repo conventions and design baseline).

## Axis 1: Spec (`spec`)

Check specs, PRDs, issues, PR descriptions and explicit user acceptance
criteria for missing or partial implementation, conflicting behavior and
unrequested scope or behavior.

Quote each violated requirement alongside `path/to/file:line`. Without a
spec source report `Spec: N/A` and skip Axis 1.

## Axis 2: Standards (`standards`)

1. Flag breaches of documented rules as hard violations. Check `AGENTS.md`,
   `CODING_STANDARDS.md`, `CONTRIBUTING.md`, `docs/` and recent `git log`
   conventions. Cite exact rule file and section.
2. Judge design smells only where repo standards do not override them and
   linters/formatters do not enforce them.
   - **Mysterious Name** — symbol hides purpose or contents.
   - **Feature Envy** — method mostly accesses another object's data.
   - **Data Clumps** — fields or parameters repeatedly travel together.
   - **Primitive Obsession** — raw string/number represents a constrained
     domain concept.
   - **Repeated Switches** — duplicated type/tag dispatch.
   - **Shotgun Surgery / Divergent Change** — one change spans unrelated
     modules or one module changes for unrelated reasons.
   - **Message Chains / Middle Man** — deep `a.b().c().d()` coupling or
     pure pass-through delegation.

## Scoring guide (1-5)

- **5** — Broken primary spec requirement or public API contract.
- **4** — Secondary spec gap, unrequested breaking scope creep or major ADR violation.
- **3** — Documented `AGENTS.md`/repo convention violation or clear structural
  smell harming maintainability.
- **2** — Minor local naming or convention drift.
- **1** — Optional low-impact judgment call on a smell.

Report `Spec: <Pass|Fail|N/A>` and `Standards: <Pass|Fail>` separately.
Tag findings `spec` or `standards` and cite the relevant rule.
