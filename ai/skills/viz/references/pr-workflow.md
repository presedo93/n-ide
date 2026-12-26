# Change walkthrough

- Pin scope. For remote PRs/MRs follow the
  [provider workflow](remote.md#read-a-change). Capture target, head and
  merge base. Recheck head before delivery. Never fetch, switch branches,
  write remotely or include tokens in reports. For missing objects use the
  requested remote diff and disclose missing context.
- Resolve local branch target and head to commit IDs. Ask on ambiguous
  targets. Compare merge base to head, or parent to commit for single commits.
  For working changes compare HEAD to worktree including staged changes,
  plus git ls-files --others --exclude-standard. Honor staged-only requests.
  Inspect only relevant safe text files. Timestamp working snapshots and
  mark them dirty.
- Use GIT_NO_LAZY_FETCH=1 and git diff --no-ext-diff --no-textconv
  --find-renames with --stat, --name-status and targeted hunks. Read both
  sides, callers, contracts and tests. Flag binary, generated or inaccessible
  material as gaps. Distinguish tests found from tests run.
- Lead with changed behavior. Trace entry point, changed behavior, affected
  consumers, tests and open risks in review order. Cite base lines for
  deletions and head lines for additions. Preserve commit messages verbatim
  when needed. Avoid severity ratings and unsupported motivation or
  performance claims.

## Capture

Set V to the installed viz directory. Run at repo root with pinned merge
base and head commit IDs throughout.

```sh
node "$V/scripts/capture.mjs" "$input" --git "$base" "$head"
```

Use the printed `.snapshot.json` path as report. Capture checks base/head
ranges against Git hunks with three context lines, counts all files
(including binaries and uncited files) and treats renames as removal plus
addition. Inspect uncited files and explain exclusions in the report.
Only explicit code sections and excerpt requests retain source text.
Follow [link evidence](remote.md#link-evidence) for provider links.

Refresh by appending the previous snapshot path after the head ID only
for identical scope, unchanged base and an ancestral previous head.
Independently recheck current evidence. Reuse section and node IDs to
highlight new and changed nodes, new scenarios and new items. Verify and
document resolved findings explicitly. Omission cannot prove resolution.

For local edits or remote-only changes, use a complete, reviewed Git patch
with a/ and b/ prefixes and no rename detection.

```sh
node "$V/scripts/capture.mjs" "$input" --patch "$patch"
```

For working changes use Git with `-c core.quotePath=false`, `--no-renames`,
`--no-ext-diff`, `--no-textconv`, `--no-color` and `-U3`. Handle safe untracked
text separately with Git no-index patches. Keep sensitive patches outside
the report directory. For partial, quoted-path or unsupported patches skip
capture and code excerpts, use plain relative refs and disclose coverage
gaps. Never present incomplete totals.

## Quality

With `--check` the renderer uses available Chrome or Chromium to check
desktop and mobile layouts, node contrast, clipping, overlaps and edges
crossing nodes. Also inspect both themes, labels, interactions and scenario
paths manually. Disclose checks skipped for lack of a browser.
