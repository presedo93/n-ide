# Recover a changed stack

If an ancestor changes or merges,
invalidate affected descendants immediately. Stop advancing their live stages,
let writers quiesce and retire stale attempts through the same pane checks.
Reconcile in ancestor order. Select the new target (skip integrated ancestors).
For clean, task-owned, unprotected branches with known history and unchanged
remote expectations, require the recorded old base to be an ancestor of HEAD
and no merges in `<old-base-sha>..HEAD`. Otherwise pause that path. Replay only
the ticket delta in its worktree with
`git rebase --no-update-refs --onto <new-base-sha> <old-base-sha>`. Preserve the old
boundary until success. Never discard changes. Pause the affected path on
unresolved conflicts, uncertain ownership or unexpected remote commits.
Refresh the contract, rerun check, review and proof on changed stacks before
updating drafts. Pass the original expected remote SHA to draft for a rewritten
branch. Never merge automatically.
