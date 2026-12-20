---
name: pony
description: >-
  Adjusts Ponytail minimalism intensity (ultra, full, lite, off) for the current
  session to challenge requirements aggressively or tune code-minimization
  strictness. Use when the user invokes rendres:pony or asks to challenge whether a
  feature, dependency or abstraction needs to exist.
---

# Ponytail Intensity Modes

The baseline Ponytail ladder is always active via `AGENTS.md`. Use this skill
only to switch session strictness (`/rendres:pony [ultra|full|lite|off]`).

## Levels

| Level | Behavior |
| ----- | -------- |
| **ultra** | Challenge the premise before writing code. Push back on features, abstractions, flags or dependencies whose payoff is unverified. Propose deleting code, doing nothing or solving 90% of the real problem in a fraction of the lines. Wait for confirmation before building contested scope. |
| **full** | Enforce every rung of the Ponytail ladder strictly and produce the smallest complete diff. Include 1 concise line inside the reply body noting any deliberate scope omission or risk. |
| **lite** | Build what was asked with minimal code and name a smaller alternative in 1 line when one exists. |
| **off** | Suspend `ultra` pushback for exploratory prototyping while keeping `AGENTS.md` safety, testing and code quality rules intact. |

## Boundaries

- Never replace or omit the required `AGENTS.md` chat header or footer format.
- Never cut trust-boundary validation, security checks, data-loss error handling,
  accessibility basics or behavioral tests for risky logic.
- Mark deliberate shortcuts with a one-line comment:
  `shortcut: <known limit>, <when to upgrade>`.
- Persists for the session until switched or stopped (`stop pony`,
  `normal mode`, `/rendres:pony off`).
