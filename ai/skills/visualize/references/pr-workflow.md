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

## Capture

Set V to the installed visualize directory. Run from the repository root.
Use the pinned merge base and head commit IDs for the entire change.

```sh
node "$V/scripts/capture.mjs" "$input" --git "$base" "$head"
```

Use the printed `.snapshot.json` path as report. Capture checks base/head
ranges against Git hunks with three context lines. It counts all files,
including binaries and uncited files. It represents renames as removal
and addition. Inspect uncited files and explain exclusions in the report.
Only explicit code sections and excerpt requests retain source text.
Set optional `repo` to the clean HTTPS project URL for provider links.

For a refresh, append the previous snapshot path after the head ID only
for the same scope, unchanged base and an ancestral previous head. Recheck
the current evidence independently. Reuse section and node IDs to highlight
new and changed nodes, new scenarios and new items. Explicitly document
resolved findings after verification. Omission alone cannot prove resolution.

For local edits or remote-only changes, use a complete, reviewed Git patch
with a/ and b/ prefixes and no rename detection.

```sh
node "$V/scripts/capture.mjs" "$input" --patch "$patch"
```

For working changes use Git with `-c core.quotePath=false`, `--no-renames`,
`--no-ext-diff`, `--no-textconv`, `--no-color` and `-U3`. Account for safe
untracked text files separately with Git no-index patches. Do not write
sensitive patches into the report directory. For partial, quoted-path or
unsupported patches, omit capture and code excerpts, use plain relative
references and state the coverage gap. Never present incomplete totals.

## Quality

With `--check`, the renderer uses an available Chrome or Chromium installation
to check desktop and mobile layouts, node contrast, clipping, overlaps and
edges crossing nodes. Inspect both themes, labels, interactions and scenario
paths manually as well. If the browser is missing, disclose the skipped check.
