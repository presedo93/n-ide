# Security and Trust Boundaries Lens

Inspect how untrusted data enters, flows through, and leaves the changed code.
Trace real callers and sinks; report only concrete exploitable or boundary
risks, never generic security checklists.

## What to check

- `security`:
  - Authentication or authorization bypass, missing tenant/object ownership
    checks (IDOR), privilege escalation.
  - Injection vectors: SQL, shell/command interpolation, path traversal, XSS,
    SSRF, template or header injection.
  - Unsafe deserialization, weak cryptography/randomness for security-sensitive
    tokens, insecure file permissions.
- `trust-boundary`:
  - Missing input validation, schema/type enforcement, size limits or timeouts
    at HTTP, RPC, CLI, file or queue boundaries.
  - Unsafe error responses leaking internal stack traces, queries or paths.
- `secrets`:
  - Hardcoded credentials, tokens or keys.
  - Secrets, session tokens or PII written to logs, metrics, URLs or disk.

## Scoring guide (1-5)

- **5**: Exploitable vulnerability (auth bypass, injection, path traversal,
  leaked live secret, RCE/SSRF).
- **4**: Missing trust-boundary validation or authorization check on a reachable
  path, or sensitive data logged in error/debug paths.
- **3**: Hardening gap (missing timeout/size cap, overly broad permissions,
  weak default) with constrained blast radius.
- **2**: Defense-in-depth improvement on an internal boundary.
- **1**: Informational security note.

## Output

Return each finding with `path/to/file:line`, tag (`security`, `trust-boundary`
or `secrets`), concrete attack/exposure path, minimal fix and tentative 1-5
score (or `CLEAN` if none).
