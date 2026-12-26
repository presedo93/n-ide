# Security and Trust Boundaries Lens

Trace untrusted data from real callers through changed code to sinks.
Report only concrete exploitable or boundary risks. Skip generic checklists.

## What to check

- `security`
  - Authentication/authorization bypass, missing tenant/object ownership
    checks (IDOR), privilege escalation.
  - SQL injection, shell/command interpolation, path traversal, XSS, SSRF,
    template or header injection.
  - Unsafe deserialization, weak cryptography/randomness for security-sensitive
    tokens, insecure file permissions.
- `trust-boundary`
  - Missing validation, schema/type enforcement, size limits or timeouts on
    HTTP, RPC, CLI, file or queue boundaries.
  - Errors exposing internal stack traces, queries or paths.
- `secrets`
  - Hardcoded credentials, tokens or keys.
  - Secrets, session tokens or PII in logs, metrics, URLs or disk writes.

## Scoring guide (1-5)

- **5** — Exploitable vulnerability (auth bypass, injection, path traversal,
  live secret leak, RCE/SSRF).
- **4** — Reachable path missing trust-boundary validation or authorization,
  or sensitive data in error/debug logs.
- **3** — Limited-impact hardening gap (missing timeout/size cap, excess
  permissions, weak default).
- **2** — Internal boundary defense in depth.
- **1** — Informational security note.

Tag findings `security`, `trust-boundary` or `secrets` and trace exposure.
