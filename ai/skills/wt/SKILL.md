---
name: wt
description: >-
  Creates, switches, reviews PRs/MRs, and removes Git worktrees using worktrunk
  (wt) under the Repo Container layout (primary and sibling
  worktrees + shared .scratch). Use before editing tracked files, when managing
  worktrees, when checking out a PR/MR, or when isolating subagent work.
---

# Worktrees (`worktrunk` / `wt`)

Use `wt` for linked checkouts. Reserve raw `git worktree` for flat-clone or
sandbox fallback.

The **Repo Container** holds the Primary Worktree (`<repo>/<default-branch>/`,
named for `origin`'s default branch) and siblings (`<repo>/<sanitized-branch>/`,
replacing `/` with `-`). The primary owns `.git/` and the shared Scratch Store.

## Before Creating a Worktree

Run `wt config show` in the target repo. Verify loaded `worktree-path` equals
`{{ repo_path }}/../{{ branch | sanitize }}`, `pre-switch` checks the primary
directory and `pre-start` links `.scratch`. Check project overrides. Missing user config
can still yield exit code zero.

If config is missing or differs, report it and leave global settings
unchanged. In that case, follow these steps for this checkout only.

1. Compare the basename from `wt step eval '{{ primary_worktree_path }}'`
   with `wt step eval '{{ default_branch | sanitize }}'`. On mismatch follow
   the flat-clone safeguard.
2. Resolve the target branch first, including PRs/MRs. Append its sanitized
   name (`feat/login` becomes `feat-login`) to the primary's parent. Pass
   that absolute path as one `--path` argument to `wt switch`.
3. Verify sibling path via `git worktree list` and ensure `.scratch` resolves
   to the primary Scratch Store. Use its fallback below if needed.

## Non-Interactive Agent Commands

Directory changes do not persist across agent subshells. Use `--no-cd` and target checkouts
via `git -C <worktree>` / `wt -C <worktree>`.

- **New branch** — `wt switch --no-cd -c <branch>` (add `--base <ref>`
  for a non-default integration base).
- **Chained branches** — create each dependent ticket from its prerequisite
  tip (e.g., `wt switch --no-cd -c feat/a`,
  `wt switch --no-cd -c feat/b --base feat/a`,
  `wt switch --no-cd -c feat/c`).
- **Existing branch or PR/MR** — `wt switch --no-cd <branch|pr:N|mr:N|URL>`.
- **Inspect** — `wt list`.
- **Remove** — `wt remove --foreground -y <branch>` (add `--no-delete-branch`
  to retain the branch).
- Pass `<branch>` without preceding `--` (`--` in `wt switch` forwards
  arguments to `--execute`).

## Before Editing

1. Locate primary and task worktrees via `git worktree list`. Reuse the
   task's worktree or create a sibling on a feature branch.
2. Verify `git -C <worktree> branch --show-current` prints the task branch.
   Edit and check from that worktree.

## Fallbacks & Safeguards

- **Scratch Store** — Before use, verify primary `.scratch` is a real
  directory. Create only if absent. Reuse sibling symlinks resolving there.
  Only for an absent destination, create
  `.scratch -> ../<primary-folder>/.scratch` without force and verify it.
  Inspect even broken symlinks. Preserve conflicts, report their paths and
  stop before using the store. A failed hook may leave a worktree.
  Inspect before retrying.
- **Flat clone or sandbox** — `wt`'s `pre-switch` aborts if the primary folder
  differs from `<default-branch>`. Single-worktree sandboxes may block writes
  to `../`. Only in these cases, for ephemeral subagent worktrees, use
  `git worktree add /tmp/<repo>-wt/<slug> -b <branch> <base>`.
  Remove and prune them on completion.
