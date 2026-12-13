# Change walkthrough

- Pin the requested scope. For a remote PR/MR only, use read-only gh or glab
  metadata and diff commands for the requested host. Capture target, head and
  merge base. Verify the head again before delivery. Do not fetch, switch
  branches, write remotely, or use a token in the report. If objects are
  missing, use the requested remote diff and disclose missing context.
- For local branches resolve the actual target and head to commit IDs, then
  compare their merge base against head. Ask if the target is ambiguous.
  For one commit compare its parent with it. For working changes use HEAD
  vs worktree including staged changes, plus git ls-files --others
  --exclude-standard. Respect staged-only requests. Inspect relevant safe
  text files only. Identify working snapshots as dirty with a timestamp.
- Use GIT_NO_LAZY_FETCH=1 and git diff --no-ext-diff --no-textconv
  --find-renames with --stat, --name-status and targeted hunks. Read both
  sides, callers, contracts and tests. Mark binary, generated or inaccessible
  material as gaps. Distinguish tests found from tests actually run.
- Lead with the behavioral delta. Order the story by review path, from
  entry point through changed behavior and affected consumers to tests and
  open risks. Cite base lines for deletions and head lines for additions.
  Preserve commit messages verbatim if necessary. Avoid severity ratings
  and unsupported motivation or performance claims.
