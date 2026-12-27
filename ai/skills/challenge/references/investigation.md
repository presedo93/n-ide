# Investigation methods

## Establish a fair comparison

Reproduce current behavior first. Prototype in isolated temporary copies
including relevant uncommitted inputs. Replace the entire selected algorithm
when justified. Exclude real data and live services from fault injection.
Extract supporting evidence before removing only your own temporary artifacts.

For concrete leads consult primary research, runtime docs or reference
implementations. Match version, workload and assumptions to the project.
Cite applicable sources and verify locally. Exclude private code and data
from external queries.

Compare outputs, errors, ordering and side effects on identical inputs.
For suspected bugs use an independent oracle. Matching can preserve bugs.

## Recover properties from history

Trace fixes through Git history, renames, tests and accessible linked issues
or reviews. If asked to cover every bug, list each fix, searched range,
missing history and gaps.

Reconstruct each trigger and expected behavior. Derive a generator,
preconditions and an implementation-independent assertion. For a record
lost at a page boundary, concatenated pages over a stable, totally ordered
snapshot must equal the unpaged sequence. Vary page sizes, ties and lengths
around exact multiples.

When feasible, verify the property fails for the intended reason on the
parent and passes on the fixed revision. Check current code too. Shrink
failures, retaining seed and minimal witness. Note where properties fail to
capture bugs. Seek an in-scope representation or transition rule preventing
the entire class.

## Test invariants

State domain, assumptions and predicate. Trace initialization, transitions,
failures and external inputs. For each invariant formally prove preservation
or seek a violating trace. Consider type guarantees, exhaustive enumeration,
model checking or proof assistants. Map the model to the implementation.

Seek counterexamples via boundary generators, fuzzing, differential tests or
reordered operations. Replay the smallest witness and verify preconditions.
One valid witness refutes a universal claim. Passing samples support only
measured observations. State the limits of bounded proofs. List unresolved
invariants even when tests pass.

## Measure improvements

Predefine metric and denominator. Match build flags, runtime, machine, inputs
and cache conditions. Separate setup, warm-up and steady state as appropriate.
Consume results and verify optimization preserved the work. Alternate baseline
and candidate runs. Report absolute values, spread, sample count, relative
change, reproduction commands and inputs.

Check tail behavior, memory, startup, upkeep and shifted costs. Count lines
consistently, including moved code. Test compatible combinations directly
when useful. Never multiply isolated speedups. If noise masks the effect,
report it as inconclusive.
