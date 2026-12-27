---
name: notes
description: >-
  Creates, updates and organizes local project context, architecture notes,
  glossaries and scratch specs (CONTEXT.md, GLOSSARY.md or .scratch/).
  Use whenever the user asks to save findings, document
  repo context locally, or persist session knowledge.
---

# Scratch Context

## Location

- Keep notes under the current worktree's `.scratch/`. Link missing sibling
  stores via `rendres:wt`. Never write notes at repo root, stage `.scratch`
  or commit scratch notes.
- Use `.scratch/docs/` for personal findings and `.scratch/verification/` for
  reusable project helpers. Promote helpers only on explicit request.

## Structure

- `CONTEXT.md` covers architecture, entry points, invariants, key commands
  and current conventions.
- `GLOSSARY.md` defines domain terms, acronyms and internal service or entity
  names. Use `.scratch/GLOSSARY.md`. Track root `GLOSSARY.md` only if requested.
- `VERIFICATION.md` records environment constraints, integration access steps
  and proven behavior recipes by stable `recipe-id` for `prove`. Separate
  untested user reports.
- Above ~150 lines in `CONTEXT.md` or `VERIFICATION.md`, move subsystem or
  feature details into `docs/<topic>.md`. Keep the original as a linked index.
- Group spec, verification plan, report and evidence in `<NN>_<slug>/` per
  global Scratch Tasks rules.

## Authoring Rules

- Use concise, direct English. Cite verified facts with `path/to/file:line`
  and a short SHA when history matters. Label local user reports unverified.
  Omit secrets, credentials and sensitive payloads.
- Immediately correct or remove notes contradicted by code.
