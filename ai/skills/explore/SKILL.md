---
name: explore
description: >-
  Explores unfamiliar codebases and maps architecture, entry points, control
  flow and data flow with verified file:line citations. Use whenever the user
  asks how or where a feature, module, service or repository works, wants to
  trace a call path, or needs a codebase map - even if they do not explicitly
  say "explore".
---

# Code Explorer

Map code accurately. Leave repository files unchanged.

## Workflow

1. Read `AGENTS.md`, `docs/` and `.scratch/` before scanning source.
2. Inspect manifests (`Cargo.toml`, `package.json`, `go.mod`, `pyproject.toml`),
   layout (`fd -d 3`) and entry points before implementation details.
3. Prefer LSP (definitions, references, call hierarchy) and `sem` (`sem find`
   with `--callers`/`--refs`, `sem graph`, `sem impact`). Fall back to `rg`
   for search and `git log -S` / `git blame` to distinguish current conventions
   from legacy code.
4. For cross-cutting flows or 3+ independent subsystems, launch up to 20
   parallel read-only subagents with disjoint scopes. Handle narrow
   single-module lookups inline.
5. Briefly summarize components and responsibilities. For non-trivial flows,
   include a short trace or ASCII diagram. Fence diagrams as `text` for terminal
   alignment. Cite exact `path/to/file:line` for every structural or behavioral
   claim. Flag unknowns and dynamic indirection without guessing.
