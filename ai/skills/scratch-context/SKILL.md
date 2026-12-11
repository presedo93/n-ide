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

- Write to the shared Scratch Store via `.scratch/` at the current worktree
  root (anchored in `<default-branch>/.scratch/`, where `<default-branch>`
  matches `origin`'s default branch).
- In a sibling worktree whose common Git dir belongs to `../<default-branch>`,
  create `../<default-branch>/.scratch` if missing and link
  `.scratch -> ../<default-branch>/.scratch` before reading or writing. In
  standalone clones, fall back to `<git-root>/.scratch/`.
- Never place scratch notes in the repo root and never stage `.scratch` in git.

## Structure

- `CONTEXT.md`: architecture overview, entry points, invariants, key commands
  and active conventions.
- `GLOSSARY.md`: domain terms, acronyms and internal service or entity names
  (kept in `.scratch/GLOSSARY.md`; never create a tracked root `GLOSSARY.md`
  unless explicitly asked).
- `VERIFICATION.md`: reusable repository verification recipes (harnesses, setup,
  smoke commands and teardown) indexed by `recipe-id` for `prove`.
- `<topic>.md`: split subsystem or feature deep-dives into topic files once
  `CONTEXT.md` or `VERIFICATION.md` exceeds ~150 lines, keeping the top-level
  file as the index linking each topic.
- `<NN>_<slug>/`: per-task scratch folder directly under `.scratch/` using
  `snake_case` and 2-digit `max + 1` numbering (no gap-filling, no intermediate
  sessions folder, no dates) for `spec.md`, `verify.md`, `verify-report.md`,
  and unnumbered inner folders (`issues/`, `evidence/`).

## Authoring Rules

- Write in concise, direct English.
- Record only facts verified directly from code or command output, citing
  `path/to/file:line` (and short commit SHA when history matters).
- Fix or remove stale entries immediately whenever code disagrees with existing
  notes.
