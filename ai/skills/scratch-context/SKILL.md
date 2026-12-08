---
name: scratch-context
description: >-
  Creates, updates and organizes local project context, architecture notes,
  glossaries and scratch specs (CONTEXT.md, GLOSSARY.md or .scratch/).
  Use whenever the user asks to save findings, document
  repo context locally, maintain a scratch wiki or persist session knowledge.
---

# Scratch Context

Maintain concise, verified local knowledge without cluttering the repo root or
committing scratch notes.

## Location

- Write to `<repo-root>/.scratch/`.
- Never place scratch notes in the repo root and never stage `.scratch/` in git.

## Structure

- `CONTEXT.md`: architecture overview, entry points, invariants, key commands
  and active conventions.
- `GLOSSARY.md`: domain terms, acronyms and internal service or entity names.
- `VERIFICATION.md`: reusable repository verification recipes (harnesses, setup,
  smoke commands and teardown) indexed by `recipe-id` for `prove`.
- `<topic>.md`: split subsystem or feature deep-dives into topic files once
  `CONTEXT.md` or `VERIFICATION.md` exceeds ~150 lines, keeping the top-level
  file as the index linking each topic.
- `sessions/<YYYY-MM-DD-slug>/`: per-ticket or per-feature scratch artifacts
  (`spec.md`, `verify.md`, `verify-report.md` and `evidence/`).

## Authoring Rules

- Write in concise, direct English.
- Record only facts verified directly from code or command output, citing
  `path/to/file:line` (and short commit SHA when history matters).
- Fix or remove stale entries immediately whenever code disagrees with existing
  notes.
