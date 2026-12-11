---
name: worktree
description: >-
  Creates, switches, reviews PRs/MRs, and removes Git worktrees using worktrunk
  (wt) under the Repo Container layout (<repo>/<default-branch> + sibling
  worktrees + shared .scratch). Use whenever creating, switching, listing, or
  cleaning up a worktree, checking out a PR/MR into an isolated checkout, or
  running parallel subagent worktrees (such as implement-spec).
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
