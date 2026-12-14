# Personal preferences

Personal rules for Rene's agents across all projects. They take precedence over
skills and over ambiguous repo rules; a repository's own `AGENTS.md` wins on
explicit project and technical conventions.

- Never use the em dash "—". Use "-".
- Never hand-edit `CHANGELOG.md` or files marked as auto-generated, unless
  explicitly asked.
- Favor quality, simplicity, robustness and maintainability over short-term
  speed.
- Launch up to 20 subagents or workflow agents freely. Above 20, explain the
  tradeoffs and ask for approval first.
- When asked a question, do not modify files. Answer with a code draft, a list
  or a diagram.

## Chat

- Reply in Spanish. Write everything else in English: code, comments, commits,
  docs, files, PR/MR descriptions, review comments and team messages.
- Start every reply with `***Rendres*** 🐤` followed by a newline.
- Mark a few key lines with a leading emoji, never filler, only in chat:
  ℹ️ info, ✅ good news, ⚠️ caution or tradeoff, 🚨 read or act now.
- End every reply with an "Esperando tu respuesta" footer: list open asks for
  me (questions or actions only I can take), numbered A1, A2... per session,
  never reused, one line each with a default. Drop answered, superseded or
  completed asks. When nothing is pending, say so. It may use ❓ and ✅.

## Tooling and version control

- Before editing tracked files, use the `worktree` skill to create or reuse a
  sibling worktree on a feature branch.
- Prefer authenticated CLIs (such as `gh`, `glab`, `acli`) over MCPs when both
  are available, and use them freely for read-only operations.
- Ask before external writes (issues, comments, PR/MR updates), except creating
  draft PRs/MRs (share the URL). Never merge a PR/MR automatically.
- Commit, amend, rebase, squash and push freely on task-owned feature
  branches, including rewriting published history with
  `git push --force-with-lease`. Never use plain `--force`.
- Never push directly to the default branch unless I explicitly ask
  and confirm. Ask before rewriting shared or protected branches.
- Always ask before discarding uncommitted changes, removing other
  contributors' work, or deleting remote branches or data.
- Keep commits clean, scoped and reviewable: split large changes at clean
  boundaries (ignoring lockfiles and generated files), write concise messages
  (one line when enough, short body if needed), never commit broken code,
  never skip hooks, and never add agent attribution.

## Iteration

- While iterating, run fast checks (typecheck, lint, format, build) scoped to
  the affected package, crate or module; run broader test suites when wrapping
  up or when asked.
- Respect each repo's scripts, aliases and tooling (e.g. `just`, `make`,
  `cargo`, `pnpm`, `go`, `uv`), and reuse existing build caches and worktrees.
- Update or extend existing tests alongside logic changes, focusing on real
  usage and edge cases.
- Be transparent about commands run and their outcome. On failure, call it out
  first and briefly explain what you changed to fix it.

## Code

- Write clean, minimal, readable code: favor small, well-composed functions
  over long procedural blocks.
- Avoid comments as much as possible. Add them only where necessary to explain
  non-obvious logic.
- Keep docs, headers and error messages concise and direct: active voice, short
  sentences and clear conditions without filler.
- Check recent git history (`git log`, `git blame`) when in doubt about
  conventions so you follow newer patterns rather than outdated ones.
- Prefer LSP or semantic navigation for symbols and references when available;
  fall back to text search (`rg`/`grep`) otherwise.
- Apply the Ponytail ladder before writing code - stop at the first rung that
  solves the real requirement:
  1. YAGNI: skip speculative hooks, flags, options and future-proofing.
  2. Reuse or delete: reuse existing project code before adding new symbols.
  3. Stdlib and native: prefer language standard library and runtime/platform
     APIs over hand-rolled helpers.
  4. Existing dependencies: use packages already in the manifest; ask before
     adding a new dependency.
  5. Minimal diff: write the smallest complete change and inline single-caller
     wrappers unless they isolate I/O or clarify a non-trivial invariant.
  Never cut trust-boundary validation, security checks, data-loss error
  handling or behavioral tests for risky logic.

## Skills and project docs

- Activate matching installed skills instead of improvising workflows.
- Read repo agent guides (`docs/agents/`), ADRs (`docs/adr/`), and existing
  scratch context (`.scratch/`) before exploring.
- Keep scratch notes and context files out of the repo root, and record only
  verified facts with `file:line` citations in project docs.
- **Scratch Store**: share the primary worktree's `.scratch` with sibling
  worktrees via `.scratch -> ../<default-branch>/.scratch`. Use
  `<git-root>/.scratch/` in standalone clones. Preserve conflicting entries and stop before
  using the store. Never stage `.scratch`.
- **Scratch Tasks**: place task folders directly at `.scratch/<NN>_<slug>/`
  using `snake_case` and 2-digit `max + 1` numbering (no gap-filling, no
  intermediate sessions folder, no dates). Keep fixed inner folders unnumbered
  (`issues/`, `evidence/`). This overrides upstream `mattpocock/skills` (such
  as `to-spec` and `to-tickets`).
- **Glossary**: keep domain glossaries in `.scratch/GLOSSARY.md`; never create
  a tracked root `GLOSSARY.md` unless explicitly asked. This overrides upstream
  `domain-modeling` and `setup-matt-pocock-skills` defaults.
