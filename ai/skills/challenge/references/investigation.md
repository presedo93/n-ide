# Investigation methods

## Establish a fair comparison

Reproduce the existing behavior first. Use isolated temporary copies that
include relevant uncommitted inputs. Prototype alternatives there, including
complete replacements of the selected algorithm when justified. Keep real
data and live services out of fault injection. Remove only your own temporary
artifacts after extracting supporting evidence.

For a concrete lead, consult primary research, runtime documentation or
reference implementations. Check version, workload and assumptions against
the project. Cite the applicable source and verify locally. Keep private
code and data out of external queries.

Compare outputs, errors, ordering and side effects on identical inputs.
Use an independent oracle for suspected bugs. Agreement with the original
can preserve its mistakes.

## Recover properties from history

Trace relevant fixes through Git history, renames, tests and linked issues
or reviews when accessible. For a request covering every bug, account for
each identified fix and state the searched range, missing history and gaps.

For each fix, reconstruct the triggering conditions and expected behavior.
Generalize the example into a generator, preconditions and an assertion
independent of implementation details. For instance, a fix for dropping
a record at a page boundary suggests that concatenated pages over a stable,
totally ordered snapshot must equal the unpaged sequence. Vary page sizes,
ties and lengths around exact multiples.

Run the property against the parent and fixed revision when feasible.
Confirm it fails for the intended reason and passes after the fix. Check
current code too. Shrink failures and retain the seed and minimal witness.
If a property cannot capture the bug, state the gap. Look for an in-scope
representation or transition rule that prevents the whole class.

## Test invariants

State the domain, assumptions and predicate. Trace initialization, transitions,
failure paths and externally supplied values. For each invariant, derive
preservation formally or search for a violating trace. Use type guarantees,
exhaustive enumeration, model checking or proof assistants where appropriate.
Explain how the model corresponds to the implementation.

Try boundary generators, fuzzing, differential tests or reordered operations
to find counterexamples. Replay the smallest witness and verify it satisfies
the preconditions. A valid witness refutes a universal claim. Passing samples
support only a measured observation. A bounded proof covers only its bounds.
Keep unresolved invariants explicit even when all tests pass.

## Measure improvements

Define the metric and denominator before running. Match build flags, runtime,
machine, inputs and cache conditions. Separate setup, warm-up and steady state
as appropriate. Consume results and check that the optimizer preserved the
work. Alternate baseline and candidate runs, report absolute values, spread,
sample count and relative change. Include reproduction commands and inputs.

Check tail behavior, memory, startup, maintenance burden and costs shifted
elsewhere. For line counts, use the same counting rule and account for moved
code. Test compatible combinations directly when useful. Never multiply
isolated speedups. If noise obscures the effect, leave the claim inconclusive.
