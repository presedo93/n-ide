# Challenge catalog

Select prompts that fit the target. Replace vague terms with the actual
operation, input distribution, contract and cost. Pair each ambitious
question with a way to tell whether the answer is wrong.

## Delete and simplify

- Can we halve production lines without moving complexity into callers,
  generated code, configuration or tests?
- Which special cases disappear if we normalize inputs once? What distinctions
  would normalization erase?
- Can we collapse a layer, remove a dependency or replace a module with a
  standard library operation? Do ordering, errors and boundary cases match?
- Which historical constraint still justifies this feature? What observable
  behavior would disappear if we removed it?

## Reduce work

- Can we make the dominant operation 10× faster? Can we skip it entirely?
- Can we remove a traversal, change the growth rate or compute a result once?
  When does that result become stale?
- Can the common path allocate nothing? What happens to peak retained memory?
- Can we remove synchronization while preserving ordering and progress?
- At 1,000× load or 1% memory, which resource fails first? Model extremes
  or use bounded fixtures. Treat them as probes unless the contract requires them.

## Challenge assumptions

- Can we state every implicit invariant and prove it or find a minimal
  counterexample? Which call paths bypass enforcement?
- Can we make illegal states or API misuse unrepresentable? Can we eliminate
  the state that requires the invariant?
- What if time moves backward, events repeat or arrive out of order, every
  external call fails, or execution stops between two writes?
- Can each historical fix become a property? Which distinct failures share
  one underlying rule?
- Can a behavior-changing mutation survive the suite? Which missing property
  would distinguish it from the original?

## Defend the current code

- Can we prove the implementation is optimal for the stated cost model?
  Does a lower bound cover actual costs or only asymptotic growth?
- Which apparently redundant step preserves a guarantee? What input would
  expose its removal?
- Can a simpler candidate match the current worst case, diagnostics and
  recovery behavior as well as its happy path?
