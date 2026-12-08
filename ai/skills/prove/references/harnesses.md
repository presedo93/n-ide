# Verification Formats and Harnesses

Reference templates and execution rules loaded by `prove` when authoring
recipes or running checks.

## `.scratch/VERIFICATION.md` Recipe Format

Maintain one reusable recipe per heading, splitting into `<topic>.md` once the
index exceeds ~150 lines:

```markdown
# Verification Recipes

## <recipe-id>
- **Harness**: cli-api-db | local-ui | remote-dev | human-wizard | human-check
- **Preconditions**: required tools, env vars, auth CLI or seed state
- **Setup**: exact startup or seed commands (ports, health endpoint)
- **Check**: reproducible verification command or probe
- **Teardown**: process cleanup or local data reset
```

## `.scratch/sessions/<session>/verify.md` Format

```markdown
# Verification Plan: <feature or ticket>

- **Recipes**: [recipe-id](../../VERIFICATION.md#recipe-id)

| ID | Kind | Harness | Steps / Command | Expected Oracle | Evidence |
| -- | ---- | ------- | --------------- | --------------- | -------- |
| C1 | positive | cli-api-db | `<command>` | `<observable output>` | `evidence/c1.txt` |
| C2 | negative | cli-api-db | `<invalid input>` | `<expected rejection>` | `evidence/c2.txt` |
```

## Harness Playbooks

### `cli-api-db`

- Run reproducible CLI invocations, HTTP requests (`curl` / `xh`) or local DB
  queries against the real built binary or running service.
- Record the exact command, exit code, stdout/stderr, response status/body, and
  before/after DB rows into `evidence/<id>.*`.

### `local-ui`

- Start the local dev server in the background and wait for port or health
  readiness before interacting.
- Exercise the real user flow through browser automation (Playwright CLI or
  browser tooling), asserting rendered DOM state, network responses and zero
  unexpected console errors.
- Capture a screenshot or DOM/network trace into `evidence/<id>.*` and record
  the server PID or task ID for mandatory teardown.

### `remote-dev`

- Prefer authenticated CLIs (`gh`, `glab`, `kubectl`, `tsh`, `aws`) for
  read-only health checks, log queries and smoke probes.
- Require explicit user confirmation before any remote write, seed mutation,
  deployment trigger or billable third-party call.

### `human-wizard` and `human-check`

- **`human-wizard`** (2+ manual stages, SSO/2FA logins, multi-URL walkthroughs
  or captured values):
  1. Call the `wizard` skill to generate
     `.scratch/sessions/<session>/verify-wizard.sh`.
  2. Keep the `template.sh` library above the `# STAGES` marker untouched.
  3. Inside `run_wizard()`, set
     `ENV_FILE="<repo-root>/.scratch/sessions/<session>/evidence/human-checks.env"`
     so the repository `.env` stays untouched.
  4. Use `open_url`, `step`, `confirm`/`ask` and `write_env` to persist
     `STAGE_<N>_STATUS` and `STAGE_<N>_NOTES`.
  5. Delete `verify-wizard.sh` during teardown unless the user asks to keep it.
- **`human-check`** (1 simple visual or subjective check): ask 1 direct question
  in chat and save the user's answer to `evidence/human-checks.md`.
