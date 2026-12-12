---
name: worktree
description: >-
  Creates, switches, reviews PRs/MRs, and removes Git worktrees using worktrunk
  (wt) under the Repo Container layout (primary and sibling
  worktrees + shared .scratch). Use before editing tracked files, when managing
  worktrees, when checking out a PR/MR, or when isolating subagent work.
---

# Worktrees (`worktrunk` / `wt`)

Manage linked checkouts through `wt` under the **Repo Container** layout;
reserve raw `git worktree` only for the flat-clone or sandbox fallback below.

## Topology Invariants

- **Repo Container (`<repo>/`)**: parent directory holding the **Primary
  Worktree** and every **Sibling Worktree** as peers.
- **Primary Worktree (`<repo>/<default-branch>/`)**: named on disk after
  `origin`'s default branch (`main`, `master`, `development`); owns `.git/` and
  the canonical `<default-branch>/.scratch/` store.
- **Sibling Worktrees (`<repo>/<sanitized-branch>/`)**: created beside
  `<default-branch>/` (`/` -> `-`) with `.scratch -> ../<default-branch>/.scratch`
  linked automatically by `wt`'s `pre-start` hook.

## Before Creating a Worktree

Run `wt config show` in the target repository. Check that the loaded
`worktree-path` is `{{ repo_path }}/../{{ branch | sanitize }}` and that
`pre-switch` checks the primary directory and `pre-start` links `.scratch`.
Check for project overrides. A missing user config can still exit zero.

If the user config is missing, resolve this skill's symlink and use
`../../../git/worktrunk.toml` relative to the real skill directory in
`n-ide`. Set `WORKTRUNK_CONFIG_PATH` to that file for both the check and
the switch. If unavailable or overridden, preserve existing settings and
pass `--path <absolute-sibling-path>` to `wt switch` for this checkout.
Verify the resulting path and `.scratch` link before editing.

## Non-Interactive Agent Commands

Agents run in subshells where directory-changing wrappers do not persist; pass
`--no-cd` and address commands via `git -C <worktree>` / `wt -C <worktree>`:

- **New branch worktree**: `wt switch --no-cd -c <branch>` (add `--base <ref>`
  when branching from a non-default integration branch).
- **Existing branch or PR/MR**: `wt switch --no-cd <branch|pr:N|mr:N|URL>`.
- **Inspect**: `wt list`.
- **Clean up**: `wt remove --foreground -y <branch>` (add `--no-delete-branch`
  when the branch must remain after removing the checkout).
- **Flag boundary**: pass `<branch>` directly without a preceding `--` (`--` in
  `wt switch` forwards arguments to `--execute`).

## Before Editing

1. Run `git worktree list` to find the primary checkout and any worktree already
   assigned to the task. Reuse the task's worktree or create a sibling on a
   feature branch.
2. Verify that `git -C <worktree> branch --show-current` prints the task branch.
   Use that worktree as the working directory for edits and checks.

## Fallbacks & Safeguards

- **Missing `.scratch` link**: inside a sibling worktree whose
  `git rev-parse --git-common-dir` points to `../<default-branch>/.git`, ensure
  `mkdir -p ../<default-branch>/.scratch && ln -sfn ../<default-branch>/.scratch .scratch`
  before reading or writing `.scratch/`. Keep `.scratch` unstaged.
- **Flat clone or sandbox boundary**: `wt`'s `pre-switch` hook aborts when the
  primary worktree folder does not match `<default-branch>`, and agent
  sandboxes rooted at one worktree may block writes to `../`. For ephemeral
  subagent worktrees in those two cases only, use
  `git worktree add /tmp/<repo>-wt/<slug> -b <branch> <base>` and remove/prune
  them on completion.
