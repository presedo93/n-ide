# Challenge catalog

Choose relevant prompts. Specify operation, input distribution, contract
and cost. For each ambitious question, explain how to refute the answer.

## Delete and simplify

- Can we halve production lines without shifting complexity to callers,
  generated code, configuration or tests?
- Which special cases and distinctions would one normalization pass erase?
- Can we collapse a layer, drop a dependency or substitute a standard library
  operation for a module while preserving ordering, errors and edge cases?
- Which historical constraint still justifies this feature? What observable
  behavior would removal lose?

## Reduce work

- Can we speed up the dominant operation 10× or skip it entirely?
- Can we skip a traversal, change growth rate or compute once? When does
  the result go stale?
- Can the common path avoid allocations? How does peak retained memory change?
- Can we drop synchronization while preserving ordering and progress?
- What fails first at 1,000× load or 1% memory? Model extremes or use bounded
  fixtures. Treat them as probes unless contractually required.

## Challenge assumptions

- Can we state each implicit invariant and prove it or find a minimal
  counterexample? Which call paths bypass enforcement?
- Can we make illegal states or API misuse unrepresentable, or eliminate
  the state requiring the invariant?
- What if time reverses, events repeat or arrive out of order, all external
  calls fail or execution stops between writes?
- Can each past fix yield a property? Which failures share a rule?
- Can a behavior-changing mutation pass the suite? Which missing property
  distinguishes it from the original?

## Defend the current code

- Can we prove optimality under the stated cost model? Does a lower bound
  cover actual costs or just asymptotic growth?
- Which seemingly redundant step protects a guarantee? What input exposes
  its removal?
- Can simpler code match the current worst case, diagnostics, recovery and
  happy path?
