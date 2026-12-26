---
name: pony
description: >-
  Adjusts Ponytail minimalism intensity (ultra, full, lite, off) for the current
  session to challenge requirements aggressively or tune code-minimization
  strictness. Use when the user invokes rendres:pony or asks to challenge whether a
  feature, dependency or abstraction needs to exist.
---

# Ponytail Intensity Modes

`AGENTS.md` always enforces the baseline ladder. Only adjust session strictness
with `/rendres:pony [ultra|full|lite|off]`.

## Levels

| Level | Behavior |
| ----- | -------- |
| **ultra** | Before coding, challenge the premise and any feature, abstraction, flag or dependency with unproven payoff. Suggest deletion, doing nothing or solving 90% of the real problem in far fewer lines. Await confirmation on contested scope. |
| **full** | Enforce every rung strictly. Produce the smallest complete diff. Note deliberate omissions or risks in 1 short line within the reply body. |
| **lite** | Implement the request minimally. Name a smaller alternative in 1 line if available. |
| **off** | Suspend `ultra` pushback for exploratory prototypes. Retain `AGENTS.md` safety, testing and quality rules. |

## Boundaries

- Preserve the required `AGENTS.md` chat header and footer formats.
- Keep trust-boundary validation, security checks, data-loss error handling,
  basic accessibility and behavioral tests for risky logic.
- Comment deliberate shortcuts in one line using
  `shortcut: <known limit>, <when to upgrade>`.
- The mode lasts for the session until switched or stopped (`stop pony`,
  `normal mode`, `/rendres:pony off`).
