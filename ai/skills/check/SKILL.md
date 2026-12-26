---
name: check
description: >-
  Exercise a change through its actual interface during implementation or
  repair. Use for fast feedback before handing work to review.
---

# Check work in progress

- Read the task contract and matching `.scratch/VERIFICATION.md` recipes.
  Choose the cheapest deterministic probe that can expose the defect. For a
  bug, capture the failing case first when feasible. Pair it with a control.
- Follow the [execution rules](../prove/references/harnesses.md#execution)
  and relevant playbook. Compare observable effects with the contract.
  Preserve significant failures and before/after evidence in fresh paths
  separate from formal attempts.
- When implementing, fix the cause and repeat while gaining evidence. On
  repeated failure, change hypotheses with `diagnosing-bugs` or seek a fresh
  perspective. For a check-only request, report findings without editing.
- Report the result, gaps and reproduction steps. Suggest reusable checks.
  Leave formal acceptance to an independent `rendres:prove`.
