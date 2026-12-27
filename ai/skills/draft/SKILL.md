---
name: draft
description: >-
  Prepares a feature branch, verifies clean commits and checks, and opens a
  draft pull request or merge request via gh or glab. Use whenever the user
  asks to open, prepare, create or publish a PR, MR or draft review.
---

# Draft PR / MR

Prepare reviewable commits and open an English draft PR/MR. Never mark ready or merge.

## Workflow

1. **Inspect** with `git status`, `git branch --show-current`,
   `git log <base>..HEAD --oneline` and `git diff <base>...HEAD --stat`.
   Never push to `main`/`master`. On the default branch, first create a
   descriptive feature branch.
2. **Verify before pushing**
   - Run fast checks (typecheck, lint, format, scoped tests) for affected
     packages/crates/modules.
   - Under `rendres:run`, stop on local changes or divergence from CLEAN
     review HEAD. Return to the coordinator for review and proof.
   - Split mixed or uncommitted changes into focused commits with concise
     English messages. Never skip hooks, commit broken code or add agent attribution.
   - Behavior changes and every `rendres:run` delivery require independent
     CLEAN review and VERIFIED proof on the same clean HEAD. Outside the coordinator,
     obtain missing or stale results via `rendres:review` then `rendres:prove`.
     Stop on either failure. Inspect trivial edits directly.
3. **Follow the template** in `.github/PULL_REQUEST_TEMPLATE*`,
   `.github/pull_request_template.md` or `.gitlab/merge_request_templates/*`.
   Retain its sections or, without one, write concise **Summary** and
   **Verification** sections. Resolve worktree-root `.scratch/` (repair missing
   sibling link via `rendres:wt`). If the active task has
   `.scratch/<NN>_<slug>/verify-report.md`, require `Verdict: VERIFIED`,
   `Revision:` matching HEAD and local state, and readable evidence before
   delivery. Use its `PR Summary` for **Verification**. Include available
   reproduction steps. Omit private tools, data, URLs and `.scratch` paths.
4. **Push and open draft**
   - Select `gh` (GitHub) or `glab` (GitLab) via `git remote get-url origin`.
     Before pushing check the exact source repository, branch and existing
     PR/MR. Stop on ambiguous matches, shared branches or others' work.
   - Use the supplied target (integration branch or immediate predecessor).
     Fall back to the default branch only without a target. Link prerequisite
     drafts. Under `run` compare the remote target and source against their
     pinned tips. Return drift to the coordinator.
   - Reconfirm unchanged review target. Normally use `git push -u origin HEAD`.
     For an authorized rewrite of an owned, unprotected task branch only, use
     `git push --force-with-lease=refs/heads/<branch>:<expected-sha> origin HEAD:refs/heads/<branch>`.
     Stop on rejection. Never refresh the lease to bypass a mismatch.
   - Update the matching owned draft in place, including its target.
     Create only when absent.
     Run `gh pr create --base <base> --draft --title "..." --body "..."` or
     `glab mr create --target-branch <base> --draft --title "..." --description "..."`.
5. **Return** the draft URL and one-line verification summary.
