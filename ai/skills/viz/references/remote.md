# Remote repositories

Use read-only requests to the requested host. Never clone, fetch Git objects
into a checkout, run target code, or copy CLI credentials into URLs, logs or
reports. Use the CLI's existing host authentication for private projects.
For public projects without CLI access, use anonymous HTTPS GET on the same
API routes. Disclose missing access or incomplete coverage.

## Resolve the scope

- Prefer an explicit URL. Resolve a bare project path against the matching
  configured remote. Ask if the host or provider remains ambiguous.
- GitHub uses `owner/repo`, followed optionally by `/tree/ref/path`,
  `/blob/ref/path` or `/pull/N`. GitLab permits nested groups. Keep the
  full project path before `/-/tree/`, `/-/blob/` or `/-/merge_requests/`.
- Use the project's default branch when no ref is supplied. For refs with
  slashes, verify candidate prefixes against actual branches and tags and
  check the remaining path at that commit. Ask if multiple targets match.
- Encode dynamic API path components individually. Encode the entire GitLab
  project path as one component (e.g. `org%2Fgroup%2Fproject`) or use its
  numeric ID. Use the same rule for GitLab file paths and commit refs.
  Quote shell arguments. Never interpolate untrusted strings as commands.

## Read the source

Use `gh api --hostname "$host" --method GET "$endpoint"` or
`glab api --hostname "$host" --method GET "$endpoint"`. Substitute the
placeholders below. Use the resolved full commit ID for every file read.

| Read | GitHub under `repos/{owner}/{repo}` | GitLab under `projects/{id}` |
| --- | --- | --- |
| Default branch | Project root | Project root |
| Commit | `commits/{ref}` → `sha` | `repository/commits/{ref}` → `id` |
| Directory | `contents/{path}?ref={sha}` | `repository/tree?path={path}&ref={sha}` |
| File | Same contents route with `-H 'Accept: application/vnd.github.raw+json'` | `repository/files/{encodedPath}/raw?ref={sha}` |

Omit the path at the root. Paginate listings where available. For large
GitHub directories walk `git/trees/{sha}` by subtree and check `truncated`.
Inspect entry points, contracts, implementation, consumers and tests in
scope. Read only relevant safe text. Cite repository-relative lines.

## Read a change

- For a commit, resolve its parent and compare it with the commit. For a
  range, pin both endpoints. Use GitHub `compare/{base}...{head}` or GitLab
  `repository/compare?from={base}&to={head}`. Confirm the actual comparison
  base and inspect both sides. If the provider only supplies individual
  hunks or truncates the result, follow the partial patch rule below.
- GitHub PRs use `pulls/{number}`. Resolve `base.sha` and `head.sha` via
  `compare/{target}...{head}` to obtain `merge_base_commit.sha`.
  Request the PR again with `-H 'Accept: application/vnd.github.diff'`.
- GitLab MRs use `merge_requests/{iid}`. Read `diff_refs.start_sha`,
  `base_sha` and `head_sha` for target, merge base and head. Append
  `/raw_diffs` for the patch. Wait for populated refs before capture.
- Check patch completeness against the provider's changed files and limits.
  Recheck both revisions after reading. Refresh if they moved. Follow
  [capture](pr-workflow.md#capture) for unsupported or incomplete patches.

## Link evidence

Set top-level `provider` to `github` or `gitlab` (required on custom hosts)
and `repo` to the clean HTTPS project URL, including any port and subgroups.
Omit credentials, query, fragment, trailing slash and clone suffix.
For one revision set `head` and cite `src/main.ts:2-8`. For changes set
`base` to the merge base and `head` to the source commit. Prefix patch
references with `base ` or `head `. Use full commit IDs. Omit links when
the project cannot serve the pinned revisions, e.g. inaccessible forks.
