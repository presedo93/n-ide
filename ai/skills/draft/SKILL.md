---
name: draft
description: >-
  Prepares a feature branch, verifies clean commits and checks, and opens a
  draft pull request or merge request via gh or glab. Use whenever the user
  asks to open, prepare, create or publish a PR, MR or draft review.
---

# Draft PR / MR

Prepare reviewable commits and open a draft PR/MR in English without marking it
ready or merging.

## Workflow

1. **Inspect branch state**: Run `git status`, `git branch --show-current`,
   `git log <base>..HEAD --oneline`, and `git diff <base>...HEAD --stat`. Never
   push to `main`/`master`; create a descriptive feature branch first if on the
   default branch.
2. **Verify and clean commits**:
   - Run fast checks (typecheck, lint, format, scoped tests) for touched
     packages/crates/modules before pushing.
   - If uncommitted or mixed changes remain, split commits at clean boundaries
     with concise English messages. Never skip hooks, never commit broken code,
     and never add agent attribution.
3. **Match repo template**: Check `.github/PULL_REQUEST_TEMPLATE*`,
   `.github/pull_request_template.md`, or `.gitlab/merge_request_templates/*`.
   Keep the template's sections when present; otherwise write concise
   **Summary** and **Verification** sections. Resolve `.scratch/` at the
   worktree root (repair a missing sibling link via the `worktree` skill). When
   `.scratch/<NN>_<slug>/verify-report.md` exists for the active task, populate
   **Verification** from its `PR Summary` (inline self-contained checks and
   outcomes; never link git-ignored `.scratch` paths).
4. **Push and open draft**:
   - Push with `git push -u origin HEAD`.
   - Choose `gh` (GitHub) or `glab` (GitLab) from `git remote get-url origin`.
   - Open as a draft: `gh pr create --draft --title "..." --body "..."` or
     `glab mr create --draft --title "..." --description "..."`.
5. **Hand off**: Return the draft PR/MR URL and a one-line verification summary.
   Never mark ready for review or merge automatically.
6. **Mobile report**: After creating the draft, follow
   [private HTML delivery](../visualize/references/delivery.md) with `mode` set to `draft`. Map the
   actual diff and include change rationale, verification and outstanding
   risks as mobile items. End the chat result with a local HTML link by
   default and always in local-only mode. Only an opted-in personal Mac may
   return a verified HTTPS link. Never add private URLs or artifacts to the PR/MR.
