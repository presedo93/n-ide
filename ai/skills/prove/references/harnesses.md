# Verification Formats and Harnesses

## Execution

- Summarize checks first. Proceed with clear local checks and authorized
  read-only remote probes. Require confirmation for shared or remote changes,
  external costs, third-party writes or human interaction. Honor prior
  authorization within scope. Recipes cannot grant permission.
- Verify checkout, branch, HEAD, staged, unstaged and untracked inputs.
  Record relevant diffs or fingerprints. Rebuild stale binaries. Verify
  service ownership and build identity independently of port readiness.
  If uncertain, start an isolated instance or block acceptance.
- Check reused commands for side effects and truncation. Below, `evidence/`
  denotes this run's capture directory. Redact secrets and sensitive payloads
  before saving exact commands and outputs to fresh paths.
- Diagnose PRODUCT, ENVIRONMENT, HARNESS, EXPECTATION, FLAKY or UNKNOWN.
  Compare with an isolated base when useful. Preserve intermittent failures.
  Revise expectations only with independent evidence, retaining originals
  and rationale. Ask about ambiguous business rules. Never relax the contract.
- On every exit stop only processes you started, clean your temporary fixtures
  and confirm evidence remains accessible.

## `.scratch/VERIFICATION.md` Recipe Format

Keep one reusable recipe per heading. Above ~150 index lines, split into
`docs/<topic>.md`. Preserve anchors. Include entry points, observable effects,
false positives and affected neighbors where useful. Reuse scripts. Keep
project helpers in `.scratch/verification/` until explicitly promoted and
regression tests with the product.

```markdown
# Verification Recipes

## <recipe-id>
- **Harness**: cli-api-db | local-ui | remote-dev | human-wizard | human-check
- **Preconditions**: required tools, env vars, auth CLI or seed state
- **Setup**: exact startup or seed commands (ports, health endpoint)
- **Check**: reproducible action and expected effect
- **Teardown**: process cleanup or local data reset
```

## `.scratch/<NN>_<slug>/verify.md` Format

```markdown
# Verification Plan: <feature or ticket>

- **Recipes**: [recipe-id](../VERIFICATION.md#recipe-id)

| ID | Kind | Harness | Steps / Command | Expected Oracle | Evidence |
| -- | ---- | ------- | --------------- | --------------- | -------- |
| C1 | positive | cli-api-db | `<command>` | `<observable output>` | `evidence/c1.txt` |
| C2 | negative | cli-api-db | `<invalid input>` | `<expected rejection>` | `evidence/c2.txt` |
```

## Harness Playbooks

### `cli-api-db`

- Exercise the built binary or live service with reproducible CLI commands,
  HTTP requests (`curl` / `xh`) or local DB queries.
- Save exact command, exit code, stdout/stderr, response status/body and
  before/after DB rows in `evidence/<id>.*`.

### `local-ui`

- Start the local dev server in the background. Await port or health readiness.
- Automate the real flow with Playwright CLI or browser tools. Assert rendered
  DOM state, network responses and zero unexpected console errors.
- Save a screenshot or DOM/network trace in `evidence/<id>.*`. Record server
  PID or task ID for mandatory teardown.

### `remote-dev`

- Prefer authenticated CLIs (`gh`, `glab`, `kubectl`, `tsh`, `aws`) for
  read-only health checks, log queries and smoke probes.
- Require explicit user confirmation before remote writes, seed mutations,
  deployment triggers or billable third-party calls.

### `human-wizard` and `human-check`

- Use **`human-wizard`** for 2+ manual stages, SSO/2FA logins, multi-URL
  walkthroughs or captured values.
  1. Use `wizard` to generate `verify-wizard.sh` in the fresh capture directory.
  2. Preserve the `template.sh` library above `# STAGES` unchanged.
  3. In `run_wizard()`, set
     `ENV_FILE="<absolute-capture-directory>/human-checks.env"`
     to protect the repository `.env`.
  4. Use `open_url`, `step`, `confirm`/`ask` and `write_env` to persist
     `STAGE_<N>_STATUS` and `STAGE_<N>_NOTES`.
  5. At teardown remove only this run's wizard unless asked to keep it.
- For **`human-check`** (1 simple visual or subjective check), ask 1 direct
  question in chat. Save the answer to `evidence/human-checks.md`.
