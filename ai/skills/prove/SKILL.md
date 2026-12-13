---
name: prove
description: >-
  Defines or executes empirical feature verification against live environments
  (CLI, API, DB, local UI, remote dev or guided human checks) and saves a proof
  bundle in .scratch/. Use whenever the user invokes prove, asks to define or
  refine a verification plan in .scratch/, or wants empirical proof that
  implemented feature work behaves correctly beyond unit tests.
---

# Empirical Feature Proof

Prove implemented work behaves correctly against real execution paths and record
reproducible recipes and raw evidence under `.scratch/`.

## Modes

- **Full run (`/prove`, default when implementation changes exist)**: author or
  refine `verify.md`, apply the pre-run gate, run checks in a fresh blind
  verifier subagent, tear down ephemeral resources, write `verify-report.md` +
  `evidence/`, and curate `.scratch/VERIFICATION.md`.
- **Plan only (`/prove plan`, or when feature code is not implemented yet)**:
  create or detail `verify.md` linking `.scratch/VERIFICATION.md` recipes, print
  a 3-5 line summary, and stop.

## Workflow

### 1. Resolve task folder and recipe index

1. Resolve `.scratch/` at the worktree root (repair a missing sibling link via
   the `worktree` skill). Never stage `.scratch`.
2. Locate `.scratch/VERIFICATION.md` (create it from the skeleton in
   [harnesses.md](./references/harnesses.md) when absent).
3. Resolve `.scratch/<NN>_<slug>/` from a passed task/slug argument, an
   existing matching task folder, or a new `<NN>_<slug>` (`snake_case`, 2-digit
   `max + 1`, no gap-filling, no intermediate sessions folder or dates).
4. Read existing `verify.md`, `spec.md`, `.scratch/CONTEXT.md`, and repo
   manifests or task runners (`package.json`, `Cargo.toml`, `justfile`,
   `Makefile`, `pyproject.toml`).

**Done when:** `.scratch` is linked, the task path and `.scratch/VERIFICATION.md`
are resolved, and existing specs, recipes and repo commands are loaded.

### 2. Author or refine `verify.md`

Keep `verify.md` as the task's single executable verification contract:

1. Reuse `verify.md` when it already defines concrete commands or actions,
   harnesses, expected oracles and a negative check.
2. When `spec.md` exists (for example after `grill-me` or planning), detail its
   acceptance criteria into executable steps in `verify.md` linking reusable
   recipes via `[recipe-id](../VERIFICATION.md#<recipe-id>)`. If `spec.md`
   has a `## Verification` section, move the executable rules into `verify.md`
   and replace the duplicate body in `spec.md` with `See [verify.md](./verify.md).`.
3. When no plan exists, synthesize `verify.md` from the feature scope and
   `.scratch/VERIFICATION.md`. Ask one concise round of numbered questions with
   recommended defaults only when business oracle behavior cannot be inferred
   from code or specs.
4. Require at least 1 happy-path behavioral check and at least **1 negative /
   falsifiability check** (invalid input, empty/unauthorized state, disabled
   flag, or pre-fix failure mode). Tag every check with a harness
   (`cli-api-db`, `local-ui`, `remote-dev`, `human-check` or `human-wizard`).
5. In **Plan only** mode, save `verify.md`, print a 3-5 line summary, and stop.

**Done when:** `verify.md` contains executable positive and negative checks
linked to `VERIFICATION.md` recipes with zero unstated oracle assumptions.

### 3. Apply pre-run gate

- **Run immediately** (print a 3-line plan summary and continue without waiting)
  when the oracle is clear and every check is local (`cli-api-db`, `local-ui`)
  or read-only `remote-dev`.
- **Pause for user confirmation** before running when any check mutates a remote
  or shared environment, incurs external cost or third-party writes, or requires
  human interaction (`human-wizard` or `human-check`).

### 4. Execute in a blind verifier subagent and tear down

1. Read [harnesses.md](./references/harnesses.md) for the active harness types.
2. Spawn a fresh **verifier subagent** with an isolated context window. Pass
   **only** `verify.md`, `.scratch/VERIFICATION.md`,
   [harnesses.md](./references/harnesses.md), the task `evidence/` path, and
   the workspace or changed file paths (omit implementation chat history to
   avoid confirmation bias).
3. Save raw artifacts for every automated check under
   `.scratch/<NN>_<slug>/evidence/` (exact command + exit code, HTTP
   status/body, SQL state before/after, relevant logs, screenshots or DOM and
   console traces). Treat any claim without captured output as unverified.
4. Run human checks after automated checks pass (keep local servers alive while
   needed):
   - `human-wizard` (2+ manual stages, SSO/2FA, multi-URL walkthroughs or value
     capture): invoke the `wizard` skill to generate
     `.scratch/<NN>_<slug>/verify-wizard.sh` targeting
     `ENV_FILE="<worktree-root>/.scratch/<NN>_<slug>/evidence/human-checks.env"`,
     instruct the user to run it in their terminal, and read `human-checks.env`
     once complete.
   - `human-check` (1 simple visual or subjective check): ask 1 direct question
     in chat and record the reply in `evidence/human-checks.md`.
5. **Mandatory teardown**: stop every background process started for
   verification (dev servers, port-forwards, tunnels, temporary containers) and
   clean temporary local seed data even when a check fails.

**Done when:** every check has raw evidence (or an explicit block reason) and
all ephemeral processes and local test state are cleaned up.

### 5. Write `verify-report.md` and curate `VERIFICATION.md`

1. Write `.scratch/<NN>_<slug>/verify-report.md` with:
   - `Verdict:` `VERIFIED` (all positive and negative checks passed with
     evidence), `PARTIAL` (automated passed; human check pending), `FAILED` (any
     check failed), or `BLOCKED` (environment unavailable).
   - `Checks:` per-check status (`PASS` / `FAIL` / `BLOCKED`), harness, exact
     command or action executed, expected vs observed outcome, and relative
     `./evidence/<artifact>` link.
   - `Teardown:` stopped processes and cleaned local state.
   - `PR Summary:` 2-5 self-contained bullets describing what was verified and
     how (no local `.scratch/` links), ready for `draft`.
2. Update `.scratch/VERIFICATION.md`: promote newly proven reusable recipes
   (startup commands, ports, seeds, remote read-only smoke checks) and fix or
   remove stale entries immediately.

### 6. Deliver the mobile report

After a verification run, including failed, blocked or partial results, the
lead agent follows [private HTML delivery](../visualize/references/delivery.md) with `mode` set to `prove`.
Use one item per check with status, expected vs observed behavior and sanitized
relative evidence references. Keep raw artifacts local. End with a local HTML link by
default and always in local-only mode. Only an opted-in personal Mac may
return a verified HTTPS link. Plan-only mode stops before delivery.
