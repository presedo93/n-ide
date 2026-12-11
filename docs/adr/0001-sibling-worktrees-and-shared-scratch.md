# Sibling Worktrees Under a Repo Container with Shared Primary Scratch Store

Every cloned repository lives inside a **Repo Container** (`<repo>/`) whose **Primary Worktree** is named after `origin`'s default branch (`<default-branch>/`, e.g. `main/`, `master/`, or `development/`) and whose **Sibling Worktrees** are created beside `<default-branch>/` via `worktrunk` (`wt`), while the **Scratch Store** (`.scratch`) resides in `<default-branch>/.scratch/` and is symlinked (`../<default-branch>/.scratch`) into each **Sibling Worktree**. This keeps linked worktrees out of the tracked source tree so editors, file pickers, and search tools never scan nested checkouts, keeps `.scratch` reachable inside each worktree's sandbox root, and preserves all **Scratch Tasks** (`NN_slug`) and repository context when merged worktrees are removed.

## Considered Options

- **Nested `.worktrees/<branch>` inside a single checkout**: Rejected because nested Git trees require directory exclusions across search and indexing tools and tie worktree lifetime to a flat checkout layout.
- **Bare repository at `<repo>/.git` with worktrees only**: Rejected because standard Git, editor, and CLI workflows expect a normal working tree for the default branch.
- **Placing `.scratch/` at `<repo>/.scratch/` outside all worktrees**: Rejected because sandboxed coding agents rooted at a worktree cannot write outside their workspace root without elevated permissions, whereas `<worktree>/.scratch -> ../<default-branch>/.scratch` keeps `.scratch` at the worktree root.
- **Custom Fish worktree helpers alongside `worktrunk`**: Rejected because `worktrunk` already handles both GitHub PRs and GitLab MRs, branch collision prefixing, interactive Delta previews, and safe worktree cleanup without maintaining duplicate forge scripts.

## Consequences

- Global Git ignore rules must match `.scratch` without a trailing slash so Git ignores both the real directory in `<default-branch>/` and the symlink entry in **Sibling Worktrees**.
- Prompt and statusline tooling must resolve the enclosing **Repo Container** name rather than displaying `<default-branch>` as the project name.
