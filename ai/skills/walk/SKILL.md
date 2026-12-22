---
name: walk
description: >-
  Guide a human through a PR, MR, branch comparison or local changes. Use when
  asked what each file contributes, where to start reading or in what order to
  review a diff. Leave automated bug finding to rendres:review.
---

# Walk through changes

Produce a read-only guide in chat, in the conversation language. Only save
Markdown on explicit request. Never switch branches, create worktrees, edit
code, post comments, mark files reviewed or invoke a review automatically.

## Select one comparison

Honor an explicit target. Accept a GitHub PR or GitLab MR URL, a number in
the current repository, a branch, a Git comparison (`main..feature/auth` or
`main...feature/auth`) or `local`. Preserve Git's two-dot and three-dot semantics.

With no target, use the first applicable scope:

1. The open PR/MR for the current source branch and repository. Use its
   published diff. Mention any additional local changes separately.
2. Committed changes on the current branch since its merge base with the
   intended base branch. Use the remote default branch when no other base
   is evident. Name the comparison and flag an inferred base.
3. Local changes against HEAD, including staged, unstaged and non-ignored
   untracked files. Count the net change once per path.

If lookup fails, disclose it before using a clearly labeled local fallback.
Never silently substitute another scope for an explicit target. Ask if
multiple plausible targets remain. For an empty diff, say so and stop.

## Build one inventory

- Prefer authenticated `gh` or `glab` reads for remote changes. Match the file
  list, patches and context to the same diff version. Follow pagination and
  check provider totals. Recover missing patches from the exact revisions
  when available. Label incomplete coverage and unknown counts explicitly.
- For Git, use rename-aware status and numstat for the same comparison.
  Include untracked files separately for `local`. Count a rename once, show
  both paths and use a dash for unavailable binary line counts.
- Read each diff and trace relevant definitions, callers and tests as needed.
  Describe the effect on behavior or maintenance in one line per file.
  Distinguish observed changes from inferred intent.
- For large or complex changes, delegate independent file groups to read-only
  subagents when available and authorized. Reconcile dependencies, totals
  and coverage centrally before choosing the order.

## Present the walk

Open with a linked PR/MR title or the local comparison, a one-sentence
summary and a line like **12 files · +342 −89 · ~15–20 min review**.
Estimate a range from complexity and meaningful volume, discounting mechanical
changes. Localize the headings and labels below.

1. **Changed files** — Table with File, +/− and Contribution. Sort by full
   repository-relative path, using the destination for renames.
2. **Suggested review order** — Introduce the strategy in one or two sentences.
   Then give numbered steps with file, priority and what to check at this point.
   Choose the path that best explains this change, starting for example with a
   failing scenario, a contract or an entry point. Group related files under a
   shared step when useful. Keep each file and its priority visible.
   Assign High for consequential behavior or risk, Medium for supporting
   behavior and Low for straightforward mechanical changes. A low-risk
   definition may still be the best place to start.

Close with **Pay special attention to** for concrete questions raised by the
diff and **Safe to skim** for files with a reason to skim. Omit empty sections.
Check generated files and lockfiles for meaningful changes before suggesting
a skim.

Verify that both lists contain every changed file exactly once, including
deletions, binaries and generated files. Link paths in both lists to the
corresponding remote diff or navigable local file when supported. For deleted
files use the diff or base revision. Prefer a plain path over a broken link.
