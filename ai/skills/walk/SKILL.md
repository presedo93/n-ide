---
name: walk
description: >-
  Guide a human through a PR, MR, branch comparison or local changes. Use when
  asked what each file contributes, where to start reading or in what order to
  review a diff. Leave automated bug finding to rendres:review.
---

# Walk through changes

Guide the reader in chat using the conversation language. Stay read-only.
Save Markdown only on explicit request. Never switch branches, create
worktrees, edit code, post comments, mark files reviewed or auto-run a review.

## Select one comparison

Honor explicit GitHub PR/GitLab MR URLs, current-repo numbers, branches,
Git comparisons (`main..feature/auth` or `main...feature/auth`) or `local`.
Preserve two-dot and three-dot semantics.

Otherwise use the first applicable scope.

1. Published diff of the open PR/MR for this source branch and repo.
   Mention additional local changes separately.
2. Current branch commits since the merge base with the intended base
   (remote default if unclear). Name the comparison and flag inferred bases.
3. Local changes against HEAD, including staged, unstaged and non-ignored
   untracked files. Count net changes once per path.

Disclose lookup failures before a labeled local fallback. Never silently
replace explicit targets. Ask if ambiguity remains. Report empty diffs and stop.

## Build one inventory

- Prefer authenticated `gh` or `glab` reads. Match remote files, patches
  and context to one diff version. Paginate, check provider totals and
  recover missing patches from exact revisions when available. Flag gaps
  and unknown counts explicitly.
- Use rename-aware Git status and numstat for one comparison. Include
  untracked files separately for `local`. Count renames once with both paths.
  Use a dash for unavailable binary line counts.
- Read every diff. Trace definitions, callers and tests as needed. Give
  one line per file on behavior or maintenance, separating observation
  from inferred intent.
- For large or complex changes, delegate independent file groups to read-only
  subagents when available and authorized. Reconcile dependencies, totals
  and coverage centrally before ordering.

## Present the walk

Start with linked PR/MR title or local comparison, one-sentence summary and
a line like **12 files · +342 −89 · ~15–20 min review**. Estimate the range
from complexity and meaningful volume, discounting mechanical changes.
Localize headings and labels.

1. **Changed files** — Tabulate File, +/− and Contribution. Sort by full
   repo-relative path (rename destination).
2. **Suggested review order** — Explain the strategy in one or two sentences.
   Number steps with file, priority and what to check at each step. Choose the
   clearest route, e.g. start with a failing scenario, contract or entry point.
   Group related files when useful, keeping each file and priority visible.
   Use High for consequential behavior or risk, Medium for supporting
   behavior and Low for straightforward mechanical changes. A low-risk
   definition may still belong first.

Close with **Pay special attention to** for concrete diff questions and
**Safe to skim** with reasons for each file. Skip empty sections. Check generated
files and lockfiles for meaningful changes before recommending skimming.

Verify each list covers every changed file once, including deletions, binaries
and generated files. In both, link paths to corresponding remote diffs or
navigable local files where supported. Link deletions to diffs or base revisions.
Prefer plain paths over broken links.
