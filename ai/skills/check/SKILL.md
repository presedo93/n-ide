---
name: check
description: >-
  Exercise a change through its actual interface during implementation or
  repair. Use for fast feedback before handing work to review.
---

# Check work in progress

- Read the contract and matching `.scratch/VERIFICATION.md` recipes. Pair the
  cheapest deterministic probe capable of exposing the defect with a control.
  For bugs, capture failure first when feasible.
- Apply the [execution rules](../prove/references/harnesses.md#execution)
  and relevant playbook. Compare effects against the contract. Save significant
  failures and before/after evidence in fresh paths outside formal attempts.
- During implementation, fix the cause and repeat while learning. On repeated
  failure, change hypotheses with `diagnosing-bugs` or seek another perspective.
  For check-only requests, report without editing.
- Report results, gaps and reproduction steps. Suggest reusable checks.
  Reserve acceptance for independent `rendres:prove`.
