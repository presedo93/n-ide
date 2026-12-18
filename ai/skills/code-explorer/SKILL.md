---
name: code-explorer
description: >-
  Explores unfamiliar codebases and maps architecture, entry points, control
  flow and data flow with verified file:line citations. Use whenever the user
  asks how or where a feature, module, service or repository works, wants to
  trace a call path, or needs a codebase map - even if they do not explicitly
  say "explore".
---

# Code Explorer

Map code accurately without modifying repository files.

## Workflow

1. **Read existing context first**: Check `AGENTS.md`, `docs/`,
   and `.scratch/` before scanning source files.
2. **Locate boundaries**: Inspect manifests (`Cargo.toml`, `package.json`,
   `go.mod`, `pyproject.toml`), top-level layout (`fd -d 3`), and entry points
   before diving into implementation files.
3. **Navigate semantically**: Prefer LSP (definitions, references, call
   hierarchy) and `sem` (`sem find` with `--callers`/`--refs`, `sem graph`,
   `sem impact`) when available. Fall back to `rg` for text search and
   `git log -S` / `git blame` to verify current conventions over legacy code.
4. **Parallelize breadth**: For cross-cutting flows or 3+ independent
   subsystems, launch read-only subagents in parallel (up to 20) with disjoint
   scopes. Keep narrow single-module lookups inline.
5. **Report verified facts**:
   - Summarize components and responsibilities concisely.
   - Include a short trace or ASCII diagram for non-trivial flows.
     Put diagrams in fenced `text` blocks to preserve alignment in terminals.
   - Cite exact `path/to/file:line` for every structural or behavioral claim.
   - Flag unknowns or dynamic indirection instead of guessing.
