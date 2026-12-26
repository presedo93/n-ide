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
   - Under `rendres:run`, stop on local changes or a mismatch with the CLEAN
     review HEAD. Return to the coordinator for review and proof before pushing.
   - If uncommitted or mixed changes remain, split commits at clean boundaries
     with concise English messages. Never skip hooks, never commit broken code,
     and never add agent attribution.
   - For behavioral changes and every `rendres:run` delivery, require independent
     CLEAN review and VERIFIED proof on the same clean HEAD. Outside the
     coordinator, obtain missing or stale results with `rendres:review` then
     `rendres:prove`. Stop if either gate fails. Inspect trivial edits directly.
3. **Match repo template**: Check `.github/PULL_REQUEST_TEMPLATE*`,
   `.github/pull_request_template.md`, or `.gitlab/merge_request_templates/*`.
   Keep the template's sections when present; otherwise write concise
   **Summary** and **Verification** sections. Resolve `.scratch/` at the
   worktree root (repair a missing sibling link via the `rendres:wt` skill). When
   `.scratch/<NN>_<slug>/verify-report.md` exists for the active task, require
   `Verdict: VERIFIED`, a `Revision:` matching HEAD and local state, and readable
   evidence before delivery.
   Populate **Verification** from its `PR Summary`. Include reproducible steps
   where available and omit private tools, data, URLs and `.scratch` paths.
4. **Push and open draft**:
   - Confirm the reviewed target is unchanged. Push with `git push -u origin HEAD`.
   - Choose `gh` (GitHub) or `glab` (GitLab) from `git remote get-url origin`.
   - Open as a draft: `gh pr create --draft --title "..." --body "..."` or
     `glab mr create --draft --title "..." --description "..."`.
5. **Hand off**: Return the draft PR/MR URL and a one-line verification summary.
   Never mark ready for review or merge automatically.
