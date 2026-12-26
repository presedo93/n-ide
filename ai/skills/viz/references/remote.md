# Remote repositories

Limit requests to read-only access on the requested host. Never clone, fetch Git
objects into checkouts, run target code or copy CLI credentials into URLs,
logs or reports. Use existing CLI host authentication for private projects.
For public projects without CLI access, use anonymous HTTPS GET on the same
API routes. Disclose access or coverage gaps.

## Resolve the scope

- Prefer explicit URLs. Match bare paths to configured remotes. Ask if host
  or provider remains ambiguous.
- GitHub `owner/repo` optionally takes `/tree/ref/path`, `/blob/ref/path` or
  `/pull/N`. GitLab keeps the full project path including nested groups
  before `/-/tree/`, `/-/blob/` or `/-/merge_requests/`.
- Without a ref, use the default branch. For refs containing slashes,
  check prefixes against branches and tags, then remaining paths at matching
  commits. Ask on multiple matches.
- Encode each dynamic API path component. Each GitLab project path (e.g.
  `org%2Fgroup%2Fproject`), file path or commit ref counts as one. Numeric
  project IDs also work. Quote shell arguments. Never interpolate untrusted
  strings as commands.

## Read the source

Use `gh api --hostname "$host" --method GET "$endpoint"` or
`glab api --hostname "$host" --method GET "$endpoint"`.
Fill placeholders. Pin every file read to the resolved full commit ID.

| Read | GitHub under `repos/{owner}/{repo}` | GitLab under `projects/{id}` |
| --- | --- | --- |
| Default branch | Project root | Project root |
| Commit | `commits/{ref}` → `sha` | `repository/commits/{ref}` → `id` |
| Directory | `contents/{path}?ref={sha}` | `repository/tree?path={path}&ref={sha}` |
| File | Same contents route with `-H 'Accept: application/vnd.github.raw+json'` | `repository/files/{encodedPath}/raw?ref={sha}` |

Omit the path at root. Paginate listings where possible. For large GitHub
directories traverse `git/trees/{sha}` by subtree, checking `truncated`.
Inspect only relevant safe text across entry points, contracts,
implementation, consumers and tests. Cite repo-relative lines.

## Read a change

- Resolve and compare parent to commit or pin both range endpoints. Use
  GitHub `compare/{base}...{head}` or GitLab
  `repository/compare?from={base}&to={head}`. Verify actual base and inspect
  both sides. Apply the partial patch rule below to hunk-only or truncated
  results.
- GitHub `pulls/{number}` yields `base.sha` and `head.sha`. Use both in
  `compare/{target}...{head}` for `merge_base_commit.sha`. Repeat PR request
  with `-H 'Accept: application/vnd.github.diff'`.
- For GitLab `merge_requests/{iid}` wait for populated refs before capture.
  Read `diff_refs.start_sha`, `base_sha` and `head_sha` (target, merge base
  and head respectively). Append `/raw_diffs` for the patch.
- Verify completeness against the provider's changed files and limits.
  Recheck both revisions after reading. Refresh if either moved. Follow
  [capture](pr-workflow.md#capture) for unsupported or incomplete patches.

## Link evidence

Set top-level `provider` to `github` or `gitlab` (required on custom hosts)
and `repo` to the HTTPS project URL with port and subgroups but without
credentials, query, fragment, trailing slash or clone suffix.
Use full commit IDs. For one revision set `head` and cite `src/main.ts:2-8`.
For changes set `base` (merge base) and `head` (source commit). Prefix patch
refs with `base ` or `head `. Omit links if the project cannot serve pinned
revisions (e.g. inaccessible forks).
