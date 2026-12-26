---
name: notes
description: >-
  Creates, updates and organizes local project context, architecture notes,
  glossaries and scratch specs (CONTEXT.md, GLOSSARY.md or .scratch/).
  Use whenever the user asks to save findings, document
  repo context locally, or persist session knowledge.
---

# Scratch Context

Maintain concise local knowledge without cluttering the repo root or
committing scratch notes.

## Location

- Write to `.scratch/` at the current worktree root (if missing in a sibling
  worktree, link it via the `rendres:wt` skill). Never place scratch notes in the
  repo root and never stage `.scratch`.
- Keep personal findings in `.scratch/docs/` and reusable project helpers in
  `.scratch/verification/`. Promote helpers only on explicit request.

## Structure

- `CONTEXT.md`: architecture overview, entry points, invariants, key commands
  and active conventions.
- `GLOSSARY.md`: domain terms, acronyms and internal service or entity names
  (kept in `.scratch/GLOSSARY.md`; never create a tracked root `GLOSSARY.md`
  unless explicitly asked).
- `VERIFICATION.md`: environment constraints, integration access steps
  and proven behavior recipes indexed by stable `recipe-id` for `prove`.
  Keep untested user reports separate from proven recipes.
- `docs/<topic>.md`: split subsystem or feature deep-dives into topic files once
  `CONTEXT.md` or `VERIFICATION.md` exceeds ~150 lines, keeping the top-level
  file as the index linking each topic.
- `<NN>_<slug>/`: follow the Scratch Tasks rule in the global agent instructions.
  Keep the spec, verification plan, report and evidence together here.

## Authoring Rules

- Write in concise, direct English.
- Cite verified facts with `path/to/file:line` (and short SHA when history
  matters). Label user reports as unverified in local notes. Omit secrets,
  credentials and sensitive payloads.
- Fix or remove stale entries immediately whenever code disagrees with existing
  notes.
